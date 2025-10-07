import { useEffect, useMemo, useState, useCallback } from "react";
import { getAllSpells } from "../../firebase/spell";
import type { CustomSpell } from "../../firebase/spell";

const damageTypes = [
  "Acid", "Bludgeoning", "Cold", "Fire", "Force", "Lightning",
  "Necrotic", "Piercing", "Poison", "Psychic", "Radiant",
  "Slashing", "Thunder", "Magic",
];

const abilityOptions = ["STR", "DEX", "CON", "INT", "WIS", "CHA"];
const diceOptions = ["d4", "d6", "d8", "d10", "d12", "d20"];

// Valor especial para indicar que NO hay conjuración
const NO_SPELLCASTING = "NONE";

type Arma = {
  nombre: string;
  tipoDaño: string;
  habilidadAtaque: string;
  cantidadDado: number;
  tipoDado: string;
};

type ArmaField = keyof Arma;

type SpellEntry = { spellId: string; name: string; level: number };

export default function RaceStep2({
  value,
  onChange,
  onNext,
  retroceder,
}: {
  value: {
    armas: Arma[];
    spellcastingAbility: string;
    conjuros: SpellEntry[];
  };
  onChange: (val: Partial<{
    armas: Arma[];
    spellcastingAbility: string;
    conjuros: SpellEntry[];
  }>) => void;
  onNext: () => void;
  retroceder: () => void;
}) {
  // ====== ARMAS ======
  const handleArmaChange = (i: number, field: ArmaField, val: string) => {
    const updated = [...value.armas];
    updated[i] = {
      ...updated[i],
      [field]: field === "cantidadDado" ? parseInt(val) || 1 : val,
    };
    onChange({ armas: updated });
  };

  const addArma = () => {
    onChange({
      armas: [
        ...value.armas,
        {
          nombre: "",
          tipoDaño: "",
          habilidadAtaque: "STR",
          cantidadDado: 1,
          tipoDado: "d4",
        },
      ],
    });
  };

  const removeArma = (i: number) => {
    const updated = [...value.armas];
    updated.splice(i, 1);
    onChange({ armas: updated });
  };

  // ====== CONJUROS (mejorado con sugerencias y atajos) ======
  const [allSpells, setAllSpells] = useState<(CustomSpell & { id: string })[]>([]);
  const [spellQuery, setSpellQuery] = useState("");
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [selectedSpell, setSelectedSpell] =
    useState<(CustomSpell & { id: string }) | null>(null);
  const [selectedSpellLevel, setSelectedSpellLevel] = useState<number>(1);

  useEffect(() => {
    (async () => {
      const data = await getAllSpells();
      // Orden por nivel y nombre (coincide con otros formularios)
      data.sort(
        (a, b) =>
          (a.level ?? 0) - (b.level ?? 0) ||
          (a.name ?? "").localeCompare(b.name ?? "", "es", { sensitivity: "base" })
      );
      setAllSpells(data);
    })();
  }, []);

  const selectedIds = useMemo(
    () => new Set(value.conjuros.map((c) => c.spellId)),
    [value.conjuros]
  );

  const filteredSuggestions = useMemo(() => {
    const q = spellQuery.trim().toLowerCase();
    const base = allSpells.filter((s) => !selectedIds.has(s.id));
    if (!q) return base.slice(0, 8);
    return base
      .filter((s) => {
        const name = (s.name ?? "").toLowerCase();
        const school = (s.school ?? "").toLowerCase();
        const lvl = String(s.level ?? "");
        return name.includes(q) || school.includes(q) || lvl === q;
      })
      .slice(0, 8);
  }, [allSpells, spellQuery, selectedIds]);

  const selectUniqueSuggestion = useCallback(() => {
    if (selectedSpell) return selectedSpell;
    const q = spellQuery.trim().toLowerCase();
    if (!q) return null;
    const matches = allSpells
      .filter((s) => !selectedIds.has(s.id))
      .filter((s) => (s.name ?? "").toLowerCase().includes(q));
    return matches.length === 1 ? matches[0] : null;
  }, [allSpells, selectedIds, selectedSpell, spellQuery]);

  const resetSpellUI = () => {
    setSelectedSpell(null);
    setSpellQuery("");
    setSelectedSpellLevel(1);
    setShowSuggestions(false);
  };

  const addSpell = () => {
    const chosen = selectedSpell ?? selectUniqueSuggestion();
    if (!chosen) return;
    if (selectedIds.has(chosen.id)) return;

    const nuevo: SpellEntry = {
      spellId: chosen.id,
      name: chosen.name ?? "(sin nombre)",
      level: selectedSpellLevel,
    };

    onChange({
      conjuros: [...value.conjuros, nuevo].sort((a, b) => a.level - b.level),
    });
    resetSpellUI();
  };

  const removeSpell = (idx: number) => {
    const updated = [...value.conjuros];
    updated.splice(idx, 1);
    onChange({ conjuros: updated });
  };

  const updateSpellLevel = (idx: number, lvl: number) => {
    const updated = [...value.conjuros];
    updated[idx] = { ...updated[idx], level: lvl };
    onChange({ conjuros: updated.sort((a, b) => a.level - b.level) });
  };

  const onSpellInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      if (!selectedSpell && filteredSuggestions.length > 0) {
        const first = filteredSuggestions[0];
        setSelectedSpell(first);
        setSpellQuery(first.name ?? "");
        setShowSuggestions(false);
      }
      addSpell();
    }
  };

  // ====== Cambio de Habilidad de Conjuración ======
  const handleSpellcastingChange = (val: string) => {
    // Si elige "sin conjuración", limpiamos los conjuros y ocultamos el bloque
    if (val === NO_SPELLCASTING) {
      onChange({ spellcastingAbility: val, conjuros: [] });
      resetSpellUI();
    } else {
      onChange({ spellcastingAbility: val });
    }
  };

  // ====== RENDER ======
  return (
    <div className="bg-white border border-gold rounded-xl p-6 space-y-8">
      <h2 className="text-2xl md:text-3xl font-bold text-red">🗡️ Armas y 🪄 Conjuros</h2>

      {/* Armas */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold text-lg text-oak">Armas</h3>
          <button
            onClick={addArma}
            className="bg-indigo-900 text-parchment px-3 py-1 rounded hover:bg-indigo-800"
          >
            ➕ Agregar Arma
          </button>
        </div>

        {value.armas.length === 0 && (
          <p className="text-sm italic text-oak/70">No has agregado armas aún.</p>
        )}

        <div className="grid gap-3">
          {value.armas.map((arma, i) => (
            <div key={i} className="border border-oak p-4 rounded-xl bg-white space-y-3">
              <input
                placeholder="Nombre del arma"
                value={arma.nombre}
                onChange={(e) => handleArmaChange(i, "nombre", e.target.value)}
                className="w-full border px-3 py-2 rounded"
              />

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <select
                  value={arma.tipoDaño}
                  onChange={(e) => handleArmaChange(i, "tipoDaño", e.target.value)}
                  className="border px-3 py-2 rounded"
                >
                  <option value="">Tipo de Daño</option>
                  {damageTypes.map((t) => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>

                <select
                  value={arma.habilidadAtaque}
                  onChange={(e) => handleArmaChange(i, "habilidadAtaque", e.target.value)}
                  className="border px-3 py-2 rounded"
                >
                  {abilityOptions.map((a) => (
                    <option key={a} value={a}>{a}</option>
                  ))}
                </select>

                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    min={1}
                    value={arma.cantidadDado}
                    onChange={(e) => handleArmaChange(i, "cantidadDado", e.target.value)}
                    className="w-20 border px-3 py-2 rounded"
                  />
                  <select
                    value={arma.tipoDado}
                    onChange={(e) => handleArmaChange(i, "tipoDado", e.target.value)}
                    className="border px-3 py-2 rounded"
                  >
                    {diceOptions.map((d) => (
                      <option key={d} value={d}>{d}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex justify-end">
                <button onClick={() => removeArma(i)} className="text-red-700 text-sm font-semibold">
                  ✖ Eliminar arma
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Habilidad de Conjuración */}
      <section className="space-y-2">
        <h3 className="font-semibold text-lg text-oak">Habilidad de Conjuración</h3>
        <select
          value={value.spellcastingAbility || NO_SPELLCASTING}
          onChange={(e) => handleSpellcastingChange(e.target.value)}
          className="border px-3 py-2 rounded"
        >
          {/* Opción para desactivar conjuración */}
          <option value={NO_SPELLCASTING}>— Sin conjuración —</option>
          {/* Habilidades estándar */}
          {abilityOptions.map((a) => (
            <option key={a} value={a}>{a}</option>
          ))}
        </select>
        {value.spellcastingAbility === NO_SPELLCASTING && (
          <p className="text-xs text-oak/70">
            Esta raza no otorga conjuros. Cambia la opción para habilitar el apartado de conjuros.
          </p>
        )}
      </section>

      {/* Conjuros (se oculta si no hay conjuración) */}
      {value.spellcastingAbility !== NO_SPELLCASTING && (
        <section className="space-y-4 border-t border-oak pt-6">
          <div className="flex items-center justify-between">
            <h3 className="text-xl font-bold text-oak">🪄 Conjuros otorgados</h3>
            <p className="text-xs text-oak/70">Pulsa Enter para añadir el conjuro seleccionado</p>
          </div>

          {/* Listado de conjuros añadidos */}
          {value.conjuros.length === 0 ? (
            <p className="italic text-oak/70">Aún no hay conjuros añadidos.</p>
          ) : (
            <div className="space-y-2">
              {value.conjuros.map((c, idx) => (
                <div
                  key={`${c.spellId}-${idx}`}
                  className="flex flex-col md:flex-row md:items-center justify-between gap-3 border border-oak rounded-xl p-3 bg-white"
                >
                  <div className="flex-1">
                    <p className="text-sm">
                      <strong>{c.name}</strong>
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <label className="text-xs font-semibold">Nivel otorgado</label>
                    <input
                      type="number"
                      min={0}
                      value={c.level}
                      onChange={(e) => updateSpellLevel(idx, parseInt(e.target.value) || 0)}
                      className="border px-3 py-2 rounded w-24"
                    />
                    <button
                      onClick={() => removeSpell(idx)}
                      className="text-red-700 font-bold text-sm"
                    >
                      ✖ Quitar
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Selector para agregar conjuro */}
          <div className="border border-oak bg-parchment/40 p-4 rounded-lg space-y-3">
            <h4 className="font-bold text-oak">➕ Añadir conjuro</h4>

            <div className="grid grid-cols-1 md:grid-cols-[auto,1fr,auto] gap-3 items-start">
              {/* Nivel concedido por la raza */}
              <div className="flex items-center gap-2">
                <label className="text-xs font-semibold">Nivel otorgado</label>
                <input
                  type="number"
                  min={0}
                  value={selectedSpellLevel}
                  onChange={(e) => setSelectedSpellLevel(parseInt(e.target.value) || 0)}
                  className="border px-3 py-2 rounded w-28"
                />
              </div>

              {/* Buscador con sugerencias */}
              <div className="relative">
                <label className="sr-only">Buscar conjuro</label>
                <input
                  type="text"
                  className="border px-3 py-2 rounded w-full"
                  placeholder="Buscar por nombre/escuela/nivel…"
                  value={spellQuery}
                  onChange={(e) => {
                    setSpellQuery(e.target.value);
                    setSelectedSpell(null);
                  }}
                  onKeyDown={onSpellInputKeyDown}
                  onFocus={() => setShowSuggestions(true)}
                  onBlur={() => setTimeout(() => setShowSuggestions(false), 120)}
                />
                {showSuggestions && filteredSuggestions.length > 0 && (
                  <ul className="absolute z-10 mt-1 max-h-64 w-full overflow-auto rounded-lg border border-oak bg-white shadow">
                    {filteredSuggestions.map((sp) => (
                      <li
                        key={sp.id}
                        className="cursor-pointer px-3 py-2 hover:bg-parchment/60"
                        onMouseDown={(e) => e.preventDefault()} // mantener foco para permitir click
                        onClick={() => {
                          setSelectedSpell(sp);
                          setSpellQuery(sp.name ?? "");
                          setShowSuggestions(false);
                        }}
                        aria-selected={selectedSpell?.id === sp.id}
                      >
                        <div className="font-semibold">{sp.name}</div>
                        <div className="text-xs text-oak/70">
                          Nivel {sp.level === 0 ? "Cantrip" : sp.level} · {sp.school}
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
                {filteredSuggestions.length === 0 && spellQuery.trim() !== "" && (
                  <p className="text-xs text-oak/70 mt-1">Sin coincidencias…</p>
                )}
              </div>

              <div className="flex items-start">
                <button
                  onClick={addSpell}
                  className="bg-indigo-900 text-parchment px-4 py-2 rounded hover:bg-indigo-800 disabled:opacity-50"
                  disabled={!selectedSpell && !selectUniqueSuggestion()}
                >
                  ➕ Agregar
                </button>
              </div>
            </div>

            <p className="text-xs text-oak/70">
              Los conjuros ya añadidos se ocultan de las sugerencias para evitar duplicados.
            </p>
          </div>
        </section>
      )}

      {/* Navegación */}
      <div className="flex justify-between pt-6">
        <button onClick={retroceder} className="bg-oak text-parchment px-4 py-2 rounded">
          ← Atrás
        </button>
        <button onClick={onNext} className="bg-gold text-burgundy font-bold px-4 py-2 rounded">
          Siguiente →
        </button>
      </div>
    </div>
  );
}
