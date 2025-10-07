// types/itemEffects.ts
export type ConditionOperator = "=" | "≠" | "<" | "≤" | ">" | "≥";
export type LogicalOperator = "and" | "or";
export type MagicEffectType =
  | "None"
  | "Add to stat"
  | "Set stat"
  | "Disadvantage"
  | "Advantage"
  | "Add to attack"
  | "Add to damage"
  | "Add spell slot usage"
  | "Add to max. spell slots"
  | "Add spell"
  | "Use spell";

export type RechargeType = "Long-rest" | "Short-rest" | "Dusk" | "Dawn" | "Manual";

export interface ActivationCondition {
  stat: string;
  operator: ConditionOperator;
  value: number;
  logic?: LogicalOperator; // si no es el primero
}

export interface MagicEffect {
  name: string;
  type: "Passive" | "Long-rest triggered" | "Short-rest triggered" | "Triggered at dusk" | "Triggered at dawn" | "Active";
  activationConditions: ActivationCondition[];
  hasCharges: boolean;
  charges?: number;
  recharge?: {
    amount: number;
    die: string;
    bonus: number;
    type: RechargeType;
  };
  effect: MagicEffectType;
}
