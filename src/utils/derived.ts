export type AbilKey = "STR" | "DEX" | "CON" | "INT" | "WIS" | "CHA";

export const abilityMod = (score: number | undefined): number => {
  const n = typeof score === "number" ? score : 10;
  return Math.floor((n - 10) / 2);
};

export const profBonus = (level: number): number => {
  if (level >= 17) return 6;
  if (level >= 13) return 5;
  if (level >= 9) return 4;
  if (level >= 5) return 3;
  return 2;
};

// Mapa de habilidades -> característica
export const SKILL_TO_ABILITY: Record<
  | "Acrobatics"
  | "Animal Handling"
  | "Arcana"
  | "Athletics"
  | "Deception"
  | "History"
  | "Insight"
  | "Intimidation"
  | "Investigation"
  | "Medicine"
  | "Nature"
  | "Perception"
  | "Performance"
  | "Persuasion"
  | "Religion"
  | "Sleight of Hand"
  | "Stealth"
  | "Survival",
  AbilKey
> = {
  Acrobatics: "DEX",
  "Animal Handling": "WIS",
  Arcana: "INT",
  Athletics: "STR",
  Deception: "CHA",
  History: "INT",
  Insight: "WIS",
  Intimidation: "CHA",
  Investigation: "INT",
  Medicine: "WIS",
  Nature: "INT",
  Perception: "WIS",
  Performance: "CHA",
  Persuasion: "CHA",
  Religion: "INT",
  "Sleight of Hand": "DEX",
  Stealth: "DEX",
  Survival: "WIS",
};

export const ALL_SKILLS = Object.keys(SKILL_TO_ABILITY) as (keyof typeof SKILL_TO_ABILITY)[];
