// src/firebase/character.ts
import { db } from "../firebase";
import {
  addDoc,
  collection,
  serverTimestamp,
  updateDoc,
  doc,
  getDoc,
  getDocs,
  query,
  where,
  onSnapshot,
} from "firebase/firestore";

/**
 * 👉 NOTA:
 * - Conserva TODO lo que ya tenías.
 * - Se añadieron **campos opcionales** que usa la vista de personaje (equipamiento, feats, monedas, etc.).
 * - Se añadieron helpers: subscribeCharacter (por id), pushArrayField / removeArrayField.
 */

/* ----------------------------- Tipos auxiliares ---------------------------- */

export type Coins = { cp: number; sp: number; ep: number; gp: number; pp: number };

/**
 * Estructura base que guardaremos en Firestore.
 * Puedes extenderla libremente si luego agregamos más pasos.
 */
export type CharacterDocument = {
  userId: string | null;

  // Paso 1 – Básicos
  name: string;
  raceId: string;
  classId: string;
  subclassId?: string | null;
  level: number;
  hpMethod: "roll" | "average" | "max";
  hpValue: number;
  abilities: {
    STR: number;
    DEX: number;
    CON: number;
    INT: number;
    WIS: number;
    CHA: number;
  };

  // Paso 2 – Trasfondo
  backgroundId: string;
  alignment: string;
  personalityTraits?: string;
  ideals?: string;
  bonds?: string;
  flaws?: string;
  about?: string;

  // Paso 3 – Habilidades / Herramientas / Idiomas / Equipo
  grantedSkills: string[];  // del trasfondo (automáticas)
  chosenSkills: string[];   // elegidas por clase
  chosenTools: string[];
  chosenLanguages: string[];
  equipmentChoices: Record<string, string[]>;

  // Derivados útiles
  allSkills: string[];      // grantedSkills + chosenSkills (sin duplicados)

  /* ---------- Campos opcionales usados por la vista de personaje ---------- */
  // Competencias explícitas (alias para compatibilidad con la vista)
  skillProficiencies?: string[]; // si no está, la vista usa allSkills
  savingThrowProficiencies?: Array<"STR" | "DEX" | "CON" | "INT" | "WIS" | "CHA">;

  // Estado actual y equipo
  currentHP?: number;
  coins?: Coins;
  equippedArmorId?: string | null;
  equippedWeaponIds?: string[];   // ids de armas equipadas
  equipmentItemIds?: string[];    // ids de objetos en inventario

  // Extras
  featIds?: string[];
  spellIds?: string[];

  createdAt?: any;
  updatedAt?: any;
};

// Alias para compatibilidad con otros imports
export type CharacterDoc = CharacterDocument;

const CHARACTERS_COLLECTION = "characters";

