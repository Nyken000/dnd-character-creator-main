// firebase/weapon.ts
import { db } from "../firebase";
import {
  addDoc,
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  deleteDoc,
  serverTimestamp,
} from "firebase/firestore";

// Define la estructura de cada bloque de daño
export interface WeaponDamage {
  cantidad: number;       // Ej: 1
  dado: string;           // Ej: d8
  tipoDaño: string;       // Ej: Slashing
}

export interface CustomWeapon {
  name: string;
  description: string;
  tipo: string;                // Ej: Club, Dagger, etc.
  tipoDaño: string;            // Tipo principal de daño
  habilidadAtaque: string;     // Strength, Dexterity, etc.
  rareza: string;              // Common, Rare, etc.
  requiereArmonizacion: boolean;

  propiedades: string[];       // Ej: ["Ligera", "Versátil"]

  // Subpropiedades condicionales (opcional)
  rango?: { min: number; max: number };
  municion?: string;
  versatil?: { cantidad: number; dado: string };
  arrojadiza?: { min: number; max: number };
  alcance?: number;

  bonificadorAtaqueExtra: number;
  dano: WeaponDamage[];        // Múltiples entradas de daño
  bonificadorDanoExtra: number;

  createdAt?: any;
  updatedAt?: any;
}

// Nombre de la colección
const WEAPONS_COLLECTION = "customWeapons";

// Guardar nueva arma
export async function saveWeapon(weapon: CustomWeapon): Promise<string> {
  const col = collection(db, WEAPONS_COLLECTION);
  const ref = await addDoc(col, {
    ...weapon,
    createdAt: serverTimestamp(),
  });
  return ref.id;
}

// Actualizar arma existente
export async function updateWeapon(id: string, weapon: CustomWeapon): Promise<void> {
  const ref = doc(db, WEAPONS_COLLECTION, id);
  await setDoc(
    ref,
    {
      ...weapon,
      updatedAt: serverTimestamp(),
    },
    { merge: true }
  );
}

// Eliminar arma
export async function deleteWeapon(id: string): Promise<void> {
  const ref = doc(db, WEAPONS_COLLECTION, id);
  await deleteDoc(ref);
}

// Obtener arma por ID
export async function getWeaponById(id: string): Promise<CustomWeapon | null> {
  const ref = doc(db, WEAPONS_COLLECTION, id);
  const snap = await getDoc(ref);
  if (snap.exists()) {
    return snap.data() as CustomWeapon;
  }
  return null;
}

// Obtener todas las armas
export async function getAllWeapons(): Promise<(CustomWeapon & { id: string })[]> {
  const snap = await getDocs(collection(db, WEAPONS_COLLECTION));
  return snap.docs.map((doc) => ({
    id: doc.id,
    ...(doc.data() as CustomWeapon),
  }));
}
