// firebase/armor.ts
import { db } from "../firebase";
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  serverTimestamp,
  setDoc,
} from "firebase/firestore";

export type ArmorType = "Light" | "Medium" | "Heavy" | "Shield";
export type ArmorModifier =
  | "None"
  | "Strength"
  | "Dexterity"
  | "Constitution"
  | "Intelligence"
  | "Wisdom"
  | "Charisma";

export interface CustomArmor {
  name: string;
  description: string;
  type: ArmorType;
  disadvantageStealth: boolean;
  baseAC: number;
  modifier: ArmorModifier;
  maxBonus: number | null;
  strengthReq: number;
}

const ARMOR_COLLECTION = "customArmor";

export async function saveArmor(armor: CustomArmor): Promise<string> {
  const col = collection(db, ARMOR_COLLECTION);
  const ref = await addDoc(col, {
    ...armor,
    createdAt: serverTimestamp(),
  });
  return ref.id;
}

export async function updateArmor(id: string, armor: CustomArmor): Promise<void> {
  const ref = doc(db, ARMOR_COLLECTION, id);
  await setDoc(
    ref,
    {
      ...armor,
      updatedAt: serverTimestamp(),
    },
    { merge: true }
  );
}

export async function deleteArmor(id: string): Promise<void> {
  const ref = doc(db, ARMOR_COLLECTION, id);
  await deleteDoc(ref);
}

export async function getArmorById(id: string): Promise<(CustomArmor & { id: string }) | null> {
  const ref = doc(db, ARMOR_COLLECTION, id);
  const snap = await getDoc(ref);
  if (snap.exists()) {
    return { id: snap.id, ...(snap.data() as CustomArmor) };
  }
  return null;
}

export async function getAllArmor(): Promise<(CustomArmor & { id: string })[]> {
  const snap = await getDocs(collection(db, ARMOR_COLLECTION));
  return snap.docs.map((doc) => ({
    id: doc.id,
    ...(doc.data() as CustomArmor),
  }));
}
