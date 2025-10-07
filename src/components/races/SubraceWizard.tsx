import { useState } from "react";
import RaceStep1 from "./RaceStep1";
import RaceStep2 from "./RaceStep2";
import RaceStep3 from "./RaceStep3";
import type { CustomSubrace } from "../../firebase/race";

interface Props {
  onSave: (subrace: CustomSubrace) => void;
  onCancel: () => void;
  isSubEntity?: boolean;
  initialValue?: CustomSubrace; // ✅ Permite edición
}

export default function SubraceWizard({
  onSave,
  onCancel,
  isSubEntity = true,
  initialValue, // ✅ Usado para edición
}: Props) {
  const [step, setStep] = useState(0);

  const [newSubrace, setNewSubrace] = useState<CustomSubrace>(
    initialValue ?? {
      name: "",
      baseAC: 10,
      speed: {
        normal: 30,
        excavado: 0,
        trepar: 0,
        volar: 0,
        nadar: 0,
      },
      abilityBonuses: {
        FUE: 0,
        DES: 0,
        CON: 0,
        INT: 0,
        SAB: 0,
        CAR: 0,
      },
      traits: [],
      armas: [],
      spellcastingAbility: "INT",
      conjuros: [],
      languages: [],
      skillProficiencies: [],
      armorProficiencies: [],
      weaponProficiencies: [],
      toolProficiencies: [],
    }
  );

  return (
    <section className="border border-oak bg-parchment p-6 rounded-xl space-y-8">
      <h2 className="text-3xl font-bold text-red">
        {isSubEntity ? "✨ Crear Subraza" : "📜 Crear Raza"}
      </h2>

      {step === 0 && (
        <RaceStep1
          value={newSubrace}
          onChange={(partial) => setNewSubrace((prev) => ({ ...prev, ...partial }))}
          onNext={() => setStep(1)}
        />
      )}

      {step === 1 && (
        <RaceStep2
          value={{
            armas: newSubrace.armas,
            spellcastingAbility: newSubrace.spellcastingAbility,
            conjuros: newSubrace.conjuros,
          }}
          onChange={(partial) => setNewSubrace((prev) => ({ ...prev, ...partial }))}
          onNext={() => setStep(2)}
          retroceder={() => setStep(0)}
        />
      )}

      {step === 2 && (
        <RaceStep3
          value={{
            languages: newSubrace.languages,
            skillProficiencies: newSubrace.skillProficiencies,
            armorProficiencies: newSubrace.armorProficiencies,
            weaponProficiencies: newSubrace.weaponProficiencies,
            toolProficiencies: newSubrace.toolProficiencies,
          }}
          onChange={(partial) => setNewSubrace((prev) => ({ ...prev, ...partial }))}
          onNext={() => setStep(3)}
          retroceder={() => setStep(1)}
        />
      )}

      {step === 3 && (
        <div className="text-center space-y-4">
          <h3 className="text-xl font-bold text-green-800">
            ✅ Subraza lista
          </h3>
          <button
            className="px-6 py-2 bg-gold text-burgundy font-bold rounded hover:bg-gold/80"
            onClick={() => onSave(newSubrace)}
          >
            Guardar Subraza
          </button>
          <button
            onClick={onCancel}
            className="text-sm text-gray-600 underline"
          >
            Cancelar
          </button>
        </div>
      )}
    </section>
  );
}
