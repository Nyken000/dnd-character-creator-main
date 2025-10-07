// src/hooks/useUserRole.ts
import { useEffect, useState } from "react";
import { doc, getDoc } from "firebase/firestore";
import { useAuthUser } from "./useAuthUser";
import { db } from "../firebase";

export function useUserRole(): string | null {
  const user = useAuthUser();
  const [role, setRole] = useState<string | null>(null);

  useEffect(() => {
    if (!user) {
      console.warn("⚠️ No hay usuario autenticado aún.");
      return;
    }

    console.log("✅ Usuario autenticado:");
    console.log("UID:", user.uid);

    const fetchRole = async () => {
      try {
        const userRef = doc(db, "users", user.uid);
        const snap = await getDoc(userRef);

        if (snap.exists()) {
          const data = snap.data();
          console.log("📄 Documento de usuario encontrado:", data);

          const rol = data.role;
          if (!rol) {
            console.warn("⚠️ El campo 'role' no existe en el documento.");
            setRole(null);
          } else {
            console.log("✅ Rol extraído desde Firestore:", rol);
            setRole(rol);
          }
        } else {
          console.error("❌ No existe el documento de usuario en Firestore.");
          setRole(null);
        }
      } catch (error) {
        console.error("🔥 Error al obtener el documento del usuario:", error);
        setRole(null);
      }
    };

    fetchRole();
  }, [user]);

  return role;
}
