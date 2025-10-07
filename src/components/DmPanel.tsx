import { useNavigate } from "react-router-dom";

export default function DmPanel() {
  const navigate = useNavigate();

  return (
    <div className="relative min-h-screen bg-parchment bg-cover bg-center py-12 px-6 font-medieval text-oak">
      {/* Botón flotante */}
      <button
        onClick={() => navigate("/dashboard")}
        className="fixed top-4 right-4 bg-red text-parchment text-sm px-4 py-2 rounded-lg shadow-lg border border-oak hover:bg-red/80 transition z-50"
      >
        🚪 Salir del modo DM
      </button>

      {/* Contenido principal */}
      <div className="max-w-3xl mx-auto bg-parchment border-4 border-gold rounded-2xl p-6 shadow-xl space-y-6">
        <h1 className="text-3xl text-red font-bold mb-4">🧙 Panel del Dungeon Master</h1>
        <button
          onClick={() => navigate("/dm/clases")}
          className="w-full text-lg text-parchment bg-gold hover:bg-gold/90 border-2 border-oak rounded-lg py-3 shadow-lg transition"
        >
          📂 Clases Personalizadas ✅
        </button>

        <button
          onClick={() => navigate("/dm/feats")}
          className="w-full text-lg text-parchment bg-gold hover:bg-gold/90 border-2 border-oak rounded-lg py-3 shadow-lg transition"
        >
          📖 Dotes Personalizados ✅
        </button>

        <button
          onClick={() => navigate("/dm/razas")}
          className="w-full text-lg text-parchment bg-gold hover:bg-gold/90 border-2 border-oak rounded-lg py-3 shadow-lg transition"
        >
          📜 Razas Personalizadas ✅
        </button>

        <button
          onClick={() => navigate("/dm/trasfondos")}
          className="w-full text-lg text-parchment bg-gold hover:bg-gold/90 border-2 border-oak rounded-lg py-3 shadow-lg transition"
        >🧳 Trasfondo Personalizado</button>

        <button
          onClick={() => navigate("/dm/hechizos")}
          className="w-full text-lg text-parchment bg-gold hover:bg-gold/90 border-2 border-oak rounded-lg py-3 shadow-lg transition"
        >✨ Hechizos Personalizados</button> 

        <button
          onClick={() => navigate("/dm/armas")}
          className="w-full text-lg text-parchment bg-gold hover:bg-gold/90 border-2 border-oak rounded-lg py-3 shadow-lg transition"
        >⚔️ Armas Personalizadas</button>

        <button
          onClick={() => navigate("/dm/armadura")}
          className="w-full text-lg text-parchment bg-gold hover:bg-gold/90 border-2 border-oak rounded-lg py-3 shadow-lg transition"
        >🛡️ Armaduras Personalizadas</button>

        <button
          onClick={() => navigate("/dm/item")}
          className="w-full text-lg text-parchment bg-gold hover:bg-gold/90 border-2 border-oak rounded-lg py-3 shadow-lg transition"
        >🎒 Items Personalizados</button>   

        <button
          onClick={() => alert("Aquí agregarás más herramientas del DM")}
          className="w-full text-lg text-parchment bg-oak hover:bg-oak/90 border-2 border-gold rounded-lg py-3 shadow-lg transition"
        >
          ⚙️ Otras Herramientas (Próximamente)
        </button>
      </div>
    </div>
  );
}
