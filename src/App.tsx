import { Routes, Route, Navigate } from "react-router-dom";
import { useAuthUser } from "./hooks/useAuthUser";
import Login from "./components/Login";
import Dashboard from "./components/Dashboard";
import ClassWizard from "./components/classCreator/ClassWizard";
import DMRoute from "./components/auth/DMRoute";
import DmPanel from "./components/DmPanel";
import ClassManager from "./components/DM/ClassManager";
import FeatWizard from "./components/feats/FeatWizard";
import FeatManager from "./components/DM/FeatManager";
import RaceWizard from "./components/races/RaceWizard";
import RaceManager from "./components/DM/RaceManager";
import BackgroundWizard from "./components/Background/BackgroundWizard";
import BackgroundManager from "./components/DM/BackgroundManager";
import CreateSpellForm from "./components/DM/CreateSpellForm";
import SpellManager from "./components/DM/SpellManager";
import WeaponManager from "./components/DM/WeaponManager";
import CreateWeaponForm from "./components/CreateWeaponForm";
import CreateArmorForm from "./components/CreateArmorForm";
import ArmorManager from "./components/DM/ArmorManager";
import ItemManager from "./components/DM/ItemManager";
import CreateItemForm from "./components/CreateItemForm";
import CharacterView from "./components/characterViewer/CharacterView";

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const user = useAuthUser();
  if (user === undefined) return null;
  return user ? <>{children}</> : <Navigate to="/login" />;
}

function RedirectByAuth() {
  const user = useAuthUser();

  if (user === undefined) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-zinc-950 text-white font-medieval text-xl">
        🔄 Cargando tu sesión...
      </div>
    );
  }

  return user ? <Navigate to="/dashboard" /> : <Navigate to="/login" />;
}

export default function App() {
  return (
    <Routes>
      {/* Redirección inicial según login */}
      <Route path="/" element={<RedirectByAuth />} />

      {/* Auth */}
      <Route path="/login" element={!useAuthUser() ? <Login /> : <Navigate to="/dashboard" />} />
      <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />

      {/* Creador/gestor de clases */}
      <Route path="/crear-clase" element={<DMRoute><ClassWizard /></DMRoute>} />
      <Route path="/dm-panel" element={<ProtectedRoute><DmPanel /></ProtectedRoute>} />
      <Route path="/dm/clases/:id/editar" element={<DMRoute><ClassWizard isEditMode /></DMRoute>} />
      <Route path="/dm/clases" element={<DMRoute><ClassManager /></DMRoute>} />

      {/* Dotes */}
      <Route path="/crear-dote" element={<DMRoute><FeatWizard /></DMRoute>} />
      <Route path="/dm/feats" element={<DMRoute><FeatManager /></DMRoute>} />
      <Route path="/dm/feats/:id/editar" element={<DMRoute><FeatWizard isEditMode /></DMRoute>} />

      {/* Razas */}
      <Route path="/crear-raza" element={<DMRoute><RaceWizard /></DMRoute>} />
      <Route path="/editar-raza/:id" element={<DMRoute><RaceWizard isEditMode /></DMRoute>} />
      <Route path="/dm/razas" element={<DMRoute><RaceManager /></DMRoute>} />

      {/* Trasfondos */}
      <Route path="/crear-trasfondo" element={<DMRoute><BackgroundWizard /></DMRoute>} />
      <Route path="/dm/trasfondos" element={<DMRoute><BackgroundManager /></DMRoute>} />
      <Route path="/editar-trasfondo/:id" element={<DMRoute><BackgroundWizard isEditMode /></DMRoute>} />

      {/* Hechizos */}
      <Route path="/crear-hechizo" element={<DMRoute><CreateSpellForm /></DMRoute>} />
      <Route path="/editar-hechizo/:id" element={<DMRoute><CreateSpellForm isEditMode /></DMRoute>} />
      <Route path="/dm/hechizos" element={<DMRoute><SpellManager /></DMRoute>} />

      {/* Armas */}
      <Route path="/crear-arma" element={<DMRoute><CreateWeaponForm /></DMRoute>} />
      <Route path="/editar-arma/:id" element={<DMRoute><CreateWeaponForm isEditMode /></DMRoute>} />
      <Route path="/dm/armas" element={<DMRoute><WeaponManager /></DMRoute>} />

      {/* Armaduras */}
      <Route path="/crear-armadura" element={<DMRoute><CreateArmorForm /></DMRoute>} />
      <Route path="/editar-armadura/:id" element={<DMRoute><CreateArmorForm isEditMode /></DMRoute>} />
      <Route path="/dm/armadura" element={<DMRoute><ArmorManager /></DMRoute>} />

      {/* Objetos */}
      <Route path="/crear-item" element={<DMRoute><CreateItemForm /></DMRoute>} />
      <Route path="/editar-item/:id" element={<DMRoute><CreateItemForm isEditMode /></DMRoute>} />
      <Route path="/dm/item" element={<DMRoute><ItemManager /></DMRoute>} />

      {/* Vista de personaje */}
      <Route path="/ver-personaje/:id" element={<ProtectedRoute><CharacterView /></ProtectedRoute>} />

      {/* Not found */}
      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  );
}
