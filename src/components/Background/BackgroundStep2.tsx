import { useState } from "react";

const habilidades = [
  "Acrobatics", "Animal Handling", "Arcana", "Athletics", "Deception",
  "History", "Insight", "Intimidation", "Investigation", "Medicine",
  "Nature", "Perception", "Performance", "Persuasion", "Religion",
  "Sleight of Hand", "Stealth", "Survival",
];

// Tipos exactos del modelo
type Option = { name: string; isSelection: boolean; description?: string };
type SkillSet = { cantidadAEligir: number; opciones: string[] };

type Props = {
  value: {
    skills: SkillSet[];
    toolProficiencies: Option[];
    languages: Option[];
  };
  onChange: (val: Partial<Props["value"]>) => void;
  onNext: () => void;
  retroceder: () => void;
};

export default function BackgroundStep2({ value, onChange, onNext, retroceder }: Props) {
  // HABILIDADES
  const addSkillSet = () => {
    onChange({ skills: [...value.skills, { cantidadAEligir: 1, opciones: [] }] });
  };

  const updateSkillSet = (index: number, field: keyof SkillSet, val: any) => {
    const updated = [...value.skills];
    updated[index][field] = val;
    onChange({ skills: updated });
  };

  const removeSkillSet = (index: number) => {
    const updated = [...value.skills];
    updated.splice(index, 1);
    onChange({ skills: updated });
  };

  // HERRAMIENTAS y LENGUAJES (reutiliza lógica)
  const handleOptionChange = (
    key: "toolProficiencies" | "languages",
    index: number,
    field: keyof Option,
    val: any
  ) => {
    const updated = [...value[key]];
    updated[index] = { ...updated[index], [field]: val };
    onChange({ [key]: updated });
  };

  const addOption = (key: "toolProficiencies" | "languages") => {
    onChange({
      [key]: [...value[key], { name: "", isSelection: false }],
    });
  };

  const removeOption = (key: "toolProficiencies" | "languages", index: number) => {
    const updated = [...value[key]];
    updated.splice(index, 1);
    onChange({ [key]: updated });
  };

  return (
    <div className="bg-white border border-gold rounded-xl p-6 space-y-6">
      <h2 className="text-2xl font-bold text-red">🏹 Competencias</h2>

      {/* HABILIDADES */}
      <div>
        <h3 className="font-semibold text-lg">Competencias de Habilidades:</h3>
        {value.skills.map((set, i) => (
          <div key={i} className="bg-parchment border border-oak rounded p-4 space-y-2">
            <label className="block font-semibold">Cantidad a elegir:</label>
            <input
              type="number"
              className="border rounded px-2 py-1 w-20"
              value={set.cantidadAEligir}
              onChange={(e) =>
                updateSkillSet(i, "cantidadAEligir", parseInt(e.target.value))
              }
            />

            <label className="block font-semibold">Habilidades de las que elegir:</label>
            <div className="space-y-1">
              {set.opciones.map((op, j) => (
                <div key={j} className="flex gap-2 items-center">
                  <select
                    value={op}
                    onChange={(e) => {
                      const updated = [...set.opciones];
                      updated[j] = e.target.value;
                      updateSkillSet(i, "opciones", updated);
                    }}
                    className="border rounded px-2 py-1 flex-1"
                  >
                    {habilidades.map((h) => (
                      <option key={h} value={h}>
                        {h}
                      </option>
                    ))}
                  </select>
                  <button
                    onClick={() => {
                      const updated = [...set.opciones];
                      updated.splice(j, 1);
                      updateSkillSet(i, "opciones", updated);
                    }}
                    className="text-red-600"
                  >
                    ✖
                  </button>
                </div>
              ))}
              <button
                onClick={() =>
                  updateSkillSet(i, "opciones", [...set.opciones, ""])
                }
                className="text-indigo-800 text-sm"
              >
                ➕ Añadir habilidad
              </button>
            </div>

            <button
              onClick={() => removeSkillSet(i)}
              className="text-red-600 text-sm"
            >
              ✖ Eliminar conjunto
            </button>
          </div>
        ))}

        <button
          onClick={addSkillSet}
          className="bg-indigo-900 text-parchment px-3 py-1 rounded hover:bg-indigo-800 mt-2"
        >
          ➕ Agregar Conjunto de Habilidades
        </button>
      </div>

      {/* HERRAMIENTAS */}
      <div>
        <h3 className="font-semibold text-lg">Competencias de Herramientas:</h3>
        {value.toolProficiencies.map((item, i) => (
          <div key={i} className="flex gap-2 items-center mb-2">
            <input
              type="checkbox"
              checked={item.isSelection}
              onChange={(e) =>
                handleOptionChange("toolProficiencies", i, "isSelection", e.target.checked)
              }
            />
            <input
              placeholder="Descripción"
              value={item.description || ""}
              onChange={(e) =>
                handleOptionChange("toolProficiencies", i, "description", e.target.value)
              }
              className="border rounded px-2 py-1 flex-1"
            />
            <button
              onClick={() => removeOption("toolProficiencies", i)}
              className="text-red-600"
            >
              ✖
            </button>
          </div>
        ))}
        <button
          onClick={() => addOption("toolProficiencies")}
          className="text-indigo-800 text-sm"
        >
          ➕ Añadir herramienta
        </button>
      </div>

      {/* LENGUAJES */}
      <div>
        <h3 className="font-semibold text-lg">Lenguajes:</h3>
        {value.languages.map((item, i) => (
          <div key={i} className="flex gap-2 items-center mb-2">
            <input
              type="checkbox"
              checked={item.isSelection}
              onChange={(e) =>
                handleOptionChange("languages", i, "isSelection", e.target.checked)
              }
            />
            <input
              placeholder="Descripción"
              value={item.description || ""}
              onChange={(e) =>
                handleOptionChange("languages", i, "description", e.target.value)
              }
              className="border rounded px-2 py-1 flex-1"
            />
            <button
              onClick={() => removeOption("languages", i)}
              className="text-red-600"
            >
              ✖
            </button>
          </div>
        ))}
        <button
          onClick={() => addOption("languages")}
          className="text-indigo-800 text-sm"
        >
          ➕ Añadir lenguaje
        </button>
      </div>

      {/* BOTONES */}
      <div className="flex justify-between pt-6">
        <button
          onClick={retroceder}
          className="bg-oak text-parchment px-4 py-2 rounded"
        >
          ← Atrás
        </button>
        <button
          onClick={onNext}
          className="bg-gold text-parchment px-4 py-2 rounded"
        >
          Siguiente →
        </button>
      </div>
    </div>
  );
}
