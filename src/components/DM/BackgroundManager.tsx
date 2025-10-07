import { useEffect, useMemo, useState } from "react";
import { getAllBackgrounds, deleteBackground } from "../../firebase/background";
import { useNavigate } from "react-router-dom";
import type { CustomBackground } from "../../firebase/background";

type BackgroundItem = CustomBackground & { id: string };

type Filters = {
  q: string; // texto libre: nombre, características, descripciones, equipo, oro
};

export default function BackgroundManager() {
  const [backgrounds, setBackgrounds] = useState<BackgroundItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState<Filters>({ q: "" });
  const navigate = useNavigate();

  const compareByName = (a: BackgroundItem, b: BackgroundItem) =>
    (a.name ?? "").localeCompare(b.name ?? "", "es", { sensitivity: "base" });

  useEffect(() => {
    (async () => {
      const all = (await getAllBackgrounds()) as BackgroundItem[];
      setBackgrounds(all.slice().sort(compareByName));
      setLoading(false);
    })();
  }, []);

  const handleDelete = async (id: string) => {
    const ok = window.confirm("¿Estás seguro de que quieres eliminar este trasfondo?");
    if (!ok) return;

    await deleteBackground(id);
    setBackgrounds((prev) => prev.filter((b) => b.id !== id).sort(compareByName));
  };

  const clearFilters = () => setFilters({ q: "" });

  // Filtrado por buscador
  const filtered = useMemo(() => {
    const q = filters.q.trim().toLowerCase();
    if (!q) return backgrounds;

    return backgrounds
      .filter((bg) => {
        const name = (bg.name ?? "").toLowerCase();
        const gold = String(bg.gold ?? "").toLowerCase();

        const featureText = (bg.features ?? [])
          .flatMap((f) => [
            f?.name ?? "",
            ...(f?.descriptions ?? []).map((d) => `${d?.level ?? ""} ${d?.text ?? ""}`),
          ])
          .join(" ")
          .toLowerCase();

        const equipmentText = (bg.equipmentOptions ?? [])
          .flatMap((block: any) => [
            String(block?.cantidadAEligir ?? ""),
            ...(block?.opciones ?? []).flatMap((it: any) => [it?.name ?? "", it?.munitionType ?? ""]),
          ])
          .join(" ")
          .toLowerCase();

        const haystack = [name, gold, featureText, equipmentText].join(" ");
        return haystack.includes(q);
      })
      .slice()
      .sort(compareByName);
  }, [backgrounds, filters]);

  return (
    <div className="p-6 font-medieval text-oak relative min-h-screen bg-parchment">
      {/* Botón fijo en la esquina superior derecha */}
      <button
        onClick={() => navigate("/dm-panel")}
        className="fixed top-4 right-4 bg-oak text-parchment px-4 py-2 rounded-lg shadow border border-gold hover:bg-oak/90 text-sm"
      >
        🔙 Volver al Panel del DM
      </button>

      <h2 className="text-3xl font-bold text-red mb-4">📚 Gestor de Trasfondos</h2>

      {/* Acciones + Filtros */}
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-6">
        <button
          onClick={() => navigate("/crear-trasfondo")}
          className="bg-gold text-parchment px-4 py-2 rounded border border-oak shadow hover:bg-gold/90"
        >
          ➕ Nuevo Trasfondo
        </button>

        <div className="w-full md:w-auto grid grid-cols-1 sm:grid-cols-[1fr_auto] gap-3">
          <div className="flex flex-col">
            <label htmlFor="bg-q" className="text-xs font-semibold">
              Buscar
            </label>
            <input
              id="bg-q"
              type="text"
              value={filters.q}
              onChange={(e) => setFilters({ q: e.target.value })}
              className="px-3 py-2 rounded border border-oak bg-white"
              placeholder="Nombre, característica, descripción, equipo u oro…"
            />
          </div>

          <div className="flex items-end">
            <button
              onClick={clearFilters}
              className="text-sm bg-white hover:bg-parchment px-3 py-2 rounded border border-oak"
            >
              🧹 Limpiar
            </button>
          </div>
        </div>
      </div>

      {loading ? (
        <p>Cargando trasfondos...</p>
      ) : filtered.length === 0 ? (
        <p>No hay trasfondos que coincidan con la búsqueda.</p>
      ) : (
        <>
          <p className="text-sm text-oak/70 mb-3">
            Mostrando <strong>{filtered.length}</strong> de {backgrounds.length}
          </p>
          <div className="grid gap-4">
            {filtered.map((bg) => (
              <div key={bg.id} className="border border-oak bg-parchment p-4 rounded shadow">
                <div className="flex justify-between items-center">
                  <div>
                    <h3 className="text-xl font-semibold break-words">{bg.name}</h3>
                    <p className="text-sm text-gray-700">💰 Oro inicial: {bg.gold}</p>
                    <p className="text-sm text-gray-600">
                      🧬 Características: {bg.features?.length ?? 0} · 🎒 Equipamiento: {bg.equipmentOptions?.length ?? 0}
                    </p>
                  </div>

                  <div className="flex gap-2">
                    <button
                      onClick={() => navigate(`/editar-trasfondo/${bg.id}`)}
                      className="bg-indigo-900 text-parchment px-3 py-1 rounded hover:bg-indigo-800 text-sm"
                    >
                      ✏️ Editar
                    </button>
                    <button
                      onClick={() => handleDelete(bg.id)}
                      className="bg-red-700 text-parchment px-3 py-1 rounded hover:bg-red-600 text-sm"
                    >
                      🗑️ Eliminar
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
