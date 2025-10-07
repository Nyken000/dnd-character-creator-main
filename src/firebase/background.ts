import { db } from "../firebase";
import {
  addDoc,
  collection,
  getDoc,
  getDocs,
  doc,
  setDoc,
  serverTimestamp,
  deleteDoc,
} from "firebase/firestore";

// Tipos de equipamiento
export interface EquipmentItem {
  name: string;
  isMunition: boolean;
  munitionType?: string; // ¡No enviar undefined a Firestore!
}

export interface EquipmentBlock {
  cantidadAEligir: number;
  opciones: EquipmentItem[];
}

// Tipos de características
export interface BackgroundFeature {
  name: string;
  descriptions: {
    level: number;
    text: string;
  }[];
}

// Tipos de competencias
export interface Proficiency {
  name: string;
  isSelection: boolean;
  description?: string;
}

export interface SkillSet {
  cantidadAEligir: number;
  opciones: string[];
}

// Tipo de trasfondo personalizado
export interface CustomBackground {
  name: string;
  gold: number;
  features: BackgroundFeature[];
  equipmentOptions: EquipmentBlock[];
  skills: SkillSet[];
  toolProficiencies: Proficiency[];
  languages: Proficiency[];
}

// Nombre de la colección
const BACKGROUNDS_COLLECTION = "customBackgrounds";

/* ------------------------ Normalizadores ------------------------ */

/** Normaliza un item de equipamiento, aceptando claves legacy como usesAmmo/ammoType/options/quantity. */
function normalizeEquipmentItem(raw: any): EquipmentItem {
  const isMunition =
    !!(raw?.isMunition ?? raw?.usesAmmo ?? raw?.isAmmo ?? false);
  const munitionType: string | undefined =
    typeof raw?.munitionType === "string"
      ? raw.munitionType
      : typeof raw?.ammoType === "string"
      ? raw.ammoType
      : undefined;

  return {
    name: String(raw?.name ?? ""),
    isMunition,
    munitionType, // se eliminará si es undefined al sanitizar
  };
}

function normalizeEquipmentBlock(raw: any): EquipmentBlock {
  const cantidadAEligir =
    typeof raw?.cantidadAEligir === "number"
      ? raw.cantidadAEligir
      : typeof raw?.quantity === "number"
      ? raw.quantity
      : 1;

  const opcionesSrc = Array.isArray(raw?.opciones)
    ? raw.opciones
    : Array.isArray(raw?.options)
    ? raw.options
    : [];

  return {
    cantidadAEligir,
    opciones: (opcionesSrc as any[]).map(normalizeEquipmentItem),
  };
}

function normalizeFeature(raw: any): BackgroundFeature {
  const descriptions = Array.isArray(raw?.descriptions)
    ? raw.descriptions
    : [];
  return {
    name: String(raw?.name ?? ""),
    descriptions: descriptions.map((d: any) => ({
      level:
        typeof d?.level === "number"
          ? d.level
          : parseInt(String(d?.level ?? 1)) || 1,
      text: String(d?.text ?? ""),
    })),
  };
}

function normalizeProficiency(raw: any): Proficiency {
  return {
    name: String(raw?.name ?? ""),
    isSelection: !!raw?.isSelection,
  };
}

function normalizeSkillSet(raw: any): SkillSet {
  const cantidadAEligir =
    typeof raw?.cantidadAEligir === "number"
      ? raw.cantidadAEligir
      : typeof raw?.quantity === "number"
      ? raw.quantity
      : 0;
  const opciones = Array.isArray(raw?.opciones)
    ? raw.opciones
    : Array.isArray(raw?.options)
    ? raw.options
    : [];
  return { cantidadAEligir, opciones: opciones.map((s: any) => String(s)) };
}

