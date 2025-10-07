import { useEffect } from "react";
import { auth } from "../firebase";
import { GoogleAuthProvider, signInWithPopup } from "firebase/auth";
import { useAuthUser } from "../hooks/useAuthUser";
import { useNavigate } from "react-router-dom";

export default function Login() {
  const user = useAuthUser();
  const navigate = useNavigate();

  useEffect(() => {
    if (user) {
      navigate("/dashboard");
    }
  }, [user, navigate]);

  if (user) return null;

  async function handleGoogleLogin() {
    try {
      await signInWithPopup(auth, new GoogleAuthProvider());
    } catch (err) {
      alert("Error al iniciar sesión: " + (err as any).message);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-parchment bg-cover bg-center">
      <div className="bg-parchment/90 border-4 border-dndGold rounded-2xl p-10 shadow-2xl max-w-sm w-full">
        <h1 className="font-medieval text-4xl text-center text-dndGold mb-4 drop-shadow-md">
          ⚔️ Bienvenido Aventurero ⚔️
        </h1>
        <p className="font-medieval text-center text-dndRed mb-8">
          Forja ya tu destino<br/>
          Inicia sesión para comenzar tu historia
        </p>
        <button
          onClick={handleGoogleLogin}
          className="w-full font-medieval text-xl text-dndShadow bg-dndGold hover:bg-opacity-90 border-2 border-dndRed rounded-lg py-3 transition"
        >
          Iniciar sesión con ⚔️ Google ⚔️
        </button>
      </div>
    </div>
  );
}
