import { useState } from "react";

interface AtaquePorAccion {
  level: number;
  value: number;
}

interface HabilidadAEleccion {
  quantity: number;
  options: string[];
}

interface EquipamientoAEleccion {
  quantity: number;
  options: {
    name: string;
    amount: number;
    usesAmmo: boolean;
    ammoType?: string;
  }[];
}

interface Props {
  value: {
    ataquesPorAccion: AtaquePorAccion[];
    habilidadesAEleccion: HabilidadAEleccion[];
    equipamientoAEleccion: EquipamientoAEleccion[];
  };
  onChange: (data: {
    ataquesPorAccion: AtaquePorAccion[];
    habilidadesAEleccion: HabilidadAEleccion[];
    equipamientoAEleccion: EquipamientoAEleccion[];
  }) => void;
  retroceder: () => void;
  onNext: () => void;
}

const todasLasHabilidades = [
  "Acrobatics", "Animal Handling", "Arcana", "Athletics", "Deception",
  "History", "Insight", "Intimidation", "Investigation", "Medicine",
  "Nature", "Perception", "Performance", "Persuasion", "Religion",
  "Sleight of Hand", "Stealth", "Survival"
];

const tiposMunicion = ["Arrow", "Bolt", "Sling Bullet", "Blowgun Needle", "Firearm Ammunition"];

