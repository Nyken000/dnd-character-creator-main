import { useEffect, useMemo, useState } from "react";
import { useAuthUser } from "../hooks/useAuthUser";
import { useNavigate } from "react-router-dom";
import { auth } from "../firebase";
import { signOut } from "firebase/auth";
import { useUserRole } from "../hooks/useUserRole";
import {
  subscribeMyCharacters,
  type CharacterDocument,
} from "../firebase/character";
import { getAllRaces } from "../firebase/race";
import { getAllCustomClasses } from "../firebase/class";

type UiCharacter = CharacterDocument & { id: string };

// Tipos mínimos para mapear nombres
type RaceDoc = { id: string; name?: string; nombre?: string };
type Archetype = { id?: string; name?: string; nombre?: string };
type ClassDoc = {
  id: string;
  name?: string;
  nombre?: string;
  archetypes?: Archetype[];
};

function docName(d: { name?: string; nombre?: string } | undefined) {
  return (d?.nombre || d?.name || "").toString();
}

export default function Dashboard() {
  const user = useAuthUser();
  const [characters, setCharacters] = useState<UiCharacter[]>([]);
  const [loading, setLoading] = useState(true);

  // Catálogos para resolver IDs -> nombres
  const [races, setRaces] = useState<RaceDoc[]>([]);
  const [classes, setClasses] = useState<ClassDoc[]>([]);

  const raceMap = useMemo(() => {
    const m: Record<string, string> = {};
    for (const r of races) m[r.id] = docName(r) || r.id;
    return m;
  }, [races]);

  const classMap = useMemo(() => {
    const m: Record<string, string> = {};
    for (const c of classes) m[c.id] = docName(c) || c.id;
    return m;
  }, [classes]);

  const classById = useMemo(() => {
    const m: Record<string, ClassDoc> = {};
    for (const c of classes) m[c.id] = c;
    return m;
  }, [classes]);

  const navigate = useNavigate();
  const role = useUserRole();

  // Cargar mis personajes (tiempo real)
  useEffect(() => {
    if (!user) return;
    setLoading(true);
    const off = subscribeMyCharacters((user as any).uid, (list) => {
      const flat: UiCharacter[] = list.map(({ id, data }) => ({ id, ...data }));
      setCharacters(flat);
      setLoading(false);
    });
    return () => off();
  }, [user]);

  // Cargar catálogos (races, classes) para resolver nombres
  useEffect(() => {
    (async () => {
      try {
        const [rs, cs] = await Promise.all([getAllRaces(), getAllCustomClasses()]);
        setRaces(rs as any);
        setClasses(cs as any);
      } catch (err) {
        console.error("Error cargando catálogos:", err);
      }
    })();
  }, []);

  if (!user) return null;

  return (
    <div className="min-h-screen bg-parchment bg-cover bg-center py-12 px-6">
      {/* Cabecera */}
      <div className="max-w-3xl mx-auto bg-parchment border-4 border-gold rounded-2xl p-6 flex items-center justify-between mb-8 shadow-xl">
        <h1 className="font-medieval text-2xl text-gold drop-shadow">
          🛡️ ¡Bienvenido, {user.displayName || user.email}! 🛡️
        </h1>
        <button
          onClick={() => signOut(auth)}
          className="font-medieval text-sm text-red hover:underline"
        >
          ⚔️ Cerrar sesión ⚔️
        </button>
      </div>

      {/* Botón Modo DM (solo para DMs) */}
      {role === "dm" && (
        <div className="max-w-3xl mx-auto mb-4">
          <button
            onClick={() => navigate("/dm-panel")}
            className="w-full font-medieval text-lg text-parchment bg-indigo-900 hover:bg-indigo-800 border-2 border-gold rounded-lg py-3 shadow-lg transition"
          >
            🧙 Modo DM
          </button>
        </div>
      )}

      {/* Botón crear personaje */}
      <div className="max-w-3xl mx-auto mb-8">
        <button
          onClick={() => navigate("/crear-personaje")}
          className="w-full font-medieval text-lg text-parchment bg-gold hover:bg-gold/90 border-2 border-red rounded-lg py-3 shadow-lg transition"
        >
          ✒️ Forjar nuevo personaje
        </button>
      </div>

      {/* Lista de personajes */}
      <div className="max-w-3xl mx-auto bg-parchment border-2 border-gold rounded-xl p-6 shadow-lg">
        <h2 className="font-medieval text-xl text-oak mb-4 drop-shadow-sm">
          📜 Mis Aventuras (Personajes) 📜
        </h2>

        {loading ? (
          <p className="font-medieval text-oak/70">🔄 Cargando tus glorias…</p>
        ) : characters.length === 0 ? (
          <p className="font-medieval text-oak/70">
            📖 Aún no has forjado ningún héroe...
          </p>
        ) : (
          <div className="grid gap-4">
            {characters.map((char) => {
              const raceName = raceMap[char.raceId] || char.raceId;
              const className = classMap[char.classId] || char.classId;

              // Resolver nombre de subclase SOLO dentro de la clase (archetypes)
              let subclassName = "";
              if (char.subclassId) {
                const cls = classById[char.classId];
                const list = (cls?.archetypes || []) as Archetype[];
                const found =
                  list.find((a) => a.id === char.subclassId) ||
                  list.find((a) => docName(a) === char.subclassId);
                subclassName = docName(found) || char.subclassId;
              }

              return (
                <div
                  key={char.id}
                  className="flex flex-col sm:flex-row sm:justify-between items-start sm:items-center bg-parchment border-2 border-oak rounded-lg p-4 hover:bg-oak/5 transition-shadow"
                >
                  <div className="space-y-1">
                    <p className="font-medieval text-lg text-oak">
                      {char.name || "Sin nombre"} — Nivel {char.level}
                    </p>
                    <p className="font-medieval text-sm">
                      Raza: <span className="text-red">{raceName}</span>
                    </p>
                    <p className="font-medieval text-sm">
                      Clase: <span className="text-indigo-500">{className}</span>
                      {subclassName ? (
                        <span className="ml-2 text-oak/80">· Subclase: {subclassName}</span>
                      ) : null}
                    </p>
                  </div>
                  <div className="mt-4 sm:mt-0 flex gap-2">
                    <button
                      onClick={() => navigate(`/ver-personaje/${char.id}`)}
                      className="font-medieval text-sm bg-red text-parchment px-3 py-1 rounded hover:bg-red/90 transition"
                    >
                      📖 Ver
                    </button>
                    <button
                      onClick={() => navigate(`/editar-personaje/${char.id}`)}
                      className="font-medieval text-sm bg-green-600 text-parchment px-3 py-1 rounded hover:bg-green-700 transition"
                    >
                      🖋️ Editar
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
