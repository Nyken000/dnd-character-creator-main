import { useEffect, useMemo, useState, useCallback } from "react";
import type { CustomClass } from "./ClassBasicInfoForm";
import { getAllSpells } from "../../firebase/spell";
import type { CustomSpell } from "../../firebase/spell";

interface Feature {
  level: number;
  name: string;
  descriptions: string[];
}

interface SpellEntry {
  level: number;
  description: string;
  spellId?: string; // referencia opcional al conjuro en Firestore
}

interface Props {
  newClass: CustomClass;
  setNewClass: (data: CustomClass) => void;
  onNext: () => void;
  retroceder: () => void;
}

export default function StepCaracteristicasConjuros({
  newClass,
  setNewClass,
  onNext,
  retroceder,
}: Props) {
  // --- Características ---
  const [featureDraft, setFeatureDraft] = useState<Feature>({
    level: 1,
    name: "",
    descriptions: [""],
  });
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [editingFeature, setEditingFeature] = useState<Feature | null>(null);

  // --- Conjuros ---
  const [spellDraft, setSpellDraft] = useState<SpellEntry>({ level: 1, description: "" });

  // Buscador de conjuros (desde Firestore)
  const [allSpells, setAllSpells] = useState<(CustomSpell & { id: string })[]>([]);
  const [spellQuery, setSpellQuery] = useState("");
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [selectedSpell, setSelectedSpell] = useState<(CustomSpell & { id: string }) | null>(null);

  useEffect(() => {
    (async () => {
      const data = await getAllSpells();
      // Orden básico: por nivel y nombre
      data.sort(
        (a, b) =>
          (a.level ?? 0) - (b.level ?? 0) ||
          (a.name ?? "").localeCompare(b.name ?? "", "es", { sensitivity: "base" })
      );
      setAllSpells(data);
    })();
  }, []);

  const filteredSuggestions = useMemo(() => {
    const q = spellQuery.trim().toLowerCase();
    if (!q) return allSpells.slice(0, 8);
    return allSpells
      .filter((s) => {
        const name = (s.name ?? "").toLowerCase();
        const school = (s.school ?? "").toLowerCase();
        return name.includes(q) || school.includes(q);
      })
      .slice(0, 8);
  }, [allSpells, spellQuery]);

  // ------- Helpers -------
  const hasFeatureDraftContent = useMemo(() => {
    const hasName = featureDraft.name.trim().length > 0;
    const hasDesc = (featureDraft.descriptions ?? []).some((d) => (d ?? "").trim().length > 0);
    return hasName || hasDesc;
  }, [featureDraft]);

  const hasPendingEdits = !!editingFeature || hasFeatureDraftContent || !!selectedSpell;

  const selectUniqueSuggestion = useCallback(() => {
    if (selectedSpell) return selectedSpell;
    const q = spellQuery.trim().toLowerCase();
    if (!q) return null;
    const matches = allSpells.filter((s) => (s.name ?? "").toLowerCase().includes(q));
    if (matches.length === 1) return matches[0];
    return null;
  }, [allSpells, selectedSpell, spellQuery]);

  // ------- Lógica de Características -------
  const updateFeature = () => {
    if (!editingFeature || editingIndex === null) return;
    const updated = [...(newClass.features || [])];
    updated[editingIndex] = editingFeature;
    setNewClass({ ...newClass, features: updated.sort((a, b) => a.level - b.level) });
    setEditingFeature(null);
    setEditingIndex(null);
  };

  const addFeature = () => {
    if (!featureDraft.name.trim() && !hasFeatureDraftContent) return;
    const features = Array.isArray(newClass.features) ? [...newClass.features] : [];
    features.push({
      level: featureDraft.level || 1,
      name: featureDraft.name.trim() || "Nueva característica",
      descriptions:
        featureDraft.descriptions.length > 0
          ? featureDraft.descriptions.map((d) => d ?? "").filter((d) => d !== "")
          : [],
    });
    setNewClass({ ...newClass, features: features.sort((a, b) => a.level - b.level) });
    setFeatureDraft({ level: 1, name: "", descriptions: [""] });
  };

  const editFeature = (index: number) => {
    const feat = newClass.features[index];
    setEditingFeature({ ...feat, descriptions: [...(feat.descriptions || [""])] });
    setEditingIndex(index);
  };

  const cancelEdit = () => {
    setEditingFeature(null);
    setEditingIndex(null);
  };

  const removeFeature = (index: number) => {
    const updated = [...(newClass.features || [])];
    updated.splice(index, 1);
    setNewClass({ ...newClass, features: updated });
    if (editingIndex === index) cancelEdit();
  };

  // ------- Lógica de Conjuros -------
  const addSpell = () => {
    const chosen = selectedSpell ?? selectUniqueSuggestion();
    if (!chosen) {
      alert("Selecciona un conjuro de la lista (o escribe hasta que solo quede una coincidencia).");
      return;
    }
    const existing = Array.isArray(newClass.spellsByLevel) ? newClass.spellsByLevel : [];
    const entry: SpellEntry = {
      level: spellDraft.level,
      description: chosen.name ?? "",
      spellId: chosen.id,
    };
    setNewClass({
      ...newClass,
      spellsByLevel: [...existing, entry].sort((a, b) => a.level - b.level),
    });
    // Reset
    setSpellDraft({ level: 1, description: "" });
    setSpellQuery("");
    setSelectedSpell(null);
  };

  const removeSpell = (index: number) => {
    const updated = [...(newClass.spellsByLevel || [])];
    updated.splice(index, 1);
    setNewClass({ ...newClass, spellsByLevel: updated });
  };

  // ------- Navegación con autoguardado -------
  const handleNext = () => {
    // Guarda cambios en edición
    if (editingFeature) updateFeature();
    // Guarda borrador de característica si hay contenido
    if (!editingFeature && hasFeatureDraftContent) addFeature();
    // Guarda conjuro si hay uno seleccionado o coincidencia única
    const chosen = selectedSpell ?? selectUniqueSuggestion();
    if (chosen) addSpell();

    onNext();
  };

  // Atajos de teclado
  const onFeatureKeyDown = (e: React.KeyboardEvent) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "enter") {
      editingFeature ? updateFeature() : addFeature();
    }
  };
  const onSpellSearchKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      // Si hay sugerencias, elige la primera para agilizar
      if (!selectedSpell && filteredSuggestions.length > 0) {
        const first = filteredSuggestions[0];
        setSelectedSpell(first);
        setSpellQuery(first.name ?? "");
        setShowSuggestions(false);
      }
      addSpell();
    }
  };

  return (
    <div className="space-y-8">
      <h2 className="text-3xl font-bold text-red">✨ Características & Conjuros</h2>

      {/* Aviso de borradores */}
      {hasPendingEdits && (
        <div className="rounded-lg border border-gold bg-white/70 px-4 py-3 text-sm">
          <strong>Nota:</strong> Tienes cambios sin guardar. Se guardarán automáticamente al pulsar
          <span className="mx-1 font-semibold">“Continuar →”</span>.
        </div>
      )}

      <section className="border border-oak bg-parchment p-4 rounded-lg space-y-4">
        <label className="flex items-center gap-2 font-semibold text-oak">
          <input
            type="checkbox"
            checked={!!newClass.hasCompanion}
            onChange={(e) => setNewClass({ ...newClass, hasCompanion: e.target.checked })}
            className="accent-gold"
          />
          Tiene compañero
        </label>

        {/* ------------------------- Características ------------------------- */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-xl font-bold text-oak">🧩 Características</h3>
            <p className="text-xs text-oak/70">Sugerencia: Ctrl/Cmd + Enter para guardar</p>
          </div>

          {(newClass.features || []).map((feat, idx) => (
            <div key={idx} className="border border-oak bg-parchment p-3 rounded-lg">
              {editingIndex === idx && editingFeature ? (
                <div className="space-y-2" onKeyDown={onFeatureKeyDown}>
                  <input
                    type="number"
                    min={1}
                    className="input w-20"
                    value={editingFeature.level}
                    onChange={(e) =>
                      setEditingFeature({ ...editingFeature, level: parseInt(e.target.value) || 1 })
                    }
                  />
                  <input
                    type="text"
                    className="input w-full"
                    value={editingFeature.name}
                    onChange={(e) =>
                      setEditingFeature({ ...editingFeature, name: e.target.value })
                    }
                  />
                  <p className="text-sm font-semibold text-oak">Descripciones:</p>
                  {editingFeature.descriptions.map((desc, i) => (
                    <div key={i} className="flex gap-2 mt-1">
                      <textarea
                        className="input flex-1 min-h-[80px] resize-y"
                        value={desc}
                        onChange={(e) => {
                          const copy = [...editingFeature.descriptions];
                          copy[i] = e.target.value;
                          setEditingFeature({ ...editingFeature, descriptions: copy });
                        }}
                      />
                      <button
                        className="text-red"
                        onClick={() => {
                          const updated = editingFeature.descriptions.filter((_, j) => j !== i);
                          setEditingFeature({ ...editingFeature, descriptions: updated });
                        }}
                        aria-label="Eliminar descripción"
                        title="Eliminar descripción"
                      >
                        ❌
                      </button>
                    </div>
                  ))}
                  <button
                    className="text-sm text-oak hover:underline"
                    onClick={() =>
                      setEditingFeature({
                        ...editingFeature,
                        descriptions: [...editingFeature.descriptions, ""],
                      })
                    }
                  >
                    ➕ Agregar descripción
                  </button>
                  <div className="flex justify-end gap-3 mt-2">
                    <button className="text-gray-500 underline" onClick={cancelEdit}>
                      Cancelar
                    </button>
                    <button className="btn btn-primary" onClick={updateFeature}>
                      Guardar cambios
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <p className="font-bold text-indigo-900">
                    Nivel {feat.level} — {feat.name}
                  </p>
                  <div className="text-sm ml-6 text-oak space-y-2">
                    {(feat.descriptions || []).map((desc, i) => (
                      <p key={i} className="whitespace-pre-line">• {desc}</p>
                    ))}
                  </div>
                  <div className="flex gap-4 mt-1">
                    <button onClick={() => editFeature(idx)} className="text-blue-600 text-sm">
                      ✏️ Editar
                    </button>
                    <button onClick={() => removeFeature(idx)} className="text-red text-sm">
                      ❌ Eliminar
                    </button>
                  </div>
                </>
              )}
            </div>
          ))}

          {/* Formulario para nueva característica */}
          <div className="border border-oak bg-parchment p-4 rounded-lg" onKeyDown={onFeatureKeyDown}>
            <h4 className="font-bold mb-2 text-oak">➕ Nueva Característica</h4>
            <div className="flex items-center gap-2">
              <input
                type="number"
                min={1}
                value={featureDraft.level}
                onChange={(e) =>
                  setFeatureDraft({
                    ...featureDraft,
                    level: parseInt(e.target.value) || 1,
                  })
                }
                className="input w-20"
                placeholder="Nivel"
              />
              <input
                type="text"
                value={featureDraft.name}
                onChange={(e) => setFeatureDraft({ ...featureDraft, name: e.target.value })}
                className="input flex-1"
                placeholder="Nombre"
              />
            </div>

            <p className="text-sm font-semibold mt-4 text-oak">Descripciones:</p>
            {featureDraft.descriptions.map((desc, i) => (
              <div key={i} className="flex gap-2 mt-1">
                <input
                  type="text"
                  className="input flex-1"
                  value={desc}
                  onChange={(e) => {
                    const copy = [...featureDraft.descriptions];
                    copy[i] = e.target.value;
                    setFeatureDraft({ ...featureDraft, descriptions: copy });
                  }}
                  placeholder={`Detalle #${i + 1}`}
                />
                <button
                  onClick={() => {
                    const updated = featureDraft.descriptions.filter((_, index) => index !== i);
                    setFeatureDraft({ ...featureDraft, descriptions: updated });
                  }}
                  className="text-red"
                  aria-label="Quitar detalle"
                  title="Quitar detalle"
                >
                  ❌
                </button>
              </div>
            ))}
            <button
              onClick={() =>
                setFeatureDraft({ ...featureDraft, descriptions: [...featureDraft.descriptions, ""] })
              }
              className="mt-2 text-sm text-oak hover:underline"
            >
              ➕ Agregar descripción
            </button>

            <div className="mt-4 flex justify-end">
              <button onClick={addFeature} className="btn btn-primary">
                Guardar característica
              </button>
            </div>
          </div>
        </div>

        {/* ------------------------- Conjuros ------------------------- */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-xl font-bold text-oak">🪄 Conjuros por Nivel</h3>
            <p className="text-xs text-oak/70">Pulsa Enter para añadir el conjuro seleccionado</p>
          </div>

          {(newClass.spellsByLevel || []).map((s, idx) => (
            <div key={idx} className="border border-oak bg-parchment p-3 rounded-lg">
              <p className="text-oak font-medium">
                Nivel {s.level}: {s.description}
                {s.spellId ? <span className="text-xs text-oak/70"> · id: {s.spellId}</span> : null}
              </p>
              <button onClick={() => removeSpell(idx)} className="text-red text-sm mt-1">
                ❌ Eliminar
              </button>
            </div>
          ))}

          <div className="border border-oak bg-parchment p-4 rounded-lg">
            <h4 className="font-bold mb-2 text-oak">➕ Nuevo Conjuro</h4>

            <div className="grid grid-cols-[auto,1fr] gap-3 items-start">
              {/* Nivel (nivel de la clase al que se asocia el conjuro) */}
              <div className="flex items-center gap-2">
                <label className="sr-only">Nivel</label>
                <input
                  type="number"
                  min={1}
                  value={spellDraft.level}
                  onChange={(e) =>
                    setSpellDraft({
                      ...spellDraft,
                      level: parseInt(e.target.value) || 1,
                    })
                  }
                  className="input w-24"
                  placeholder="Nivel"
                />
              </div>

              {/* Buscador de conjuros */}
              <div className="relative">
                <label className="sr-only">Buscar conjuro</label>
                <input
                  type="text"
                  className="input w-full"
                  placeholder="Buscar y seleccionar conjuro…"
                  value={spellQuery}
                  onChange={(e) => {
                    setSpellQuery(e.target.value);
                    setSelectedSpell(null);
                  }}
                  onKeyDown={onSpellSearchKeyDown}
                  onFocus={() => setShowSuggestions(true)}
                  onBlur={() => setTimeout(() => setShowSuggestions(false), 120)}
                />
                {showSuggestions && filteredSuggestions.length > 0 && (
                  <ul className="absolute z-10 mt-1 max-h-64 w-full overflow-auto rounded-lg border border-oak bg-white shadow">
                    {filteredSuggestions.map((sp) => (
                      <li
                        key={sp.id}
                        className="cursor-pointer px-3 py-2 hover:bg-parchment/60"
                        onMouseDown={(e) => e.preventDefault()} // mantiene el foco para permitir el click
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
              </div>
            </div>

            <div className="mt-4 flex justify-end">
              <button onClick={addSpell} className="btn btn-primary">
                Guardar conjuro
              </button>
            </div>
          </div>
        </div>

        {/* Navegación */}
        <div className="flex justify-between pt-6">
          <button
            className="px-6 py-2 rounded-lg bg-gold text-burgundy font-bold hover:bg-gold/80 transition"
            onClick={retroceder}
          >
            ← Volver
          </button>
          <button
            className="px-6 py-2 rounded-lg bg-gold text-burgundy font-bold hover:bg-gold/80 transition"
            onClick={handleNext}
          >
            Continuar →
          </button>
        </div>
      </section>
    </div>
  );
}