/** Guarda un nuevo personaje y devuelve el id del documento. */
export async function saveCharacter(data: CharacterDocument): Promise<string> {
  const ref = await addDoc(collection(db, CHARACTERS_COLLECTION), {
    ...data,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return ref.id;
}

/** Actualiza parcialmente un personaje existente. */
export async function updateCharacter(
  id: string,
  patch: Partial<CharacterDocument>
): Promise<void> {
  const ref = doc(db, CHARACTERS_COLLECTION, id);
  await updateDoc(ref, { ...patch, updatedAt: serverTimestamp() });
}

/** Obtiene un personaje por id (solo data). */
export async function getCharacterById(id: string): Promise<CharacterDocument | null> {
  const ref = doc(db, CHARACTERS_COLLECTION, id);
  const snap = await getDoc(ref);
  return snap.exists() ? (snap.data() as CharacterDocument) : null;
}

/** Obtiene un personaje por id con el id incluido. */
export async function getCharacterWithId(
  id: string
): Promise<{ id: string; data: CharacterDocument } | null> {
  const ref = doc(db, CHARACTERS_COLLECTION, id);
  const snap = await getDoc(ref);
  if (!snap.exists()) return null;
  return { id: snap.id, data: snap.data() as CharacterDocument };
}

/**
 * Lista los personajes del usuario autenticado (consulta simple sin índices compuestos).
 * Ordena en el cliente por updatedAt/createdAt descendente.
 */
export async function getMyCharacters(
  userId: string
): Promise<Array<{ id: string; data: CharacterDocument }>> {
  const qy = query(collection(db, CHARACTERS_COLLECTION), where("userId", "==", userId));
  const snap = await getDocs(qy);
  const rows = snap.docs.map((d) => ({ id: d.id, data: d.data() as CharacterDocument }));

  const toMillis = (ts: any) => {
    if (!ts) return 0;
    if (typeof ts.toMillis === "function") return ts.toMillis();
    if (ts.seconds) return ts.seconds * 1000 + (ts.nanoseconds || 0) / 1e6;
    return 0;
  };

  rows.sort(
    (a, b) =>
      (toMillis(b.data.updatedAt) || toMillis(b.data.createdAt)) -
      (toMillis(a.data.updatedAt) || toMillis(a.data.createdAt))
  );

  return rows;
}

/**
 * Suscripción en tiempo real a los personajes del usuario.
 * Devuelve la función para desuscribirse.
 */
export function subscribeMyCharacters(
  userId: string,
  cb: (items: Array<{ id: string; data: CharacterDocument }>) => void
) {
  const qy = query(collection(db, CHARACTERS_COLLECTION), where("userId", "==", userId));
  return onSnapshot(qy, (snap) => {
    const rows = snap.docs.map((d) => ({ id: d.id, data: d.data() as CharacterDocument }));

    const toMillis = (ts: any) => {
      if (!ts) return 0;
      if (typeof ts.toMillis === "function") return ts.toMillis();
      if (ts.seconds) return ts.seconds * 1000 + (ts.nanoseconds || 0) / 1e6;
      return 0;
    };

    rows.sort(
      (a, b) =>
        (toMillis(b.data.updatedAt) || toMillis(b.data.createdAt)) -
        (toMillis(a.data.updatedAt) || toMillis(a.data.createdAt))
    );

    cb(rows);
  });
}

/* ------------------------ Suscripción por documento ------------------------ */
export function subscribeCharacter(
  id: string,
  cb: (c: (CharacterDocument & { id: string }) | null) => void
) {
  const ref = doc(db, CHARACTERS_COLLECTION, id);
  return onSnapshot(ref, (snap) => {
    if (!snap.exists()) return cb(null);
    const data = snap.data() as CharacterDocument;
    cb({ id: snap.id, ...data });             // 👈 aplanado
  });
}

/* --------------------- Helpers para arrays en el doc ---------------------- */

type ArrayFieldKeys = Extract<
  keyof CharacterDocument,
  | "featIds"
  | "equipmentItemIds"
  | "equippedWeaponIds"
  | "spellIds"
  | "chosenSkills"
  | "grantedSkills"
  | "chosenTools"
  | "chosenLanguages"
  | "allSkills"
>;

/** Agrega un valor a un campo de arreglo si no existe. */
export async function pushArrayField(
  id: string,
  field: ArrayFieldKeys,
  value: any
) {
  const data = await getCharacterById(id);
  const current = (data?.[field] as any[]) || [];
  if (!Array.isArray(current)) {
    throw new Error(`El campo '${String(field)}' no es un arreglo en el documento`);
  }
  if (!current.some((v) => v === value)) {
    await updateCharacter(id, { [field]: [...current, value] } as any);
  }
}

/** Elimina un valor de un campo de arreglo. */
export async function removeArrayField(
  id: string,
  field: ArrayFieldKeys,
  value: any
) {
  const data = await getCharacterById(id);
  const current = (data?.[field] as any[]) || [];
  if (!Array.isArray(current)) {
    throw new Error(`El campo '${String(field)}' no es un arreglo en el documento`);
  }
  await updateCharacter(
    id,
    { [field]: current.filter((v) => v !== value) } as any
  );
}