/** Normaliza totalmente un documento de trasfondo. */
export function normalizeBackground(raw: any): CustomBackground {
  return {
    name: String(raw?.name ?? ""),
    gold:
      typeof raw?.gold === "number" ? raw.gold : parseInt(String(raw?.gold ?? 0)) || 0,
    features: Array.isArray(raw?.features)
      ? raw.features.map(normalizeFeature)
      : [],
    equipmentOptions: Array.isArray(raw?.equipmentOptions)
      ? raw.equipmentOptions.map(normalizeEquipmentBlock)
      : [],
    skills: Array.isArray(raw?.skills) ? raw.skills.map(normalizeSkillSet) : [],
    toolProficiencies: Array.isArray(raw?.toolProficiencies)
      ? raw.toolProficiencies.map(normalizeProficiency)
      : [],
    languages: Array.isArray(raw?.languages)
      ? raw.languages.map(normalizeProficiency)
      : [],
  };
}

/* ------------------------ Sanitizador (NO enviar undefined) ------------------------ */

/**
 * Elimina `undefined` en profundidad para evitar:
 *  FirebaseError: setDoc() called with invalid data. Unsupported field value: undefined
 */
function sanitizeForFirestore<T = any>(val: T): T {
  if (Array.isArray(val)) {
    const arr = (val as any[]).map((v) => sanitizeForFirestore(v)).filter((v) => v !== undefined);
    return arr as any;
  }
  if (val && typeof val === "object") {
    const src: Record<string, any> = val as any;

    // regla específica: si un item no es munición, quitar el tipo
    if ("isMunition" in src && !src.isMunition && "munitionType" in src) {
      delete src.munitionType;
    }

    const out: Record<string, any> = {};
    Object.keys(src).forEach((k) => {
      const v = src[k];
      if (v === undefined) return; // omitimos undefined
      out[k] = sanitizeForFirestore(v);
    });
    return out as any;
  }
  // primitivos
  return val;
}

/* ------------------------ CRUD ------------------------ */

// Guardar nuevo trasfondo
export async function saveBackground(bg: CustomBackground): Promise<string> {
  try {
    console.groupCollapsed("[background.saveBackground] Intentando guardar");
    const payload = sanitizeForFirestore(bg);
    console.log("Payload (sanitizado):", payload);
    const col = collection(db, BACKGROUNDS_COLLECTION);
    const ref = await addDoc(col, {
      ...payload,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    console.info("[background.saveBackground] OK → id:", ref.id);
    console.groupEnd();
    return ref.id;
  } catch (err: any) {
    console.groupEnd?.();
    console.error("[background.saveBackground] ERROR:", err);
    throw err;
  }
}

// Actualizar trasfondo existente
export async function updateBackground(id: string, bg: CustomBackground): Promise<void> {
  try {
    console.groupCollapsed("[background.updateBackground] Intentando actualizar");
    const payload = sanitizeForFirestore(bg);
    console.log("id:", id);
    console.log("Payload (sanitizado):", payload);
    const ref = doc(db, BACKGROUNDS_COLLECTION, id);
    await setDoc(
      ref,
      {
        ...payload,
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );
    console.info("[background.updateBackground] OK");
    console.groupEnd();
  } catch (err: any) {
    console.groupEnd?.();
    console.error("[background.updateBackground] ERROR:", err);
    throw err;
  }
}

// Obtener trasfondo por ID (normalizado)
export async function getBackgroundById(id: string): Promise<CustomBackground | null> {
  const ref = doc(db, BACKGROUNDS_COLLECTION, id);
  const snap = await getDoc(ref);
  if (snap.exists()) {
    return normalizeBackground(snap.data());
  }
  return null;
}

// Obtener todos los trasfondos (normalizados)
export async function getAllBackgrounds(): Promise<(CustomBackground & { id: string })[]> {
  const snap = await getDocs(collection(db, BACKGROUNDS_COLLECTION));
  return snap.docs.map((d) => ({
    id: d.id,
    ...normalizeBackground(d.data()),
  }));
}

export async function deleteBackground(id: string): Promise<void> {
  const ref = doc(db, BACKGROUNDS_COLLECTION, id);
  await deleteDoc(ref);
}
