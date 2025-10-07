import { useState } from "react";
import SubraceWizard from "./SubraceWizard";
import type { CustomSubrace } from "../../firebase/race";

interface Props {
  subraces: CustomSubrace[];
  onAddSubrace: (subrace: CustomSubrace) => void;
  onEditSubrace?: (index: number, subrace: CustomSubrace) => void;
  onDeleteSubrace?: (index: number) => void;
  retroceder: () => void;
  onFinish: () => void;
}

export default function RaceStep4({
  subraces,
  onAddSubrace,
  onEditSubrace,
  onDeleteSubrace,
  retroceder,
  onFinish,
}: Props) {
  const [showWizard, setShowWizard] = useState(false);
  const [editIndex, setEditIndex] = useState<number | null>(null);

  const handleEdit = (index: number) => {
    setEditIndex(index);
    setShowWizard(true);
  };

  const handleSave = (subrace: CustomSubrace) => {
    if (editIndex !== null) {
      const updated = [...subraces];
      updated[editIndex] = subrace;

      if (onEditSubrace) onEditSubrace(editIndex, subrace);
      else console.warn("onEditSubrace no está definido");

    } else {
      onAddSubrace(subrace);
    }
    setShowWizard(false);
    setEditIndex(null);
  };

  const handleDelete = (index: number) => {
    const confirmed = confirm("¿Eliminar esta subraza?");
    if (!confirmed) return;

    if (onDeleteSubrace) onDeleteSubrace(index);
    else {
      console.warn("onDeleteSubrace no está definido. Se eliminará localmente.");
      subraces.splice(index, 1); // mutación local como fallback
    }
  };

  return (
    <section className="bg-white border border-gold rounded-xl p-6 space-y-6">
      <h2 className="text-3xl font-bold text-red flex items-center gap-2">
        🌿 Subrazas
      </h2>

      {showWizard ? (
        <SubraceWizard
          onSave={handleSave}
          onCancel={() => {
            setShowWizard(false);
            setEditIndex(null);
          }}
          initialValue={editIndex !== null ? subraces[editIndex] : undefined}
          isSubEntity
        />
      ) : (
        <>
          {subraces.length === 0 && (
            <p className="italic text-gray-600">Aún no has añadido subrazas.</p>
          )}
          <ul className="space-y-2">
            {subraces.map((subrace, i) => (
              <li
                key={i}
                className="flex justify-between items-center border-b border-oak py-1"
              >
                <span className="font-semibold text-oak">{subrace.name}</span>
                <div className="flex gap-2">
                  <button
                    className="text-sm text-blue-700 hover:underline"
                    onClick={() => handleEdit(i)}
                  >
                    ✏️ Editar
                  </button>
                  <button
                    className="text-sm text-red-600 hover:underline"
                    onClick={() => handleDelete(i)}
                  >
                    🗑️ Eliminar
                  </button>
                </div>
              </li>
            ))}
          </ul>

          <div className="pt-4 flex justify-between">
            <button
              onClick={retroceder}
              className="bg-brown-800 text-parchment px-4 py-2 rounded hover:bg-brown-700"
            >
              ← Atrás
            </button>
            <div className="flex gap-4">
              <button
                onClick={() => {
                  setEditIndex(null);
                  setShowWizard(true);
                }}
                className="bg-indigo-900 text-parchment px-4 py-2 rounded hover:bg-indigo-800"
              >
                ➕ Añadir Subraza
              </button>
              <button
                onClick={onFinish}
                className="bg-gold text-parchment px-4 py-2 rounded hover:bg-gold/90"
              >
                Guardar Raza →
              </button>
            </div>
          </div>
        </>
      )}
    </section>
  );
}
