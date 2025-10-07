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

// Tipo de subraza
export interface CustomSubrace {
  name: string;
  baseAC: number;
  speed: {
    normal: number;
    excavado: number;
    trepar: number;
    volar: number;
    nadar: number;
  };
  abilityBonuses: {
    FUE: number;
    DES: number;
    CON: number;
    INT: number;
    SAB: number;
    CAR: number;
  };
  traits: {
    nombre: string;
    descripciones: { nivel: number; texto: string }[];
  }[];
  armas: {
    nombre: string;
    tipoDaño: string;
    habilidadAtaque: string;
    cantidadDado: number;
    tipoDado: string;
  }[];
  spellcastingAbility: string;
  conjuros: any[];
  languages: { name: string; level: number }[];
  skillProficiencies: any[];
  armorProficiencies: any[];
  weaponProficiencies: any[];
  toolProficiencies: any[];
}

// Tipo de raza personalizada
export interface CustomRace {
  name: string;
  baseAC: number;
  speed: {
    normal: number;
    excavado: number;
    trepar: number;
    volar: number;
    nadar: number;
  };
  abilityBonuses: {
    FUE: number;
    DES: number;
    CON: number;
    INT: number;
    SAB: number;
    CAR: number;
  };
  traits: {
    nombre: string;
    descripciones: { nivel: number; texto: string }[];
  }[];
  armas: {
    nombre: string;
    tipoDaño: string;
    habilidadAtaque: string;
    cantidadDado: number;
    tipoDado: string;
  }[];
  spellcastingAbility: string;
  conjuros: any[];
  languages: { name: string; level: number }[];
  skillProficiencies: any[];
  armorProficiencies: any[];
  weaponProficiencies: any[];
  toolProficiencies: any[];

  // ✅ AÑADE ESTA LÍNEA
  subraces: CustomSubrace[];
}
// Colección general
const RACES_COLLECTION = "customRaces";

// Guardar una nueva raza
export async function saveRace(race: CustomRace): Promise<string> {
  const col = collection(db, RACES_COLLECTION);
  const ref = await addDoc(col, {
    ...race,
    createdAt: serverTimestamp(),
  });
  return ref.id;
}

// Actualizar raza existente
export async function updateRace(id: string, race: CustomRace): Promise<void> {
  const ref = doc(db, RACES_COLLECTION, id);
  await setDoc(
    ref,
    {
      ...race,
      updatedAt: serverTimestamp(),
    },
    { merge: true }
  );
}

// Obtener raza por ID
export async function getRaceById(id: string): Promise<CustomRace | null> {
  const ref = doc(db, RACES_COLLECTION, id);
  const snap = await getDoc(ref);
  if (snap.exists()) {
    return snap.data() as CustomRace;
  }
  return null;
}

// Obtener todas las razas
export async function getAllRaces(): Promise<(CustomRace & { id: string })[]> {
  const snap = await getDocs(collection(db, RACES_COLLECTION));
  return snap.docs.map((doc) => ({
    id: doc.id,
    ...(doc.data() as CustomRace),
  }));
}

export async function deleteRace(id: string): Promise<void> {
  const ref = doc(db, RACES_COLLECTION, id);
  await deleteDoc(ref);
}