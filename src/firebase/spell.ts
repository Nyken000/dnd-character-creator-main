import { db } from "../firebase";
import {
  addDoc,
  collection,
  getDocs,
  getDoc,
  doc,
  setDoc,
  serverTimestamp,
  deleteDoc,
} from "firebase/firestore";

export interface CustomSpell {
  name: string;
  level: number; // 0 = Cantrip, 1–9
  school: string; // Ej: "Abjuration"
  ritual: boolean;
  castingTime: string;
  range: string;
  duration: string;
  components: string;
  description: string;
  higherLevels: string;
  classes: string[]; // Lista de IDs o nombres de clases que lo pueden aprender
}

// Nombre de la colección
const SPELLS_COLLECTION = "customSpells";

// Crear nuevo conjuro
export async function saveSpell(spell: CustomSpell): Promise<string> {
  const col = collection(db, SPELLS_COLLECTION);
  const ref = await addDoc(col, {
    ...spell,
    createdAt: serverTimestamp(),
  });
  return ref.id;
}

// Editar conjuro
export async function updateSpell(id: string, spell: CustomSpell): Promise<void> {
  const ref = doc(db, SPELLS_COLLECTION, id);
  await setDoc(ref, {
    ...spell,
    updatedAt: serverTimestamp(),
  }, { merge: true });
}

// Obtener todos los conjuros
export async function getAllSpells(): Promise<(CustomSpell & { id: string })[]> {
  const snap = await getDocs(collection(db, SPELLS_COLLECTION));
  return snap.docs.map(doc => ({
    id: doc.id,
    ...(doc.data() as CustomSpell)
  }));
}

// Obtener conjuro por ID
export async function getSpellById(id: string): Promise<CustomSpell | null> {
  const ref = doc(db, SPELLS_COLLECTION, id);
  const snap = await getDoc(ref);
  return snap.exists() ? (snap.data() as CustomSpell) : null;
}

export async function deleteSpell(id: string): Promise<void> {
  const ref = doc(db, SPELLS_COLLECTION, id);
  await deleteDoc(ref);
}