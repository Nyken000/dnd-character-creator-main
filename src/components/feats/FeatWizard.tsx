import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { saveFeat, getFeatById, updateFeat } from "../../firebase/feat";

export default function FeatWizard({ isEditMode = false }: { isEditMode?: boolean }) {
  const navigate = useNavigate();
  const { id } = useParams();

  const [featId, setFeatId] = useState<string | null>(null);

  // Campos
  const [name, setName] = useState("");
  const [hiddenName, setHiddenName] = useState(""); // nombre interno/oculto para filtros/búsquedas
  const [prerequisite, setPrerequisite] = useState(""); // prerrequisito de la dote
  const [descripciones, setDescripciones] = useState([{ nivel: 1, texto: "" }]);

  // Cargar dote si estamos en modo edición
  useEffect(() => {
    if (!isEditMode || !id) return;

    (async () => {
      const data = await getFeatById(id);
      if (data) {
        setName(data.name || "");
        setHiddenName((data.hiddenName as string) ?? "");
        setPrerequisite((data.prerequisite as string) ?? "");
        setDescripciones(data.descripciones || []);
        setFeatId(id);
      } else {
        alert("No se encontró el dote.");
        navigate("/dm/feats");
      }
    })();
  }, [isEditMode, id, navigate]);

  const handleAddDescripcion = () => {
    setDescripciones([...descripciones, { nivel: 1, texto: "" }]);
  };

  const handleRemoveDescripcion = (index: number) => {
    const nuevas = [...descripciones];
    nuevas.splice(index, 1);
    setDescripciones(nuevas);
  };

  const handleChange = (
    index: number,
    field: "nivel" | "texto",
    value: string
  ) => {
    const nuevas = [...descripciones];
    if (field === "nivel") {
      nuevas[index].nivel = parseInt(value);
    } else {
      nuevas[index].texto = value;
    }
    setDescripciones(nuevas);
  };

  const handleSave = async () => {
    if (!name.trim()) return alert("El nombre es obligatorio.");

    const featData = {
      name: name.trim(),
      hiddenName: hiddenName.trim(),       // puede ir vacío si no lo quieren usar
      prerequisite: prerequisite.trim(),   // puede ir vacío
      descripciones,
    };

    if (isEditMode && featId) {
      await updateFeat(featId, featData);
      alert("Dote actualizado correctamente.");
    } else {
      await saveFeat(featData);
      alert("Dote creado correctamente.");
    }

    navigate("/dm/feats");
  };

  return (
    <div className="min-h-screen bg-parchment font-medieval text-oak p-6 relative">
      {/* Botón de cancelar flotante */}
      <button
        onClick={() => navigate("/dm/feats")}
        className="fixed top-4 left-4 bg-oak text-parchment text-sm px-4 py-2 rounded-lg shadow border border-gold hover:bg-oak/90"
      >
        🔙 Cancelar y Volver
      </button>

      <div className="max-w-xl mx-auto bg-white border border-gold rounded-xl p-6 shadow space-y-4">
        <h1 className="text-2xl font-bold text-red">
          {isEditMode ? "✏️ Editar Dote" : "✨ Nuevo Dote"}
        </h1>

        {/* Nombre visible (obligatorio) */}
        <div>
          <label className="block font-semibold mb-1">Nombre <span className="text-red-700">*</span></label>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full border border-oak rounded px-3 py-2"
            placeholder="Ej: Maestro de Armas"
          />
          <p className="text-xs text-oak/70 mt-1">Este es el nombre que se mostrará en la interfaz.</p>
        </div>

        {/* Nombre oculto / interno (opcional) */}
        <div>
          <label className="block font-semibold mb-1">Nombre oculto (para filtros)</label>
          <input
            value={hiddenName}
            onChange={(e) => setHiddenName(e.target.value)}
            className="w-full border border-oak rounded px-3 py-2"
            placeholder="Ej: maestro_armas, ma-arma (slug / alias)"
          />
          <p className="text-xs text-oak/70 mt-1">
            Úsalo como alias interno para búsquedas o filtros. No se muestra al usuario.
          </p>
        </div>

        {/* Prerrequisito (opcional) */}
        <div>
          <label className="block font-semibold mb-1">Prerrequisito</label>
          <input
            value={prerequisite}
            onChange={(e) => setPrerequisite(e.target.value)}
            className="w-full border border-oak rounded px-3 py-2"
            placeholder="Ej: Fuerza 13, Competencia con armaduras ligeras, etc."
          />
          <p className="text-xs text-oak/70 mt-1">
            Describe condiciones necesarias para seleccionar la dote (si aplica).
          </p>
        </div>

        {/* Descripciones por nivel */}
        <div className="space-y-3">
          <label className="block font-semibold">Descripciones</label>
          {descripciones.map((desc, i) => (
            <div key={i} className="flex gap-2 items-start">
              <input
                type="number"
                min={1}
                value={desc.nivel}
                onChange={(e) => handleChange(i, "nivel", e.target.value)}
                className="w-24 border border-oak rounded px-2 py-2"
                placeholder="Nvl"
              />
              <input
                value={desc.texto}
                onChange={(e) => handleChange(i, "texto", e.target.value)}
                className="flex-1 border border-oak rounded px-3 py-2"
                placeholder="Descripción"
              />
              <button
                className="text-red-700 font-bold text-xl"
                onClick={() => handleRemoveDescripcion(i)}
                aria-label="Eliminar descripción"
                title="Eliminar descripción"
              >
                ✖
              </button>
            </div>
          ))}
          <button
            onClick={handleAddDescripcion}
            className="text-sm text-parchment bg-indigo-900 hover:bg-indigo-800 border border-gold rounded px-3 py-1"
          >
            ➕ Agregar descripción
          </button>
        </div>

        <button
          className={`w-full py-2 rounded font-bold ${name.trim() ? "bg-gold text-burgundy hover:bg-gold/90" : "bg-oak/20 text-oak/60 cursor-not-allowed"}`}
          onClick={handleSave}
          disabled={!name.trim()}
          aria-disabled={!name.trim()}
        >
          {isEditMode ? "Actualizar Dote" : "Crear Dote"}
        </button>
      </div>
    </div>
  );
}
