import { useState } from "react";
import type { CustomClass } from "./ClassBasicInfoForm";
import ClassBasicInfoForm from "./ClassBasicInfoForm";
import StepCaracteristicasConjuros from "./StepCaracteristicasConjuros";
import StepSpecialConjuros from "./StepSpecialConjuros";
import StepCompetencias from "./StepCompetencias";

interface Props {
  onSave: (archetype: CustomClass) => void;
  onCancel: () => void;
  isSubEntity?: boolean;
}

export default function ArchetypeWizard({ onSave, onCancel, isSubEntity = true }: Props) {
  const [step, setStep] = useState(0);

  const [newArchetype, setNewArchetype] = useState<CustomClass>({
    name: "",
    hitDice: "d8",
    hitMod: "CON",
    extraHpMod: "None",
    baseAC: 10,
    acMod: "DEX",
    unarmoredDefense: "None",
    savingThrows: [],

    features: [],
    hasCompanion: false,
    spellsByLevel: [],

    specialAbilities: [],
    selectableFeatureSets: [],
    casterProgression: "Full",
    spellcastingAbility: "INT",

    ataquesPorAccion: [],
    habilidadesAEleccion: [],
    equipamientoAEleccion: [],

    languages: [],
    skillProficiencies: [],
    armorProficiencies: [],
    weaponProficiencies: [],
    toolProficiencies: [],

    archetypeSelectionLevel: 1,
    subtypeSelectionLevel: 1,
    archetypes: [],
    subtypes: [],
  });

  return (
    <section className="border border-oak bg-parchment p-6 rounded-xl space-y-8">
      <h2 className="text-3xl font-bold text-red">
        {isSubEntity ? "✨ Crear Arquetipo" : "📜 Crear Clase"}
      </h2>

      {step === 0 && (
        <ClassBasicInfoForm
          newClass={newArchetype}
          setNewClass={setNewArchetype}
          onNext={() => setStep(1)}
          isSubEntity={isSubEntity}
        />
      )}

      {step === 1 && (
        <StepCaracteristicasConjuros
          newClass={newArchetype}
          setNewClass={setNewArchetype}
          retroceder={() => setStep(0)}
          onNext={() => setStep(2)}
        />
      )}

      {step === 2 && (
        <StepSpecialConjuros
          newClass={newArchetype}
          setNewClass={setNewArchetype}
          retroceder={() => setStep(1)}
          onNext={() => setStep(3)}
        />
      )}

      {step === 3 && (
        <StepCompetencias
          value={{
            languages: newArchetype.languages,
            skillProficiencies: newArchetype.skillProficiencies,
            armorProficiencies: newArchetype.armorProficiencies,
            weaponProficiencies: newArchetype.weaponProficiencies,
            toolProficiencies: newArchetype.toolProficiencies,
          }}
          onChange={(data) =>
            setNewArchetype((prev) => ({
              ...prev,
              ...data,
            }))
          }
          retroceder={() => setStep(2)}
          onNext={() => setStep(4)}
        />
      )}

      {step === 4 && (
        <div className="text-center space-y-4">
          <h3 className="text-xl font-bold text-green-800">
            ✅ {isSubEntity ? "Arquetipo listo" : "Clase lista"}
          </h3>
          <button
            className="px-6 py-2 bg-gold text-burgundy font-bold rounded hover:bg-gold/80"
            onClick={() => onSave(newArchetype)}
          >
            Guardar {isSubEntity ? "Arquetipo" : "Clase"}
          </button>
          <button onClick={onCancel} className="text-sm text-gray-600 underline">
            Cancelar
          </button>
        </div>
      )}
    </section>
  );
}
