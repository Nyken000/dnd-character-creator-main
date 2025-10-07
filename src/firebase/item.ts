// firebase/item.ts
import { db } from "../firebase";
import {
  collection,
  addDoc,
  doc,
  getDoc,
  getDocs,
  deleteDoc,
  setDoc,
  serverTimestamp,
} from "firebase/firestore";
import type { MagicEffect } from "../components/itemEffects"; // ✅ asegúrate que esta ruta es correcta

// Tipos definidos según el manual
export type Currency = "cp" | "sp" | "ep" | "gp" | "pp";
export type WeightUnit = "lb" | "oz";
export type Rarity =
  | "None"
  | "Unknown"
  | "Varies"
  | "Common"
  | "Uncommon"
  | "Rare"
  | "Very rare"
  | "Legendary"
  | "Unique"
  | "Artifact";
export type AmmunitionType =
  | "Arrow"
  | "Bolt"
  | "Sling Bullet"
  | "Blowgun Needle"
  | "Firearm Ammunition";

export interface CustomItem {
  name: string;
  description: string;
  type: string;

  price: number;
  priceUnit: Currency;

  weight: number;
  weightUnit: WeightUnit;

  isAmmunition: boolean;
  ammunitionType?: AmmunitionType;

  rarity: Rarity;
  isMagic: boolean;

  requiresAttunement: boolean;
  changeNameOnAttune: boolean;
  attunedName?: string;

  isCursed: boolean;
  isSentient: boolean;
  isFocus: boolean;

  magicEffects?: MagicEffect[]; // ✅ NUEVO CAMPO PERMITIDO
}

const COLLECTION = "customItems";

// Crear nuevo
export async function saveItem(item: CustomItem): Promise<string> {
  const col = collection(db, COLLECTION);
  const ref = await addDoc(col, {
    ...item,
    createdAt: serverTimestamp(),
  });
  return ref.id;
}

// Editar existente
export async function updateItem(id: string, item: CustomItem): Promise<void> {
  const ref = doc(db, COLLECTION, id);
  await setDoc(
    ref,
    {
      ...item,
      updatedAt: serverTimestamp(),
    },
    { merge: true }
  );
}

// Eliminar por ID
export async function deleteItem(id: string): Promise<void> {
  const ref = doc(db, COLLECTION, id);
  await deleteDoc(ref);
}

// Obtener por ID
export async function getItemById(id: string): Promise<(CustomItem & { id: string }) | null> {
  const ref = doc(db, COLLECTION, id);
  const snap = await getDoc(ref);
  if (snap.exists()) {
    return { id: snap.id, ...(snap.data() as CustomItem) };
  }
  return null;
}

// Obtener todos
export async function getAllItems(): Promise<(CustomItem & { id: string })[]> {
  const snap = await getDocs(collection(db, COLLECTION));
  return snap.docs.map((doc) => ({
    id: doc.id,
    ...(doc.data() as CustomItem),
  }));
}
