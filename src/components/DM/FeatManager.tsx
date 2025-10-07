import { useEffect, useMemo, useState } from "react";
import { getAllFeats, deleteFeat } from "../../firebase/feat";
import { useNavigate } from "react-router-dom";

type FeatItem = {
  id: string;
  name: string;
  hiddenName?: string;
  prerequisite?: string;
  descripciones?: { nivel: number; texto: string }[];
};

type Filters = {
  q: string;                 // texto libre (busca en name, hiddenName, prerequisite y descripciones)
  prereqState: "all" | "yes" | "no"; // con prerrequisito, sin prerrequisito
};

export default function FeatManager() {
  const [feats, setFeats] = useState<FeatItem[]>([]);
  const [filters, setFilters] = useState<Filters>({ q: "", prereqState: "all" });
  const navigate = useNavigate();

  const compareFeats = (a: FeatItem, b: FeatItem) =>
    (a.name ?? "").localeCompare(b.name ?? "", "es", { sensitivity: "base" });

  const loadFeats = async () => {
    const data = await getAllFeats();
    setFeats(
      (data as any[])
        .map((d) => d as FeatItem)
        .slice()
        .sort(compareFeats)
    );
  };

  const handleDelete = async (id: string) => {
    if (!confirm("¿Eliminar este dote?")) return;
    await deleteFeat(id);
    await loadFeats();
  };

  useEffect(() => {
    loadFeats();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Resultado filtrado y ordenado
  const filtered = useMemo(() => {
    const q = filters.q.trim().toLowerCase();
    return feats
      .filter((f) => {
        if (filters.prereqState === "yes" && !f.prerequisite?.trim()) return false;
        if (filters.prereqState === "no" && !!f.prerequisite?.trim()) return false;

        if (!q) return true;

        const haystack = [
          f.name ?? "",
          f.hiddenName ?? "",
          f.prerequisite ?? "",
          ...(f.descripciones?.map((d) => `${d.nivel} ${d.texto}`) ?? []),
        ]
          .join(" ")
          .toLowerCase();

        return haystack.includes(q);
      })
      .sort(compareFeats);
  }, [feats, filters]);

  const clearFilters = () => setFilters({ q: "", prereqState: "all" });

  return (
    <div className="min-h-screen bg-parchment font-medieval text-oak p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl text-red font-bold">✨ Dotes Personalizados</h1>
        <button
          onClick={() => navigate("/dm-panel")}
          className="text-sm bg-gold hover:bg-gold/90 text-parchment px-4 py-2 rounded-lg border border-oak"
        >
          🔙 Volver al Panel DM
        </button>
      </div>

      {/* Acciones principales + Filtros */}
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-6">
        <button
          onClick={() => navigate("/crear-dote")}
          className="bg-indigo-900 hover:bg-indigo-800 text-parchment px-4 py-2 rounded shadow border border-oak text-sm"
        >
          ➕ Crear Dote
        </button>

        <div className="w-full md:w-auto grid grid-cols-1 sm:grid-cols-2 gap-3">
          {/* Buscar */}
          <div className="flex flex-col">
            <label htmlFor="q" className="text-xs font-semibold">
              Buscar
            </label>
            <input
              id="q"
              type="text"
              value={filters.q}
              onChange={(e) => setFilters((f) => ({ ...f, q: e.target.value }))}
              className="px-3 py-2 rounded border border-oak bg-white text-parchmentText"
              placeholder="Nombre, prerrequisito, descripción…"
            />
          </div>

          {/* Estado de prerrequisito */}
          <div className="flex flex-col">
            <label htmlFor="prereq" className="text-xs font-semibold">
              Prerrequisito
            </label>
            <select
              id="prereq"
              value={filters.prereqState}
              onChange={(e) =>
                setFilters((f) => ({ ...f, prereqState: e.target.value as Filters["prereqState"] }))
              }
              className="px-3 py-2 rounded border border-oak bg-parchment text-parchmentText"
            >
              <option value="all">Todos</option>
              <option value="yes">Solo con prerrequisito</option>
              <option value="no">Solo sin prerrequisito</option>
            </select>
          </div>
        </div>
      </div>

      {/* Auxiliares */}
      <div className="flex flex-wrap gap-2 mb-6">
        <button
          onClick={clearFilters}
          className="text-sm bg-white hover:bg-parchment px-3 py-1 rounded border border-oak"
        >
          🧹 Limpiar filtros
        </button>
      </div>

      {/* Grid de resultados */}
      {filtered.length === 0 ? (
        <p className="italic text-oak">No hay dotes que coincidan con los filtros.</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filtered.map((feat) => (
            <div key={feat.id} className="bg-white border border-gold p-4 rounded-xl shadow space-y-2">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <h2 className="text-xl font-bold break-words">{feat.name}</h2>
                  {feat.hiddenName && (
                    <p className="text-xs text-oak/70">
                    </p>
                  )}
                  {feat.prerequisite && (
                    <p className="text-sm">
                      <strong>Prerrequisito:</strong> {feat.prerequisite}
                    </p>
                  )}
                </div>
                <div className="flex gap-2 shrink-0">
                  <button
                    onClick={() => navigate(`/dm/feats/${feat.id}/editar`)}
                    className="text-sm bg-indigo-900 hover:bg-indigo-800 text-parchment px-3 py-1 rounded"
                  >
                    ✏️ Editar
                  </button>
                  <button
                    onClick={() => handleDelete(feat.id)}
                    className="text-sm bg-red-700 hover:bg-red-600 text-parchment px-3 py-1 rounded"
                  >
                    🗑️ Eliminar
                  </button>
                </div>
              </div>

              {feat.descripciones?.length ? (
                <div className="space-y-1">
                  {feat.descripciones.map((d, i) => (
                    <p key={i} className="text-sm">
                      <strong>Nvl {d.nivel}:</strong> {d.texto}
                    </p>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-oak/70 italic">Sin descripciones</p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