export default function StepEquipamientoHabilidades({ value, onChange, retroceder, onNext }: Props) {
  const [state, setState] = useState(value);

  const updateState = (newState: Partial<typeof state>) => {
    const merged = { ...state, ...newState };
    setState(merged);
    onChange(merged);
  };

  return (
    <section className="border border-oak bg-parchment p-6 rounded-xl space-y-10">
      <h2 className="text-3xl font-bold text-red">⚔️ Habilidades y Equipamiento</h2>

      {/* ATAQUES POR ACCIÓN */}
      <div>
        <h3 className="text-xl font-bold text-oak">Ataques por Acción (por nivel)</h3>
       {state.ataquesPorAccion.map((a, idx) => (
  <div key={idx} className="flex gap-4 mt-4 items-start">
    <div className="flex flex-col">
      <label className="text-sm font-semibold text-oak">Nivel</label>
      <input
        type="number"
        className="input w-24"
        value={a.level}
        onChange={(e) => {
          const arr = [...state.ataquesPorAccion];
          arr[idx].level = parseInt(e.target.value);
          updateState({ ataquesPorAccion: arr });
        }}
      />
    </div>
    <div className="flex flex-col">
      <label className="text-sm font-semibold text-oak">N° de ataques</label>
      <input
        type="number"
        className="input w-24"
        value={a.value}
        onChange={(e) => {
          const arr = [...state.ataquesPorAccion];
          arr[idx].value = parseInt(e.target.value);
          updateState({ ataquesPorAccion: arr });
        }}
      />
    </div>
    <button
      className="mt-6 text-red-500"
      onClick={() => {
        const arr = state.ataquesPorAccion.filter((_, i) => i !== idx);
        updateState({ ataquesPorAccion: arr });
      }}
    >
      ❌
    </button>
  </div>
))}
        <button
          className="mt-2 text-sm text-purple-700"
          onClick={() =>
            updateState({ ataquesPorAccion: [...state.ataquesPorAccion, { level: 1, value: 1 }] })
          }
        >
          + Agregar ataque
        </button>
      </div>

      {/* HABILIDADES A ELECCIÓN */}
      <div>
        <h3 className="text-xl font-bold text-oak">Habilidades a Elección</h3>
        {state.habilidadesAEleccion.map((set, idx) => {
          const habilidadesUsadasGlobal = state.habilidadesAEleccion.flatMap((h, hIdx) =>
            hIdx !== idx ? h.options : []
          );
          const tieneOpciones = set.options.length > 0;

          return (
            <div key={idx} className="border border-oak bg-parchment p-4 rounded relative mb-4">
              {!tieneOpciones && (
                <button
                  className="absolute top-2 right-2 text-red-500"
                  onClick={() => {
                    const arr = state.habilidadesAEleccion.filter((_, i) => i !== idx);
                    updateState({ habilidadesAEleccion: arr });
                  }}
                >
                  ❌
                </button>
              )}
              <label className="block font-semibold mb-1">Cantidad a elegir:</label>
              <input
                type="number"
                className="input w-20 mb-2"
                value={set.quantity}
                onChange={(e) => {
                  const arr = [...state.habilidadesAEleccion];
                  arr[idx].quantity = parseInt(e.target.value);
                  updateState({ habilidadesAEleccion: arr });
                }}
              />
              <div className="space-y-2">
                {set.options.map((opt, j) => {
                  const habilidadesUsadas = state.habilidadesAEleccion.flatMap((g, gIdx) =>
                    gIdx === idx ? g.options.filter((_, i) => i !== j) : g.options
                  );
                  const disponibles = todasLasHabilidades.filter(
                    (hab) =>
                      !habilidadesUsadas.includes(hab) &&
                      !habilidadesUsadasGlobal.includes(hab)
                  );

                  return (
                    <div key={j} className="flex gap-2 items-center">
                      <select
                        className="input flex-1"
                        value={opt}
                        onChange={(e) => {
                          const arr = [...state.habilidadesAEleccion];
                          arr[idx].options[j] = e.target.value;
                          updateState({ habilidadesAEleccion: arr });
                        }}
                      >
                        <option value="">Selecciona habilidad</option>
                        {disponibles.map((hab) => (
                          <option key={hab} value={hab}>{hab}</option>
                        ))}
                      </select>
                      <button
                        onClick={() => {
                          const arr = [...state.habilidadesAEleccion];
                          arr[idx].options.splice(j, 1);
                          updateState({ habilidadesAEleccion: arr });
                        }}
                        className="text-red-500"
                      >
                        ❌
                      </button>
                    </div>
                  );
                })}
                <button
                  className="text-sm text-purple-700"
                  onClick={() => {
                    if (set.options.length === 0 || set.options.every((o) => o)) {
                      const arr = [...state.habilidadesAEleccion];
                      arr[idx].options.push("");
                      updateState({ habilidadesAEleccion: arr });
                    }
                  }}
                >
                  + Agregar habilidad
                </button>
              </div>
            </div>
          );
        })}
        <button
          className="text-sm text-purple-700"
          onClick={() => {
            const puedeAgregar = state.habilidadesAEleccion.every(
              (h) => h.options.length > 0
            );
            if (puedeAgregar) {
              updateState({
                habilidadesAEleccion: [
                  ...state.habilidadesAEleccion,
                  { quantity: 1, options: [] },
                ],
              });
            }
          }}
        >
          + Agregar conjunto de habilidades
        </button>
      </div>

      {/* EQUIPAMIENTO A ELECCIÓN */}
      <div>
        <h3 className="text-xl font-bold text-oak">Equipamiento a Elección</h3>
        {state.equipamientoAEleccion.map((set, idx) => {
          const tieneOpciones = set.options.length > 0;
          return (
            <div key={idx} className="border border-oak bg-parchment p-4 rounded relative mb-4">
              {!tieneOpciones && (
                <button
                  className="absolute top-2 right-2 text-red-500"
                  onClick={() => {
                    const arr = state.equipamientoAEleccion.filter((_, i) => i !== idx);
                    updateState({ equipamientoAEleccion: arr });
                  }}
                >
                  ❌
                </button>
              )}
              <label className="block font-semibold mb-1">Cantidad a elegir:</label>
              <input
                type="number"
                className="input w-20 mb-2"
                value={set.quantity}
                onChange={(e) => {
                  const arr = [...state.equipamientoAEleccion];
                  arr[idx].quantity = parseInt(e.target.value);
                  updateState({ equipamientoAEleccion: arr });
                }}
              />
              <div className="space-y-4">
                {set.options.map((opt, j) => (
                  <div key={j} className="space-y-1">
                    <div className="flex gap-2 items-center">
                      <input
                        type="number"
                        className="input w-20"
                        value={opt.amount || 1}
                        onChange={(e) => {
                          const arr = [...state.equipamientoAEleccion];
                          arr[idx].options[j].amount = parseInt(e.target.value);
                          updateState({ equipamientoAEleccion: arr });
                        }}
                      />
                      <input
                        type="text"
                        className="input flex-1"
                        value={opt.name}
                        onChange={(e) => {
                          const arr = [...state.equipamientoAEleccion];
                          arr[idx].options[j].name = e.target.value;
                          updateState({ equipamientoAEleccion: arr });
                        }}
                      />
                      <button
                        onClick={() => {
                          const arr = [...state.equipamientoAEleccion];
                          arr[idx].options.splice(j, 1);
                          updateState({ equipamientoAEleccion: arr });
                        }}
                        className="text-red-500"
                      >
                        ❌
                      </button>
                    </div>
                    <label className="flex gap-2 items-center text-sm">
                      <input
                        type="checkbox"
                        checked={opt.usesAmmo || false}
                        onChange={(e) => {
                          const arr = [...state.equipamientoAEleccion];
                          arr[idx].options[j].usesAmmo = e.target.checked;
                          if (!e.target.checked) delete arr[idx].options[j].ammoType;
                          updateState({ equipamientoAEleccion: arr });
                        }}
                      />
                      Munición
                    </label>
                    {opt.usesAmmo && (
                      <select
                        className="input w-full"
                        value={opt.ammoType || ""}
                        onChange={(e) => {
                          const arr = [...state.equipamientoAEleccion];
                          arr[idx].options[j].ammoType = e.target.value;
                          updateState({ equipamientoAEleccion: arr });
                        }}
                      >
                        <option value="">Selecciona tipo de munición</option>
                        {tiposMunicion.map((tipo) => (
                          <option key={tipo} value={tipo}>{tipo}</option>
                        ))}
                      </select>
                    )}
                  </div>
                ))}
                <button
                  className="text-sm text-purple-700"
                  onClick={() => {
                    const arr = [...state.equipamientoAEleccion];
                    arr[idx].options.push({ name: "", amount: 1, usesAmmo: false });
                    updateState({ equipamientoAEleccion: arr });
                  }}
                >
                  + Agregar opción
                </button>
              </div>
            </div>
          );
        })}
        <button
          className="text-sm text-purple-700"
          onClick={() =>
            updateState({
              equipamientoAEleccion: [
                ...state.equipamientoAEleccion,
                { quantity: 1, options: [] },
              ],
            })
          }
        >
          + Agregar conjunto de equipamiento
        </button>
      </div>

      {/* NAVEGACIÓN */}
      <div className="flex justify-between pt-4">
        <button onClick={retroceder} className="px-6 py-2 rounded-lg bg-gold text-burgundy font-bold hover:bg-gold/80 transition">
          ← Volver
        </button>
        <button onClick={onNext} className="px-6 py-2 rounded-lg bg-gold text-burgundy font-bold hover:bg-gold/80 transition">
          Continuar →
        </button>
      </div>
    </section>
  );
}