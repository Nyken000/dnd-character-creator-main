import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuthUser } from "../../hooks/useAuthUser";
import CharacterBasicsStep, { type CharacterBasics } from "./CharacterBasicsStep";
import CharacterBackgroundStep, { type CharacterBackground } from "./CharacterBackgroundStep";
import CharacterSkillsEquipmentStep, {
  type CharacterSkillsEquipment,
} from "./CharacterSkillsEquipmentStep";
import { saveCharacter, type CharacterDocument } from "../../firebase/character";
import { getDieSides, computeHP } from "../../utils/dice";

const defaultAbilities = { STR: 8, DEX: 8, CON: 8, INT: 8, WIS: 8, CHA: 8 };

export default function CharacterWizard() {
  const navigate = useNavigate();
  const user = useAuthUser();

  const [step, setStep] = useState(0);

  /** Paso 1 – Básicos */
  const [basics, setBasics] = useState<CharacterBasics>({
    name: "",
    raceId: "",
    classId: "",
    subclassId: null,
    level: 1,
    hpMethod: "average",
    hpValue: computeHP("average", getDieSides("d8")),
    abilities: defaultAbilities,
  });

  /** Paso 2 – Trasfondo (usar el MISMO tipo que el componente) */
  const [bg, setBg] = useState<CharacterBackground>({
    backgroundId: "",
    alignment: "", // el tipo exportado permite "" o cualquier alineamiento válido
    personalityTraits: "",
    ideals: "",
    bonds: "",
    flaws: "",
    about: "",
  });

  /** Paso 3 – Habilidades / Equipo */
  const [skillsEq, setSkillsEq] = useState<CharacterSkillsEquipment>({
    grantedSkills: [],
    chosenSkills: [],
    chosenTools: [],
    chosenLanguages: [],
    equipmentChoices: {},
  });

  const canGoNext0 =
    basics.name.trim().length > 0 && basics.raceId && basics.classId && basics.level >= 1;

  const canGoNext1 = bg.backgroundId && bg.alignment;

  /** Guardar en Firebase */
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const readyToSave = useMemo(() => {
    return canGoNext0 && canGoNext1;
  }, [canGoNext0, canGoNext1]);

  const handleSave = async () => {
    if (!user) {
      setSaveError("Debes iniciar sesión para guardar el personaje.");
      return;
    }
    try {
      setSaving(true);
      setSaveError(null);

      const allSkills = Array.from(
        new Set([...(skillsEq.grantedSkills || []), ...(skillsEq.chosenSkills || [])])
      );

      const payload: CharacterDocument = {
        userId: (user as any)?.uid || null,
        // básicos
        name: basics.name.trim(),
        raceId: basics.raceId,
        classId: basics.classId,
        subclassId: basics.subclassId || null,
        level: basics.level,
        hpMethod: basics.hpMethod,
        hpValue: basics.hpValue,
        abilities: basics.abilities,
        // trasfondo
        backgroundId: bg.backgroundId,
        alignment: bg.alignment,
        personalityTraits: (bg.personalityTraits || "").trim(),
        ideals: (bg.ideals || "").trim(),
        bonds: (bg.bonds || "").trim(),
        flaws: (bg.flaws || "").trim(),
        about: (bg.about || "").trim(),
        // skills/equipo
        grantedSkills: skillsEq.grantedSkills || [],
        chosenSkills: skillsEq.chosenSkills || [],
        chosenTools: skillsEq.chosenTools || [],
        chosenLanguages: skillsEq.chosenLanguages || [],
        equipmentChoices: skillsEq.equipmentChoices || {},
        allSkills,
      };

      const id = await saveCharacter(payload);
      navigate("/dashboard", { replace: true, state: { createdCharacterId: id } });
    } catch (err: any) {
      console.error(err);
      setSaveError(err?.message || "No se pudo guardar el personaje.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-4">
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-2xl font-bold">Creador de Personaje</h1>
        <div className="text-sm text-gray-500">Paso {step + 1} de 3</div>
      </div>

      {step === 0 && (
        <CharacterBasicsStep
          value={basics}
          onChange={(p) => setBasics({ ...basics, ...p })}
          onNext={() => canGoNext0 && setStep(1)}
        />
      )}

      {step === 1 && (
        <CharacterBackgroundStep
          value={bg}
          onChange={(p) => setBg({ ...bg, ...p })}
          retroceder={() => setStep(0)}
          onNext={() => canGoNext1 && setStep(2)}
        />
      )}

      {step === 2 && (
        <CharacterSkillsEquipmentStep
          classId={basics.classId}
          backgroundId={bg.backgroundId}
          value={skillsEq}
          onChange={(p) => setSkillsEq({ ...skillsEq, ...p })}
          retroceder={() => setStep(1)}
          onNext={handleSave}
        />
      )}

      {/* Estado de guardado */}
      {step === 2 && (
        <div className="mt-4">
          {saveError && <div className="text-red-600 text-sm mb-2">{saveError}</div>}
          {saving && <div className="text-sm text-gray-600">Guardando personaje…</div>}
          {!saving && readyToSave && (
            <div className="text-xs text-gray-500">
              Al pulsar <b>DONE</b> se guardará en tu cuenta.
            </div>
          )}
        </div>
      )}
    </div>
  );
}
