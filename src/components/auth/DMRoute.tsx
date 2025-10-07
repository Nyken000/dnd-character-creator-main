import { Navigate } from "react-router-dom";
import { useAuthUser } from "../../hooks/useAuthUser";
import { useUserRole } from "../../hooks/useUserRole";

export default function DMRoute({ children }: { children: React.ReactNode }) {
  const user = useAuthUser();

  // ⚠️ Esperar a que user esté definido antes de ejecutar el hook
  const role = useUserRole();

  if (user === undefined) return null; // 🔄 esperando usuario
  if (!user) return <Navigate to="/login" />;

  // role aún no cargado
  if (role === null) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background text-white font-medieval text-xl">
        🔍 Verificando permisos...
      </div>
    );
  }

  if (role !== "dm") return <Navigate to="/dashboard" />;

  return <>{children}</>;
}
