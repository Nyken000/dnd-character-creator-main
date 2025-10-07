import { useState } from "react";
import type { CustomClass } from "./ClassBasicInfoForm";
import ArchetypeWizard from "./ArchetypeWizard";
import SubtypeWizard from "./SubtypeWizard";

interface Props {
  newClass: CustomClass;
  setNewClass: (data: CustomClass) => void;
  retroceder: () => void;
  onNext: () => void;
}

export default function StepArquetiposSubtipos({
  newClass,
  setNewClass,
  retroceder,
  onNext,
}: Props) {
  const [showArchetypeWizard, setShowArchetypeWizard] = useState(false);
  const [showSubtypeWizard, setShowSubtypeWizard] = useState(false);
  const [editingSubtypeIndex, setEditingSubtypeIndex] = useState<number | null>(null);

  const handleLevelChange = (
    key: "archetypeSelectionLevel" | "subtypeSelectionLevel",
    value: number
  ) => {
    setNewClass({ ...newClass, [key]: value });
  };

  const handleAddArchetype = (archetype: CustomClass) => {
    setNewClass({
      ...newClass,
      archetypes: [...newClass.archetypes, archetype],
    });
    setShowArchetypeWizard(false);
  };

  const handleDeleteArchetype = (index: number) => {
    const updated = [...newClass.archetypes];
    updated.splice(index, 1);
    setNewClass({ ...newClass, archetypes: updated });
  };

  const handleAddOrEditSubtype = (subtype: CustomClass) => {
    const updatedSubtypes = [...newClass.subtypes];
    if (editingSubtypeIndex !== null) {
      updatedSubtypes[editingSubtypeIndex] = subtype;
    } else {
      updatedSubtypes.push(subtype);
    }
    setNewClass({ ...newClass, subtypes: updatedSubtypes });
    setEditingSubtypeIndex(null);
    setShowSubtypeWizard(false);
  };

  const handleEditSubtype = (index: number) => {
    setEditingSubtypeIndex(index);
    setShowSubtypeWizard(true);
  };

  const handleDeleteSubtype = (index: number) => {
    const updated = [...newClass.subtypes];
    updated.splice(index, 1);
    setNewClass({ ...newClass, subtypes: updated });
  };

  return (
    <section className="border border-oak bg-parchment p-6 rounded-xl space-y-8">
      <h2 className="text-3xl font-bold text-red">🏛️ Arquetipos y Subtipos</h2>

      {/* Nivel de selección de arquetipo */}
      <div>
        <label className="block font-semibold mb-1">🎯 Nivel de selección de Arquetipo</label>
        <input
          type="number"
          className="input w-24"
          value={newClass.archetypeSelectionLevel}
          onChange={(e) =>
            handleLevelChange("archetypeSelectionLevel", parseInt(e.target.value))
          }
        />
      </div>

      {/* Lista de arquetipos */}
      <div>
        <h3 className="text-xl font-semibold mb-2">Arquetipos:</h3>
        <ul className="space-y-2">
          {newClass.archetypes.map((arch, idx) => (
            <li
              key={idx}
              className="border border-oak rounded p-2 bg-white text-black flex justify-between items-center"
            >
              <strong>{arch.name}</strong>
              <button
                onClick={() => handleDeleteArchetype(idx)}
                className="text-sm text-red-700 hover:underline"
                aria-label={`Eliminar arquetipo ${arch.name}`}
                title="Eliminar arquetipo"
              >
                ❌ Eliminar
              </button>
            </li>
          ))}
        </ul>
        <button
          onClick={() => setShowArchetypeWizard(true)}
          className="mt-2 text-sm text-purple-700 font-semibold"
        >
          + Crear Arquetipo
        </button>
      </div>

      {/* Nivel de selección de subtipo */}
      <div>
        <label className="block font-semibold mb-1">🧬 Nivel de selección de Subtipo</label>
        <input
          type="number"
          className="input w-24"
          value={newClass.subtypeSelectionLevel}
          onChange={(e) =>
            handleLevelChange("subtypeSelectionLevel", parseInt(e.target.value))
          }
        />
      </div>

      {/* Lista de subtipos con editar/eliminar */}
      <div>
        <h3 className="text-xl font-semibold mb-2">Subtipos:</h3>
        <ul className="space-y-2">
          {newClass.subtypes.map((sub, idx) => (
            <li
              key={idx}
              className="border border-oak rounded p-2 bg-white text-black flex justify-between items-center"
            >
              <span>
                <strong>{sub.name}</strong>
              </span>
              <div className="space-x-2">
                <button
                  onClick={() => handleEditSubtype(idx)}
                  className="text-sm text-blue-700 hover:underline"
                  aria-label={`Editar subtipo ${sub.name}`}
                  title="Editar subtipo"
                >
                  ✏️ Editar
                </button>
                <button
                  onClick={() => handleDeleteSubtype(idx)}
                  className="text-sm text-red-700 hover:underline"
                  aria-label={`Eliminar subtipo ${sub.name}`}
                  title="Eliminar subtipo"
                >
                  ❌ Eliminar
                </button>
              </div>
            </li>
          ))}
        </ul>
        <button
          onClick={() => {
            setEditingSubtypeIndex(null);
            setShowSubtypeWizard(true);
          }}
          className="mt-2 text-sm text-purple-700 font-semibold"
        >
          + Crear Subtipo
        </button>
      </div>

      {/* Navegación */}
      <div className="flex justify-between pt-4">
        <button
          onClick={retroceder}
          className="px-6 py-2 bg-gold text-burgundy font-bold rounded hover:bg-gold/80"
        >
          ← Volver
        </button>
        <button
          onClick={onNext}
          className="px-6 py-2 bg-gold text-burgundy font-bold rounded hover:bg-gold/80"
        >
          Continuar →
        </button>
      </div>

      {/* Modal para crear arquetipo */}
      {showArchetypeWizard && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-parchment border border-oak rounded-xl max-w-3xl w-full shadow-xl overflow-y-auto max-h-[90vh]">
            <ArchetypeWizard
              isSubEntity
              onSave={handleAddArchetype}
              onCancel={() => setShowArchetypeWizard(false)}
            />
          </div>
        </div>
      )}

      {/* Modal para crear/editar subtipo */}
      {showSubtypeWizard && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-parchment border border-oak rounded-xl max-w-3xl w-full shadow-xl overflow-y-auto max-h-[90vh]">
            <SubtypeWizard
              isSubEntity
              onSave={handleAddOrEditSubtype}
              onCancel={() => {
                setEditingSubtypeIndex(null);
                setShowSubtypeWizard(false);
              }}
              // Paso inicial con datos si se edita
              {...(editingSubtypeIndex !== null && {
                defaultClass: newClass.subtypes[editingSubtypeIndex],
              })}
            />
          </div>
        </div>
      )}
    </section>
  );
}
