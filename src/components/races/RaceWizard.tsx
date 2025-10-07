import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import RaceStep1 from "./RaceStep1";
import RaceStep2 from "./RaceStep2";
import RaceStep3 from "./RaceStep3";
import RaceStep4 from "./RaceStep4";
import { saveRace, getRaceById, updateRace } from "../../firebase/race";

export default function RaceWizard({ isEditMode = false }: { isEditMode?: boolean }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [raceId, setRaceId] = useState<string | null>(null);

  const [newRace, setNewRace] = useState({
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
    traits: [] as {
      nombre: string;
      descripciones: { nivel: number; texto: string }[];
    }[],
    armas: [] as {
      nombre: string;
      tipoDaño: string;
      habilidadAtaque: string;
      cantidadDado: number;
      tipoDado: string;
    }[],
    spellcastingAbility: "INT",
    conjuros: [] as any[],
    languages: [] as { name: string; level: number }[],
    skillProficiencies: [] as any[],
    armorProficiencies: [] as any[],
    weaponProficiencies: [] as any[],
    toolProficiencies: [] as any[],
    subraces: [] as any[], // ✅ IMPORTANTE
  });

  useEffect(() => {
    if (!isEditMode || !id) return;
    (async () => {
      const data = await getRaceById(id);
      if (data) {
        setNewRace({
          name: data.name ?? "",
          baseAC: data.baseAC ?? 10,
          speed: {
            normal: data.speed?.normal ?? 30,
            excavado: data.speed?.excavado ?? 0,
            trepar: data.speed?.trepar ?? 0,
            volar: data.speed?.volar ?? 0,
            nadar: data.speed?.nadar ?? 0,
          },
          abilityBonuses: {
            FUE: data.abilityBonuses?.FUE ?? 0,
            DES: data.abilityBonuses?.DES ?? 0,
            CON: data.abilityBonuses?.CON ?? 0,
            INT: data.abilityBonuses?.INT ?? 0,
            SAB: data.abilityBonuses?.SAB ?? 0,
            CAR: data.abilityBonuses?.CAR ?? 0,
          },
          traits: data.traits ?? [],
          armas: data.armas ?? [],
          spellcastingAbility: data.spellcastingAbility ?? "INT",
          conjuros: data.conjuros ?? [],
          languages: data.languages ?? [],
          skillProficiencies: data.skillProficiencies ?? [],
          armorProficiencies: data.armorProficiencies ?? [],
          weaponProficiencies: data.weaponProficiencies ?? [],
          toolProficiencies: data.toolProficiencies ?? [],
          subraces: data.subraces ?? [], // ✅ IMPORTANTE
        });
        setRaceId(id);
      } else {
        alert("No se encontró la raza.");
        navigate("/dm/razas");
      }
    })();
  }, [isEditMode, id, navigate]);

  const handleSave = async () => {
    try {
      if (isEditMode && raceId) {
        await updateRace(raceId, newRace);
        alert("Raza actualizada correctamente.");
      } else {
        await saveRace(newRace);
        alert("Raza creada correctamente.");
      }
      navigate("/dm/razas");
    } catch (err) {
      console.error("Error al guardar raza:", err);
      alert("Error al guardar la raza.");
    }
  };

  return (
    <div className="min-h-screen bg-parchment font-medieval text-oak p-6 relative">
      {/* Botón Cancelar */}
      <button
        onClick={() => navigate("/dm/razas")}
        className="fixed top-4 left-4 bg-oak text-parchment text-sm px-4 py-2 rounded-lg shadow border border-gold hover:bg-oak/90"
      >
        🔙 Cancelar y Volver
      </button>

      <div className="max-w-4xl mx-auto space-y-6">
        {step === 0 && (
          <RaceStep1
            value={newRace}
            onChange={(partial) => setNewRace((prev) => ({ ...prev, ...partial }))}
            onNext={() => setStep(1)}
          />
        )}

        {step === 1 && (
          <RaceStep2
            value={{
              armas: newRace.armas,
              spellcastingAbility: newRace.spellcastingAbility,
              conjuros: newRace.conjuros,
            }}
            onChange={(partial) => setNewRace((prev) => ({ ...prev, ...partial }))}
            onNext={() => setStep(2)}
            retroceder={() => setStep(0)}
          />
        )}

        {step === 2 && (
          <RaceStep3
            value={{
              languages: newRace.languages,
              skillProficiencies: newRace.skillProficiencies,
              armorProficiencies: newRace.armorProficiencies,
              weaponProficiencies: newRace.weaponProficiencies,
              toolProficiencies: newRace.toolProficiencies,
            }}
            onChange={(partial) => setNewRace((prev) => ({ ...prev, ...partial }))}
            onNext={() => setStep(3)}
            retroceder={() => setStep(1)}
          />
        )}

        {step === 3 && (
            <RaceStep4
                subraces={newRace.subraces}
                onAddSubrace={(subrace) =>
                setNewRace((prev) => ({
                    ...prev,
                    subraces: [...prev.subraces, subrace],
                }))
                }
                onEditSubrace={(index, subrace) =>
                setNewRace((prev) => {
                    const updated = [...prev.subraces];
                    updated[index] = subrace;
                    return { ...prev, subraces: updated };
                })
                }
                onDeleteSubrace={(index) =>
                setNewRace((prev) => {
                    const updated = [...prev.subraces];
                    updated.splice(index, 1);
                    return { ...prev, subraces: updated };
                })
                }
                retroceder={() => setStep(2)}
                onFinish={handleSave}
            />
            )}

        {step === 4 && (
          <div className="bg-white border border-gold rounded-xl p-6 text-center">
            <h2 className="text-2xl font-bold text-red mb-4">🎉 Raza Lista</h2>
            <pre className="text-left bg-parchment text-sm rounded p-4 max-h-96 overflow-auto">
              {JSON.stringify(newRace, null, 2)}
            </pre>
            <button
              onClick={handleSave}
              className="mt-4 px-6 py-2 bg-gold text-parchment font-bold rounded hover:bg-gold/90"
            >
              {isEditMode ? "Actualizar Raza" : "Guardar Raza"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
