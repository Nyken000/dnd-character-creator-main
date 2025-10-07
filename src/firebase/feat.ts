import { db } from "../firebase";
import {
  collection,
  getDocs,
  deleteDoc,
  doc,
  getDoc,
  setDoc,
  serverTimestamp,
  addDoc,
} from "firebase/firestore";

export type Feat = {
  name: string;
  hiddenName?: string; // alias interno para filtros/búsquedas
  prerequisite?: string; // prerrequisito textual
  descripciones: { nivel: number; texto: string }[];
};

export async function saveFeat(feat: {
  name: string;
  hiddenName?: string;
  prerequisite?: string;
  descripciones: { nivel: number; texto: string }[];
}) {
  const col = collection(db, "customFeats");
  await addDoc(col, {
    ...feat,
    createdAt: serverTimestamp(),
  });
}

export async function getAllFeats() {
  const snap = await getDocs(collection(db, "customFeats"));
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

export async function deleteFeat(id: string) {
  await deleteDoc(doc(db, "customFeats", id));
}

export async function getFeatById(id: string): Promise<Feat | null> {
  const ref = doc(db, "customFeats", id);
  const snap = await getDoc(ref);
  if (snap.exists()) {
    return snap.data() as Feat;
  }
  return null;
}

export async function updateFeat(
  id: string,
  data: Partial<{
    name: string;
    hiddenName?: string;
    prerequisite?: string;
    descripciones: { nivel: number; texto: string }[];
  }>
) {
  await setDoc(
    doc(db, "customFeats", id),
    {
      ...data,
      updatedAt: serverTimestamp(),
    },
    { merge: true }
  );
}
