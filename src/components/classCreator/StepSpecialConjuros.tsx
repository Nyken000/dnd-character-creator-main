import React, { useState } from "react";
import type {
  CustomClass,
  CasterProgression,
  AbilityAttribute,
  SpecialAbility,
  SelectableFeatureSet,
  AdvancedRule,
  SubRule,
} from "./ClassBasicInfoForm";

const casterOptions: { label: string; value: CasterProgression }[] = [
  { label: "Full (1)", value: "Full" },
  { label: "Half (1/2)", value: "Half" },
  { label: "Third (1/3)", value: "Third" },
  { label: "Zero (0)", value: "Zero" },
  { label: "As Parent (Class)", value: "AsParent" },
  { label: "Custom", value: "Custom" },
];

const atributos: AbilityAttribute[] = ["STR", "DEX", "CON", "INT", "WIS", "CHA"];
const aggregators = ["Max of", "Min of"] as const;
const valueOptions: string[] = [
  "Constant",
  ...atributos,
  ...atributos.map((a) => `${a} saving throw`),
  "AC",
  "HP",
  "Max HP",
  "PB",
  "Lvl",
  "Initiative",
  "Speed",
  "Spell attack bonus",
  "Spell save DC",
  "Acrobatics",
  "Animal Handling",
  "Arcana",
  "Athletics",
  "Deception",
  "History",
  "Insight",
  "Intimidation",
  "Investigation",
  "Medicine",
  "Nature",
  "Perception",
  "Performance",
  "Persuasion",
  "Religion",
  "Sleight of Hand",
  "Stealth",
  "Survival",
];

interface Props {
  newClass: CustomClass;
  setNewClass: (c: CustomClass) => void;
  onNext: () => void;
  retroceder: () => void;
}

