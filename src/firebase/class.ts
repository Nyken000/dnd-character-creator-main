import { db } from "../firebase";
import {
  collection,
  addDoc,
  serverTimestamp,
  setDoc,
  doc,
  getDoc,
  getDocs,
  deleteDoc,
} from "firebase/firestore";
import type { User } from "firebase/auth";
import type { CustomClass } from "../components/classCreator/ClassBasicInfoForm";

// Guarda una clase nueva en Firestore
export async function saveClass(user: User, customClass: CustomClass) {
  const classesCol = collection(db, "customClasses");
  const docRef = await addDoc(classesCol, {
    ...customClass,
    createdAt: serverTimestamp(),
  });
  return docRef.id;
}

// Actualiza una clase existente
export async function updateClass(userId: string, classId: string, customClass: CustomClass) {
  const ref = doc(db, "customClasses", classId);
  await setDoc(
    ref,
    {
      ...customClass,
      updatedAt: serverTimestamp(),
    },
    { merge: true }
  );
}

// Trae todas las clases del usuario
export async function getUserClasses(user: User) {
  const classesCol = collection(db, "users", user.uid, "classes");
  const snap = await getDocs(classesCol);
  return snap.docs.map((docu) => ({ id: docu.id, ...docu.data() }));
}

// Trae una clase específica desde users/{uid}/classes
export async function getClassById(userId: string, classId: string) {
  const ref = doc(db, "users", userId, "classes", classId);
  const snap = await getDoc(ref);
  if (snap.exists()) return snap.data();
  return null;
}

// Trae todas las clases custom (colección global)
export async function getAllCustomClasses(): Promise<(CustomClass & { id: string })[]> {
  const col = collection(db, "customClasses");
  const snap = await getDocs(col);
  return snap.docs.map((docu) => ({
    id: docu.id,
    ...(docu.data() as CustomClass),
  }));
}

export async function getCustomClassById(classId: string) {
  const ref = doc(db, "customClasses", classId);
  const snap = await getDoc(ref);
  if (snap.exists()) return snap.data();
  return null;
}

export async function deleteCustomClass(classId: string) {
  const ref = doc(db, "customClasses", classId);
  await deleteDoc(ref);
}
