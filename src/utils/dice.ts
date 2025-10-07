import { clamp } from "./number";

/**
 * Convierte "d10", "1d8", "2d6" → 10 | 8 | 6 (caras del dado).
 * Si no puede inferirse, retorna 8 por defecto.
 */
export function getDieSides(die: string | undefined | null): number {
  if (!die) return 8;
  const s = String(die).toLowerCase().trim();
  const match = s.match(/(\d+)?d(\d+)/i);
  if (match) return parseInt(match[2], 10);
  // También aceptar "d12" sin cantidad
  const onlyDie = s.match(/d(\d+)/i);
  if (onlyDie) return parseInt(onlyDie[1], 10);
  return 8;
}

export type HpMethod = "roll" | "average" | "max";

/**
 * Calcula P. de Golpe según método y dado de la clase
 * - roll: 1..N
 * - average: mitad + 1 (ej: d10 → 6, d8 → 5, d6 → 4)
 * - max: N
 */
export function computeHP(method: HpMethod, dieSides: number): number {
  const sides = Math.max(1, Math.floor(dieSides) || 8);
  switch (method) {
    case "roll":
      return Math.floor(Math.random() * sides) + 1; // 1..N
    case "average":
      return Math.floor(sides / 2) + 1; // mitad + 1
    case "max":
      return sides;
    default:
      return Math.floor(sides / 2) + 1;
  }
}

/** Asegura que un puntaje de habilidad esté entre 0 y 20 */
export function normalizeAbilityScore(n: number | string | undefined): number {
  const val = Number.isFinite(n as number) ? Number(n) : parseInt(String(n || 0), 10);
  return clamp(isNaN(val) ? 8 : val, 0, 20);
}
