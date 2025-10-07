import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { onAuthStateChanged } from "firebase/auth";
import type { User } from "firebase/auth";
import type { CustomClass } from "./ClassBasicInfoForm";
import { useNavigate } from "react-router-dom";

import ClassBasicInfoForm from "./ClassBasicInfoForm";
import StepCaracteristicasConjuros from "./StepCaracteristicasConjuros";
import StepSpecialConjuros from "./StepSpecialConjuros";
import StepEquipamientoHabilidades from "./StepEquipamientoHabilidades";
import StepCompetencias from "./StepCompetencias";
import StepArquetiposSubtipos from "./StepArquetiposSubtipos";

import { auth } from "../../firebase";
import { saveClass, updateClass, getCustomClassById } from "../../firebase/class";

export default function ClassWizard({ isEditMode = false }: { isEditMode?: boolean }) {
  const navigate = useNavigate();
  const { id } = useParams();
  const [step, setStep] = useState(0);
  const [user, setUser] = useState<User | null>(null);
  const [originalId, setOriginalId] = useState<string | null>(null);

  const [newClass, setNewClass] = useState<CustomClass>({
    // Básico
    name: "",
    sourceType: "Homebrew",
    homebrewAuthor: "",
    hitDice: "d8",
    hitMod: "CON",
    extraHpMod: "None",
    baseAC: 10,
    acMod: "DEX",
    unarmoredDefense: "None",
    savingThrows: [],

    // Features y magia
    features: [],
    hasCompanion: false,
    spellsByLevel: [],

    specialAbilities: [],
    selectableFeatureSets: [],
    casterProgression: "Full",
    spellcastingAbility: "INT",

    // Paso equipamiento/habilidades
    ataquesPorAccion: [],
    habilidadesAEleccion: [],
    equipamientoAEleccion: [],

    // Competencias
    languages: [],
    skillProficiencies: [],
    armorProficiencies: [],
    weaponProficiencies: [],
    toolProficiencies: [],

    // Arquetipos/subtipos
    archetypeSelectionLevel: 1,
    subtypeSelectionLevel: 1,
    archetypes: [],
    subtypes: [],
  });

  // Obtener usuario autenticado
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (u) => {
      setUser(u);
    });
    return () => unsubscribe();
  }, []);

  // Cargar clase en modo edición
  useEffect(() => {
    if (!isEditMode || !id) return;
    (async () => {
      const data = await getCustomClassById(id); // leyendo desde customClasses
      if (data) {
        setNewClass(data as CustomClass);
        setOriginalId(id);
      }
    })();
  }, [isEditMode, id]);

  const handleSave = async () => {
    if (!user) return alert("Debes iniciar sesión para guardar una clase.");
    try {
      if (isEditMode && originalId) {
        await updateClass(user.uid, originalId, newClass);
        alert("Clase actualizada correctamente.");
      } else {
        const newId = await saveClass(user, newClass);
        alert(`Clase creada con ID: ${newId}`);
      }
    } catch (err) {
      console.error("Error al guardar la clase:", err);
      alert("Ocurrió un error al guardar.");
    }
  };

  return (
    <div className="min-h-screen bg-parchment bg-cover bg-center font-medieval text-oak p-6">
      {/* Botón flotante para cancelar */}
      <button
        onClick={() => navigate(isEditMode ? "/dm/clases" : "/dm/clases")}
        className="fixed top-4 left-4 bg-oak text-parchment text-sm px-4 py-2 rounded-lg shadow-lg border border-gold hover:bg-oak/90 transition z-50"
      >
        🔙 Cancelar y Volver
      </button>

      <div className="max-w-3xl mx-auto space-y-6">
        {step === 0 && (
          <ClassBasicInfoForm
            newClass={newClass}
            setNewClass={setNewClass}
            onNext={() => setStep(1)}
            isSubEntity={false}
          />
        )}

        {step === 1 && (
          <StepCaracteristicasConjuros
            newClass={newClass}
            setNewClass={setNewClass}
            retroceder={() => setStep(0)}
            onNext={() => setStep(2)}
          />
        )}

        {step === 2 && (
          <StepSpecialConjuros
            newClass={newClass}
            setNewClass={setNewClass}
            retroceder={() => setStep(1)}
            onNext={() => setStep(3)}
          />
        )}

        {step === 3 && (
          <StepEquipamientoHabilidades
            value={{
              ataquesPorAccion: newClass.ataquesPorAccion,
              habilidadesAEleccion: newClass.habilidadesAEleccion,
              equipamientoAEleccion: newClass.equipamientoAEleccion,
            }}
            onChange={(data) =>
              setNewClass((prev) => ({
                ...prev,
                ...data,
              }))
            }
            retroceder={() => setStep(2)}
            onNext={() => setStep(4)}
          />
        )}

        {step === 4 && (
          <StepCompetencias
            value={{
              languages: newClass.languages,
              skillProficiencies: newClass.skillProficiencies,
              armorProficiencies: newClass.armorProficiencies,
              weaponProficiencies: newClass.weaponProficiencies,
              toolProficiencies: newClass.toolProficiencies,
            }}
            onChange={(data) =>
              setNewClass((prev) => ({
                ...prev,
                ...data,
              }))
            }
            retroceder={() => setStep(3)}
            onNext={() => setStep(5)}
          />
        )}

        {step === 5 && (
          <StepArquetiposSubtipos
            newClass={newClass}
            setNewClass={setNewClass}
            retroceder={() => setStep(4)}
            onNext={() => setStep(6)}
          />
        )}

        {step === 6 && (
          <div className="p-6 bg-parchment rounded-xl border border-oak text-center">
            <h2 className="text-2xl font-bold mb-4">🎉 ¡Clase lista!</h2>
            <pre className="text-sm text-left overflow-auto max-h-80 bg-white p-4 rounded">
              {JSON.stringify(newClass, null, 2)}
            </pre>
            <button
              className="mt-4 px-6 py-2 bg-gold text-burgundy font-bold rounded hover:bg-gold/80"
              onClick={handleSave}
              disabled={!user}
            >
              {isEditMode ? "Actualizar Clase" : "Guardar Clase"}
            </button>
            {!user && (
              <p className="text-sm text-red-600 mt-2">Debes iniciar sesión para guardar.</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
