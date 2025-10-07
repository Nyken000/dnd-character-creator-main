import { useState } from "react";
import type {
  MagicEffect,
  ActivationCondition,
  ConditionOperator,
  LogicalOperator,
  MagicEffectType,
  RechargeType,
} from "./itemEffects";

const allStats = [
  "Str", "Str saving throw", "Dex", "Dex saving throw", "Con", "Con saving throw",
  "Wis", "Wis saving throw", "Int", "Int saving throw", "Cha", "Cha saving throw",
  "AC", "PP", "HP", "Max. HP", "Initiative", "Speed", "PB", "Lvl", "Spell attack bonus",
  "Spell save DC", "Acrobatics", "Animal Handling", "Arcana", "Athletics", "Deception",
  "History", "Insight", "Intimidation", "Investigation", "Medicine", "Nature", "Perception",
  "Performance", "Persuasion", "Religion", "Sleight of Hand", "Stealth", "Survival", "Special Ability"
];

const operators: ConditionOperator[] = ["=", "≠", "<", "≤", ">", "≥"];
const logicOptions: LogicalOperator[] = ["and", "or"];
const rechargeTypes: RechargeType[] = ["Long-rest", "Short-rest", "Dusk", "Dawn", "Manual"];
const diceOptions = ["d4", "d6", "d8", "d10", "d12"];
const effectTypes: MagicEffectType[] = [
  "None", "Add to stat", "Set stat", "Disadvantage", "Advantage", "Add to attack", "Add to damage",
  "Add spell slot usage", "Add to max. spell slots", "Add spell", "Use spell"
];

export default function MagicEffectForm({
  onChange,
  defaultEffect,
  onRemove,
}: {
  onChange: (effect: MagicEffect) => void;
  defaultEffect?: MagicEffect;
  onRemove?: () => void;
}) {
  const [effect, setEffect] = useState<MagicEffect>({
  name: "",
  type: "Passive",
  activationConditions: [],
  hasCharges: false,
  effect: "None",
  ...(defaultEffect ?? {}),
  recharge: {
    amount: defaultEffect?.recharge?.amount ?? 0,
    die: defaultEffect?.recharge?.die ?? "d4",
    bonus: defaultEffect?.recharge?.bonus ?? 0,
    type: defaultEffect?.recharge?.type ?? "Long-rest",
  },
});


  const update = (key: keyof MagicEffect, value: any) => {
    const updated = { ...effect, [key]: value };
    setEffect(updated);
    onChange(updated);
  };

  const addCondition = () => {
    const newCond: ActivationCondition = { stat: "Str", operator: "≥", value: 0 };
    update("activationConditions", [...effect.activationConditions, newCond]);
  };

  const updateCondition = (i: number, key: keyof ActivationCondition, value: any) => {
    const updatedConds = [...effect.activationConditions];
    updatedConds[i] = { ...updatedConds[i], [key]: value };
    update("activationConditions", updatedConds);
  };

  const removeCondition = (i: number) => {
    const updated = [...effect.activationConditions];
    updated.splice(i, 1);
    update("activationConditions", updated);
  };

  return (
    <div className="border border-gold rounded-lg p-4 bg-white mb-6">
      <h3 className="text-xl font-bold text-indigo-900 mb-2">🎇 Efecto</h3>

      <input
        className="w-full border rounded px-3 py-1 mb-2"
        placeholder="Nombre del efecto"
        value={effect.name}
        onChange={(e) => update("name", e.target.value)}
      />

      <div className="mb-4">
        <label className="block font-semibold mb-1">Tipo:</label>
        <select className="w-full border rounded" value={effect.type} onChange={(e) => update("type", e.target.value)}>
          <option>Passive</option>
          <option>Long-rest triggered</option>
          <option>Short-rest triggered</option>
          <option>Triggered at dusk</option>
          <option>Triggered at dawn</option>
          <option>Active</option>
        </select>
      </div>

      <div className="mb-2">
        <div className="flex justify-between items-center mb-1">
          <span className="font-semibold">Condiciones de activación</span>
          <button type="button" className="text-sm text-purple-700" onClick={addCondition}>➕ Añadir</button>
        </div>
        {effect.activationConditions.map((cond, i) => (
          <div key={i} className="flex gap-2 mb-2 items-center">
            {i > 0 && (
              <select
                value={cond.logic ?? "and"}
                onChange={(e) => updateCondition(i, "logic", e.target.value)}
                className="border rounded"
              >
                {logicOptions.map(op => <option key={op}>{op}</option>)}
              </select>
            )}
            <select
              value={cond.stat}
              onChange={(e) => updateCondition(i, "stat", e.target.value)}
              className="border rounded"
            >
              {allStats.map(stat => <option key={stat}>{stat}</option>)}
            </select>
            <select
              value={cond.operator}
              onChange={(e) => updateCondition(i, "operator", e.target.value)}
              className="border rounded"
            >
              {operators.map(op => <option key={op}>{op}</option>)}
            </select>
            <input
              type="number"
              value={cond.value}
              onChange={(e) => updateCondition(i, "value", +e.target.value)}
              className="w-16 border rounded px-1"
            />
            <button type="button" className="text-red-700 text-lg" onClick={() => removeCondition(i)}>❌</button>
          </div>
        ))}
      </div>

      <label className="flex items-center gap-2 mb-2">
        <input
          type="checkbox"
          checked={effect.hasCharges}
          onChange={() => update("hasCharges", !effect.hasCharges)}
        />
        Tiene cargas
      </label>

      {effect.hasCharges && (
        <div className="flex gap-2 mb-2 items-end">
          <label>Recharges:</label>
          <input
            type="number"
            placeholder="min"
            className="w-16 border rounded px-1"
            value={effect.recharge?.amount}
            onChange={(e) => update("recharge", { ...effect.recharge, amount: +e.target.value })}
          />
          <select
            className="border rounded"
            value={effect.recharge?.die}
            onChange={(e) => update("recharge", { ...effect.recharge, die: e.target.value })}
          >
            {diceOptions.map(d => <option key={d}>{d}</option>)}
          </select>
          <span>+</span>
          <input
            type="number"
            className="w-16 border rounded px-1"
            value={effect.recharge?.bonus}
            onChange={(e) => update("recharge", { ...effect.recharge, bonus: +e.target.value })}
          />
          <select
            className="border rounded"
            value={effect.recharge?.type}
            onChange={(e) => update("recharge", { ...effect.recharge, type: e.target.value })}
          >
            {rechargeTypes.map(t => <option key={t}>{t}</option>)}
          </select>
        </div>
      )}

      <div>
        <label className="block font-semibold mb-1">Efecto:</label>
        <select
          className="w-full border rounded"
          value={effect.effect}
          onChange={(e) => update("effect", e.target.value)}
        >
          {effectTypes.map(eff => <option key={eff}>{eff}</option>)}
        </select>
      </div>

      {onRemove && (
        <button
          type="button"
          onClick={onRemove}
          className="text-sm text-red-700 mt-2 hover:underline"
        >
          ❌ Eliminar este efecto
        </button>
      )}
    </div>
  );
}
