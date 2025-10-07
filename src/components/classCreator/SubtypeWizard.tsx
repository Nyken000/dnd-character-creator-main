import { useState } from "react";
import type { CustomClass } from "./ClassBasicInfoForm";
import ClassBasicInfoForm from "./ClassBasicInfoForm";
import StepCaracteristicasConjuros from "./StepCaracteristicasConjuros";
import StepSpecialConjuros from "./StepSpecialConjuros";
import StepCompetencias from "./StepCompetencias";

interface Props {
  onSave: (subtype: CustomClass) => void;
  onCancel: () => void;
  isSubEntity?: boolean;
  defaultClass?: CustomClass;
}

export default function SubtypeWizard({ onSave, onCancel, isSubEntity = true, defaultClass }: Props) {
  const [step, setStep] = useState(0);

  const [newSubtype, setNewSubtype] = useState<CustomClass>(
    defaultClass || {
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
    }
  );

  return (
    <section className="border border-oak bg-parchment p-6 rounded-xl space-y-8">
      <h2 className="text-3xl font-bold text-red">
        {isSubEntity ? "🧬 Crear Subtipo" : "📜 Crear Clase"}
      </h2>

      {step === 0 && (
        <>
          <ClassBasicInfoForm
            newClass={newSubtype}
            setNewClass={setNewSubtype}
            onNext={() => setStep(1)}
            isSubEntity={isSubEntity}
          />
          <div className="flex justify-end pt-4">
            <button
              onClick={onCancel}
              className="px-6 py-2 bg-gray-300 text-gray-800 font-semibold rounded hover:bg-gray-400"
            >
              Cancelar
            </button>
          </div>
        </>
      )}

      {step === 1 && (
        <StepCaracteristicasConjuros
          newClass={newSubtype}
          setNewClass={setNewSubtype}
          retroceder={() => setStep(0)}
          onNext={() => setStep(2)}
        />
      )}

      {step === 2 && (
        <StepSpecialConjuros
          newClass={newSubtype}
          setNewClass={setNewSubtype}
          retroceder={() => setStep(1)}
          onNext={() => setStep(3)}
        />
      )}

      {step === 3 && (
        <StepCompetencias
          value={{
            languages: newSubtype.languages,
            skillProficiencies: newSubtype.skillProficiencies,
            armorProficiencies: newSubtype.armorProficiencies,
            weaponProficiencies: newSubtype.weaponProficiencies,
            toolProficiencies: newSubtype.toolProficiencies,
          }}
          onChange={(data) =>
            setNewSubtype((prev) => ({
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
            ✅ {isSubEntity ? "Subtipo listo" : "Clase lista"}
          </h3>
          <div className="flex justify-center gap-4">
            <button
              className="px-6 py-2 bg-gold text-burgundy font-bold rounded hover:bg-gold/80"
              onClick={() => onSave(newSubtype)}
            >
              Guardar {isSubEntity ? "Subtipo" : "Clase"}
            </button>
            <button
              onClick={onCancel}
              className="px-6 py-2 bg-gray-300 text-gray-800 font-semibold rounded hover:bg-gray-400"
            >
              Cancelar
            </button>
          </div>
        </div>
      )}
    </section>
  );
}