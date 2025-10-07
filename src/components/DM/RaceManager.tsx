import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getAllRaces, deleteRace } from "../../firebase/race";
import type { CustomRace } from "../../firebase/race";

type RaceItem = CustomRace & { id: string };

type Filters = {
  q: string; // texto libre: nombre, rasgos, velocidades
  movement: "all" | "terrestre" | "volar" | "nadar" | "trepar" | "excavado";
  traits: "all" | "yes" | "no";
};

export default function RaceManager() {
  const navigate = useNavigate();
  const [races, setRaces] = useState<RaceItem[]>([]);
  const [loading, setLoading] = useState(true);

  // Filtros
  const [filters, setFilters] = useState<Filters>({
    q: "",
    movement: "all",
    traits: "all",
  });

  useEffect(() => {
    (async () => {
      const data = await getAllRaces();
      // Orden inicial por nombre para consistencia
      const sorted = (data as RaceItem[]).slice().sort((a, b) =>
        (a.name ?? "").localeCompare(b.name ?? "", "es", { sensitivity: "base" })
      );
      setRaces(sorted);
      setLoading(false);
    })();
  }, []);

  const handleEdit = (id: string) => navigate(`/editar-raza/${id}`);

  const handleDelete = async (id: string) => {
    const confirmDelete = confirm("¿Estás seguro de que quieres eliminar esta raza?");
    if (!confirmDelete) return;
    await deleteRace(id);
    setRaces((prev) =>
      prev.filter((r) => r.id !== id).sort((a, b) =>
        (a.name ?? "").localeCompare(b.name ?? "", "es", { sensitivity: "base" })
      )
    );
  };

  const clearFilters = () =>
    setFilters({
      q: "",
      movement: "all",
      traits: "all",
    });

  // Helpers de filtro
  const hasMovement = (race: RaceItem, key: "normal" | "volar" | "nadar" | "trepar" | "excavado") =>
    ((race as any)?.speed?.[key] ?? 0) > 0;

  const filtered = useMemo(() => {
    const q = filters.q.trim().toLowerCase();

    return races
      .filter((r) => {
        // Filtro por movimiento
        if (filters.movement !== "all") {
          if (filters.movement === "terrestre" && !hasMovement(r, "normal")) return false;
          if (filters.movement === "volar" && !hasMovement(r, "volar")) return false;
          if (filters.movement === "nadar" && !hasMovement(r, "nadar")) return false;
          if (filters.movement === "trepar" && !hasMovement(r, "trepar")) return false;
          if (filters.movement === "excavado" && !hasMovement(r, "excavado")) return false;
        }

        // Filtro por rasgos
        const traitCount = Array.isArray((r as any)?.traits) ? (r as any).traits.length : 0;
        if (filters.traits === "yes" && traitCount === 0) return false;
        if (filters.traits === "no" && traitCount > 0) return false;

        // Búsqueda textual
        if (!q) return true;
        const traitNames =
          ((r as any)?.traits ?? [])
            .map((t: any) => [t?.nombre ?? "", ...(t?.descripciones ?? []).map((d: any) => d?.texto ?? "")])
            .flat()
            .join(" ") || "";

        const speeds = (r as any)?.speed
          ? `normal ${(r as any).speed.normal ?? ""} volar ${(r as any).speed.volar ?? ""} nadar ${
              (r as any).speed.nadar ?? ""
            } trepar ${(r as any).speed.trepar ?? ""} excavado ${(r as any).speed.excavado ?? ""}`
          : "";

        const haystack = [r.name ?? "", traitNames, speeds].join(" ").toLowerCase();
        return haystack.includes(q);
      })
      .sort((a, b) =>
        (a.name ?? "").localeCompare(b.name ?? "", "es", { sensitivity: "base" })
      );
  }, [races, filters]);

  return (
    <div className="min-h-screen bg-parchment font-medieval text-oak p-6">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-red">📜 Razas Personalizadas</h1>
        <button
          onClick={() => navigate("/dm-panel")}
          className="text-sm bg-gold hover:bg-gold/90 text-parchment px-4 py-2 rounded-lg border border-oak"
        >
          🔙 Volver al Panel DM
        </button>
      </div>

      {/* Acciones + Filtros */}
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-6">
        <button
          onClick={() => navigate("/crear-raza")}
          className="bg-indigo-900 hover:bg-indigo-800 text-parchment px-4 py-2 rounded shadow border border-oak text-sm"
        >
          ➕ Crear Raza
        </button>

        <div className="w-full md:w-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {/* Buscar */}
          <div className="flex flex-col">
            <label htmlFor="race-q" className="text-xs font-semibold">
              Buscar
            </label>
            <input
              id="race-q"
              type="text"
              value={filters.q}
              onChange={(e) => setFilters((f) => ({ ...f, q: e.target.value }))}
              className="px-3 py-2 rounded border border-oak bg-white"
              placeholder="Nombre, rasgos o velocidades…"
            />
          </div>

          {/* Movimiento */}
          <div className="flex flex-col">
            <label htmlFor="race-move" className="text-xs font-semibold">
              Movimiento
            </label>
            <select
              id="race-move"
              value={filters.movement}
              onChange={(e) =>
                setFilters((f) => ({ ...f, movement: e.target.value as Filters["movement"] }))
              }
              className="px-3 py-2 rounded border border-oak bg-parchment"
            >
              <option value="all">Todos</option>
              <option value="terrestre">Terrestre</option>
              <option value="volar">Volar</option>
              <option value="nadar">Nadar</option>
              <option value="trepar">Trepar</option>
              <option value="excavado">Excavar</option>
            </select>
          </div>

          {/* Rasgos */}
          <div className="flex flex-col">
            <label htmlFor="race-traits" className="text-xs font-semibold">
              Rasgos
            </label>
            <select
              id="race-traits"
              value={filters.traits}
              onChange={(e) => setFilters((f) => ({ ...f, traits: e.target.value as Filters["traits"] }))}
              className="px-3 py-2 rounded border border-oak bg-parchment"
            >
              <option value="all">Todos</option>
              <option value="yes">Con rasgos</option>
              <option value="no">Sin rasgos</option>
            </select>
          </div>

          {/* Auxiliares */}
          <div className="flex items-end gap-2">
            <button
              onClick={clearFilters}
              className="text-sm bg-white hover:bg-parchment px-3 py-2 rounded border border-oak"
            >
              🧹 Limpiar filtros
            </button>
          </div>
        </div>
      </div>

      {/* Resultados */}
      {loading ? (
        <p className="italic text-oak">Cargando razas...</p>
      ) : filtered.length === 0 ? (
        <p className="italic text-gray-600">No se encontraron razas que coincidan con los filtros.</p>
      ) : (
        <>
          <p className="text-sm text-oak/70 mb-3">
            Mostrando <strong>{filtered.length}</strong> de {races.length}
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {filtered.map((race) => (
              <div
                key={race.id}
                className="bg-white border border-gold p-4 rounded-xl shadow space-y-2"
              >
                <h2 className="text-xl font-bold">{race.name}</h2>
                {/* Datos opcionales de apoyo */}
                {(race as any)?.speed && (
                  <p className="text-sm">
                    Velocidades:{" "}
                    {[
                      ((race as any).speed.normal ?? 0) > 0 ? `Terrestre ${(race as any).speed.normal}` : null,
                      ((race as any).speed.volar ?? 0) > 0 ? `Volar ${(race as any).speed.volar}` : null,
                      ((race as any).speed.nadar ?? 0) > 0 ? `Nadar ${(race as any).speed.nadar}` : null,
                      ((race as any).speed.trepar ?? 0) > 0 ? `Trepar ${(race as any).speed.trepar}` : null,
                      ((race as any).speed.excavado ?? 0) > 0 ? `Excavar ${(race as any).speed.excavado}` : null,
                    ]
                      .filter(Boolean)
                      .join(" · ")}
                  </p>
                )}
                {Array.isArray((race as any)?.traits) && (race as any).traits.length > 0 && (
                  <p className="text-sm italic">
                    Rasgos: {(race as any).traits.length}
                  </p>
                )}

                <div className="flex gap-2 pt-2">
                  <button
                    className="text-sm bg-indigo-900 hover:bg-indigo-800 text-parchment px-3 py-1 rounded"
                    onClick={() => handleEdit(race.id)}
                  >
                    ✏️ Editar
                  </button>
                  <button
                    className="text-sm bg-red-700 hover:bg-red-600 text-parchment px-3 py-1 rounded"
                    onClick={() => handleDelete(race.id)}
                  >
                    🗑️ Eliminar
                  </button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