export default function StepSpecialConjuros({
  newClass,
  setNewClass,
  onNext,
  retroceder,
}: Props) {
  const [showSpecialModal, setShowSpecialModal] = useState(false);
  const [specialDraft, setSpecialDraft] = useState<SpecialAbility>({
    name: "",
    associatedValueName: "",
    mode: "basic",
    maxPerLevel: [],
    advancedRules: [],
  });

  const [showSelectableModal, setShowSelectableModal] = useState(false);
  const [selDraft, setSelDraft] = useState<SelectableFeatureSet>({
    name: "",
    reselectionAllowed: false,
    maxPerLevel: [],
    features: [],
  });

  // ── FEATURE-SELECT helpers ─────────────────────────────────
  const [showFeatureModal, setShowFeatureModal] = useState(false);
  const [featureDraft, setFeatureDraft] = useState<{ level: number; name: string; descriptions: { level: number; text: string}[] }>({
    level: 1,
    name: "",
    descriptions: [],
  });

  const addFeature = () => {
    setSelDraft(prev => ({
      ...prev,
      features: [...(prev.features || []), featureDraft],
    }));
  };
  const removeFeature = (i: number) => {
    setSelDraft(prev => ({
      ...prev,
      features: prev.features!.filter((_, idx) => idx !== i),
    }));
  };
  const updateFeatureDraft = (key: "level" | "name" | "descriptions", val: any) =>
    setFeatureDraft(d => ({ ...d, [key]: val }));

  // ── BASIC mode helpers ─────────────────────────────────
  const addBasic = () => {
    setSpecialDraft((prev) => ({
      ...prev,
      maxPerLevel: [...prev.maxPerLevel, { level: 1, quantity: 1 }],
    }));
  };
  const updateBasic = (i: number, key: "level" | "quantity", val: number) => {
    setSpecialDraft((prev) => ({
      ...prev,
      maxPerLevel: prev.maxPerLevel.map((e, idx) =>
        idx === i ? { ...e, [key]: val } : e
      ),
    }));
  };
  const removeBasic = (i: number) => {
    setSpecialDraft((prev) => ({
      ...prev,
      maxPerLevel: prev.maxPerLevel.filter((_, idx) => idx !== i),
    }));
  };

  // ── SELECTABLE helpers ──────────────────────────────────
  const addSelectable = () => {
    setSelDraft((prev) => ({
      ...prev,
      maxPerLevel: [...prev.maxPerLevel, { level: 1, quantity: 1 }],
    }));
  };
  const updateSelectable = (i: number, key: "level" | "quantity", val: number) => {
    setSelDraft((prev) => ({
      ...prev,
      maxPerLevel: prev.maxPerLevel.map((e, idx) =>
        idx === i ? { ...e, [key]: val } : e
      ),
    }));
  };
  const removeSelectable = (i: number) => {
    setSelDraft((prev) => ({
      ...prev,
      maxPerLevel: prev.maxPerLevel.filter((_, idx) => idx !== i),
    }));
  };

  // ── ADVANCED rule helpers ──────────────────────────────
  const addAdvRule = () => {
    setSpecialDraft((prev) => ({
      ...prev,
      advancedRules: [
        ...prev.advancedRules,
        { level: 1, aggregator: "Max of", subRules: [] }, // sin "die"
      ],
    }));
  };

  const updateAdvRuleLevel = (idx: number, newLevel: number) => {
    setSpecialDraft((prev: SpecialAbility): SpecialAbility => ({
      ...prev,
      advancedRules: prev.advancedRules.map((r, i) =>
        i === idx ? { ...r, level: newLevel } : r
      ),
    }));
  };

  const updateAdvRuleAggregator = (
    idx: number,
    agg: typeof aggregators[number]
  ) => {
    setSpecialDraft((prev: SpecialAbility): SpecialAbility => ({
      ...prev,
      advancedRules: prev.advancedRules.map((r, i) =>
        i === idx ? { ...r, aggregator: agg } : r
      ),
    }));
  };

  const removeAdvRule = (idx: number) => {
    setSpecialDraft((prev: SpecialAbility): SpecialAbility => ({
      ...prev,
      advancedRules: prev.advancedRules.filter((_, i) => i !== idx),
    }));
  };

  // ── SUB-RULE helpers ───────────────────────────────────
  const addSubRule = (ruleIdx: number) => {
    setSpecialDraft((prev: SpecialAbility): SpecialAbility => {
      const nuevos: AdvancedRule[] = prev.advancedRules.map((rule, i) => {
        if (i !== ruleIdx) return rule;
        return {
          ...rule,
          subRules: [...rule.subRules, { sign: "+", key: "Constant", multiplier: 1 }],
        };
      });
      return { ...prev, advancedRules: nuevos };
    });
  };

  const updateSubRule = (
    ruleIdx: number,
    subIdx: number,
    key: keyof SubRule,
    val: SubRule[typeof key]
  ) => {
    setSpecialDraft((prev) => ({
      ...prev,
      advancedRules: prev.advancedRules.map((r, i) => {
        if (i !== ruleIdx) return r;
        return {
          ...r,
          subRules: r.subRules.map((s, j) =>
            j === subIdx ? { ...s, [key]: val } : s
          ),
        };
      }),
    }));
  };

  const removeSubRule = (ruleIdx: number, subIdx: number) => {
    setSpecialDraft((prev) => ({
      ...prev,
      advancedRules: prev.advancedRules.map((r, i) =>
        i === ruleIdx
          ? { ...r, subRules: r.subRules.filter((_, j) => j !== subIdx) }
          : r
      ),
    }));
  };

  // ── Guardar / eliminar ────────────────────────────────
  const saveSpecial = () => {
    setNewClass({
      ...newClass,
      specialAbilities: [...newClass.specialAbilities, specialDraft],
    });
    setShowSpecialModal(false);
  };
  const deleteSpecial = (i: number) => {
    setNewClass({
      ...newClass,
      specialAbilities: newClass.specialAbilities.filter((_, idx) => idx !== i),
    });
  };
  const saveSelectable = () => {
    setNewClass({
      ...newClass,
      selectableFeatureSets: [...newClass.selectableFeatureSets, selDraft],
    });
    setShowSelectableModal(false);
  };
  const deleteSelectable = (i: number) => {
    setNewClass({
      ...newClass,
      selectableFeatureSets: newClass.selectableFeatureSets.filter((_, idx) => idx !== i),
    });
  };

  return (
    <div className="space-y-8">
      <h2 className="text-3xl font-bold text-red">🛠️ Habilidades especiales y conjuros</h2>

      <section className="border border-oak bg-parchment p-4 rounded-lg space-y-6">
        {/* Especiales */}
        <div>
          <div className="flex items-center justify-between">
            <label className="font-semibold text-oak">Habilidades Especiales:</label>
            <button onClick={() => setShowSpecialModal(true)} className="text-2xl text-blue-600">
              ＋
            </button>
          </div>
          <div className="mt-2 space-y-2">
            {(newClass.specialAbilities || []).map((sa, i) => (
              <div
                key={i}
                className="flex items-center justify-between p-2 border border-oak bg-white rounded"
              >
                <span className="text-oak">{sa.name}</span>
                <button onClick={() => deleteSpecial(i)} className="text-red-500">
                  🗑️
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Seleccionables */}
        <div>
          <div className="flex items-center justify-between">
            <label className="font-semibold text-oak">Características Seleccionables:</label>
            <button onClick={() => setShowSelectableModal(true)} className="text-2xl text-blue-600">
              ＋
            </button>
          </div>
          <div className="mt-2 space-y-2">
            {(newClass.selectableFeatureSets || []).map((sf, i) => (
              <div
                key={i}
                className="flex items-center justify-between p-2 border border-oak bg-white rounded"
              >
                <span className="text-oak">{sf.name}</span>
                <button onClick={() => deleteSelectable(i)} className="text-red-500">
                  🗑️
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Dropdowns */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block font-semibold mb-1">Nivel de conjurador</label>
            <select
              className="input w-full"
              value={newClass.casterProgression}
              onChange={(e) =>
                setNewClass({
                  ...newClass,
                  casterProgression: e.target.value as CasterProgression,
                })
              }
            >
              {casterOptions.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </div>
          {newClass.casterProgression !== "Zero" && (
            <div>
              <label className="block font-semibold mb-1">Habilidad de Conjuración</label>
              <select
                className="input w-full"
                value={newClass.spellcastingAbility}
                onChange={(e) =>
                  setNewClass({
                    ...newClass,
                    spellcastingAbility: e.target.value as AbilityAttribute,
                  })
                }
              >
                {atributos.map((a) => (
                  <option key={a} value={a}>
                    {a}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>
        <div className="flex justify-between pt-6">
          <button onClick={retroceder} className="px-6 py-2 rounded-lg bg-gold text-burgundy font-bold hover:bg-gold/80 transition">
            ← Volver
          </button>
          <button onClick={onNext} className="px-6 py-2 rounded-lg bg-gold text-burgundy font-bold hover:bg-gold/80 transition">
            Continuar →
          </button>
        </div>
      </section>

      {/* Modal Especial */}
      {showSpecialModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-end">
          <div className="w-full bg-parchment p-6 rounded-t-xl space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="text-xl font-bold">Editar habilidad especial</h3>
              <button
                onClick={() =>
                  setSpecialDraft({
                    name: "",
                    associatedValueName: "",
                    mode: "basic",
                    maxPerLevel: [],
                    advancedRules: [],
                  })
                }
                className="text-red-500"
              >
                🗑️
              </button>
            </div>

            <input
              className="input w-full"
              placeholder="Nombre"
              value={specialDraft.name}
              onChange={(e) =>
                setSpecialDraft((d: SpecialAbility) => ({ ...d, name: e.target.value }))
              }
            />
            <input
              className="input w-full"
              placeholder="Nombre de Valor Asociado"
              value={specialDraft.associatedValueName}
              onChange={(e) =>
                setSpecialDraft((d: SpecialAbility) => ({
                  ...d,
                  associatedValueName: e.target.value,
                }))
              }
            />

            {/* Toggle modo */}
            <div className="flex gap-4">
              <button
                className={`px-4 py-2 border ${
                  specialDraft.mode === "basic" ? "bg-oak text-white" : "bg-parchment"
                }`}
                onClick={() =>
                  setSpecialDraft((d: SpecialAbility) => ({ ...d, mode: "basic" }))
                }
              >
                Basic mode
              </button>
              <button
                className={`px-4 py-2	border ${
                  specialDraft.mode === "advanced" ? "bg-oak text-white" : "bg-parchment"
                }`}
                onClick={() =>
                  setSpecialDraft((d: SpecialAbility) => ({ ...d, mode: "advanced" }))
                }
              >
                Advanced mode
              </button>
            </div>

            {/* UI según modo */}
            {specialDraft.mode === "basic" ? (
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="font-semibold">Cant. máx. por nivel</span>
                  <button onClick={addBasic} className="text-purple-600">
                    ＋
                  </button>
                </div>
                {specialDraft.maxPerLevel.map((entry, i) => (
                  <div key={i} className="flex gap-4 items-center">
                    <div className="flex flex-col text-sm">
                      <label>Desde nivel</label>
                      <input
                        type="number"
                        min={1}
                        className="input w-20"
                        value={entry.level}
                        onChange={(e) => updateBasic(i, "level", +e.target.value)}
                      />
                    </div>
                    <div className="flex flex-col text-sm">
                      <label>Cantidad</label>
                      <input
                        type="number"
                        min={1}
                        className="input w-20"
                        value={entry.quantity}
                        onChange={(e) => updateBasic(i, "quantity", +e.target.value)}
                      />
                    </div>
                    <div className="flex flex-col text-sm">
                      <label>Modificador</label>
                      <input
                        type="number"
                        className="input w-20"
                        value={entry.modifier ?? 0}
                        onChange={(e) =>
                          setSpecialDraft((prev) => ({
                            ...prev,
                            maxPerLevel: prev.maxPerLevel.map((el, idx) =>
                              idx === i ? { ...el, modifier: +e.target.value } : el
                            ),
                          }))
                        }
                      />
                    </div>
                    <button onClick={() => removeBasic(i)} className="text-red-500">
                      ✖
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex justify-between">
                  <span className="font-semibold">Reglas Avanzadas</span>
                  <button onClick={addAdvRule} className="text-purple-600">
                    ＋
                  </button>
                </div>
                {specialDraft.advancedRules.map((rule, ri) => (
                  <div key={ri} className="border-l-2 border-oak pl-4 space-y-2">
                    <div className="flex items-center gap-4">
                      <input
                        type="number"
                        min={1}
                        className="input w-16"
                        value={rule.level}
                        onChange={(e) => updateAdvRuleLevel(ri, +e.target.value)}
                      />
                      <select
                        className="input"
                        value={rule.aggregator}
                        onChange={(e) =>
                          updateAdvRuleAggregator(
                            ri,
                            e.target.value as typeof aggregators[number]
                          )
                        }
                      >
                        {aggregators.map((a) => (
                          <option key={a} value={a}>
                            {a}
                          </option>
                        ))}
                      </select>
                      <button onClick={() => removeAdvRule(ri)} className="text-red-500">
                        ✖
                      </button>
                    </div>
                    {rule.subRules.map((sr, si) => (
                      <div key={si} className="flex items-center gap-2 ml-6">
                        {si > 0 && (
                          <select
                            className="input w-16"
                            value={sr.sign}
                            onChange={(e) =>
                              updateSubRule(ri, si, "sign", e.target.value)
                            }
                          >
                            <option value="+">+</option>
                            <option value="-">-</option>
                          </select>
                        )}
                        <select
                          className="input flex-1"
                          value={sr.key}
                          onChange={(e) => updateSubRule(ri, si, "key", e.target.value)}
                        >
                          {valueOptions.map((v) => (
                            <option key={v} value={v}>
                              {v}
                            </option>
                          ))}
                        </select>
                        <span>x</span>
                        <input
                          type="number"
                          min={1}
                          className="input w-16"
                          value={sr.multiplier}
                          onChange={(e) =>
                            updateSubRule(ri, si, "multiplier", +e.target.value)
                          }
                        />
                        <button
                          onClick={() => removeSubRule(ri, si)}
                          className="text-red-500"
                        >
                          ✖
                        </button>
                      </div>
                    ))}
                    <button onClick={() => addSubRule(ri)} className="ml-6 text-purple-600">
                      ＋
                    </button>
                  </div>
                ))}
              </div>
            )}

            <div className="flex justify-end gap-4 pt-4">
              <button onClick={() => setShowSpecialModal(false)} className="font-semibold">
                CANCELAR
              </button>
              <button onClick={saveSpecial} className="font-semibold">
                EDITAR
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Seleccionables */}
      {showSelectableModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-end">
          <div className="w-full bg-parchment p-6 rounded-t-xl space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="text-xl font-bold">Editar conjunto de caract. selecc.</h3>
              <button
                onClick={() =>
                  setSelDraft({ name: "", reselectionAllowed: false, maxPerLevel: [], features: [] })
                }
                className="text-red-500"
              >
                🗑️
              </button>
            </div>

            <input
              type="text"
              placeholder="Nombre"
              value={selDraft.name}
              onChange={(e) => setSelDraft((d) => ({ ...d, name: e.target.value }))}
              className="input w-full"
            />

            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={selDraft.reselectionAllowed}
                onChange={(e) =>
                  setSelDraft((d) => ({ ...d, reselectionAllowed: e.target.checked }))
                }
                className="accent-gold"
              />
              Puede reseleccionar una al elegir nuevas
            </label>

            {/* Cant. por nivel */}
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="font-semibold">Cant. por nivel</span>
                <button onClick={addSelectable} className="text-purple-600">
                  ＋
                </button>
              </div>
              {selDraft.maxPerLevel.length > 0 && (
                <div className="flex gap-4 items-center text-sm font-semibold">
                  <span className="underline">Desde nivel</span>
                  <span className="underline">Cantidad</span>
                </div>
              )}
              {selDraft.maxPerLevel.map((entry, i) => (
                <div key={i} className="flex gap-4 items-center">
                  <input
                    type="number"
                    min={1}
                    className="input w-20"
                    value={entry.level}
                    onChange={(e) => updateSelectable(i, "level", +e.target.value)}
                  />
                  <input
                    type="number"
                    min={1}
                    className="input w-20"
                    value={entry.quantity}
                    onChange={(e) => updateSelectable(i, "quantity", +e.target.value)}
                  />
                  <button onClick={() => removeSelectable(i)} className="text-red-500">
                    ✖
                  </button>
                </div>
              ))}
            </div>

            {/* — NUEVA SECCIÓN: Features dentro del conjunto — */}
            <div className="border-t border-oak pt-4">
              <div className="flex items-center justify-between">
                <span className="font-semibold">Características Seleccionables:</span>
                <button onClick={() => setShowFeatureModal(true)} className="text-purple-600">
                  ＋
                </button>
              </div>
              {(selDraft.features || []).map((f, i) => (
                <div key={i} className="flex items-center gap-2 mt-2">
                  <span className="underline text-sm">{`NvL ${f.level}`}</span>
                  <span
                    className="cursor-pointer text-purple-600 underline text-sm"
                    onClick={() => {
                      setFeatureDraft(f);
                      setShowFeatureModal(true);
                    }}
                  >
                    ✍️
                  </span>
                  <button onClick={() => removeFeature(i)} className="text-red-500">
                    ✖
                  </button>
                </div>
              ))}
            </div>

            <div className="flex justify-end gap-4 pt-4">
              <button onClick={() => setShowSelectableModal(false)} className="font-semibold">
                CANCELAR
              </button>
              <button onClick={saveSelectable} className="font-semibold">
                EDITAR
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Sub-modal para Crear/Editar Feature */}
      {showFeatureModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center">
          <div className="w-full max-w-md bg-parchment p-6 rounded-xl space-y-4">
            <h3 className="text-xl font-bold">Nueva Característica</h3>
            <input
              type="number"
              min={1}
              className="input w-24"
              value={featureDraft.level}
              onChange={(e) => updateFeatureDraft("level", +e.target.value)}
              placeholder="Nivel"
            />
            <input
              type="text"
              className="input w-full"
              value={featureDraft.name}
              onChange={(e) => updateFeatureDraft("name", e.target.value)}
              placeholder="Nombre de característica"
            />
            
            <div>
              <label className="font-semibold">Descripciones:</label>
{featureDraft.descriptions.map((desc, j) => (
  <div key={j} className="flex items-center gap-2 mt-1">
    <input
      type="number"
      className="input w-20"
      value={desc.level}
      onChange={(e) => {
        const arr = [...featureDraft.descriptions];
        arr[j] = { ...arr[j], level: parseInt(e.target.value) || 0 };
        updateFeatureDraft("descriptions", arr);
      }}
      placeholder="Nivel"
    />
    <input
      type="text"
      className="input flex-1"
      value={desc.text}
      onChange={(e) => {
        const arr = [...featureDraft.descriptions];
        arr[j] = { ...arr[j], text: e.target.value };
        updateFeatureDraft("descriptions", arr);
      }}
      placeholder="Descripción"
    />
    <button
      onClick={() => {
        const arr = featureDraft.descriptions.filter((_, x) => x !== j);
        updateFeatureDraft("descriptions", arr);
      }}
      className="text-red-500"
    >
      ✖
    </button>
  </div>
))}
              <button
                onClick={() =>
                  updateFeatureDraft("descriptions", [
                    ...featureDraft.descriptions,
                    "",
                  ])
                }
                className="text-purple-600 mt-1"
              >
                ＋ Añadir descripción
              </button>
            </div>
            <div className="flex justify-end gap-4 pt-4">
              <button onClick={() => setShowFeatureModal(false)} className="font-semibold">
                CANCELAR
              </button>
              <button
                onClick={() => {
                  addFeature();
                  setShowFeatureModal(false);
                }}
                className="font-semibold"
              >
                GUARDAR
              </button>
            </div>
          </div>
          
        </div>
        
      )}
    </div>
  );
}
