import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getAllWeapons, deleteWeapon } from "../../firebase/weapon";
import type { CustomWeapon } from "../../firebase/weapon";

type WeaponItem = CustomWeapon & { id: string };

type Filters = {
  q: string; // texto libre: nombre, tipo, daño, propiedades, rareza, descripción
};

export default function WeaponManager() {
  const [weapons, setWeapons] = useState<WeaponItem[]>([]);
  const [filters, setFilters] = useState<Filters>({ q: "" });
  const navigate = useNavigate();

  const compareByName = (a: WeaponItem, b: WeaponItem) =>
    (a.name ?? "").localeCompare(b.name ?? "", "es", { sensitivity: "base" });

  useEffect(() => {
    (async () => {
      const data = (await getAllWeapons()) as WeaponItem[];
      setWeapons(data.slice().sort(compareByName));
    })();
  }, []);

  const handleDelete = async (id: string) => {
    const confirmDelete = confirm("¿Estás seguro de que quieres eliminar esta arma?");
    if (!confirmDelete) return;
    await deleteWeapon(id);
    setWeapons((prev) => prev.filter((w) => w.id !== id).sort(compareByName));
  };

  const clearFilters = () => setFilters({ q: "" });

  // Resultado filtrado
  const filtered = useMemo(() => {
    const q = filters.q.trim().toLowerCase();
    if (!q) return weapons;

    return weapons
      .filter((w) => {
        const name = (w.name ?? "").toLowerCase();
        const tipo = (w.tipo ?? "").toLowerCase();
        const tipoDaño = (w.tipoDaño ?? "").toLowerCase();
        const rareza = (w.rareza ?? "").toLowerCase();
        const desc = (w.description ?? "").toLowerCase();
        const props = (w.propiedades ?? []).join(" ").toLowerCase();
        const danoTxt = (w.dano ?? [])
          .map((d) => `${d.cantidad ?? ""}${d.dado ?? ""} ${d.tipoDaño ?? ""}`)
          .join(" ")
          .toLowerCase();

        const haystack = [name, tipo, tipoDaño, rareza, desc, props, danoTxt].join(" ");
        return haystack.includes(q);
      })
      .slice()
      .sort(compareByName);
  }, [weapons, filters]);

  return (
    <div className="min-h-screen bg-parchment font-medieval text-oak p-6">
      {/* Encabezado */}
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-red">⚔️ Armas Personalizadas</h1>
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
          onClick={() => navigate("/crear-arma")}
          className="bg-indigo-900 hover:bg-indigo-800 text-parchment px-4 py-2 rounded shadow border border-oak text-sm"
        >
          ➕ Crear Arma
        </button>

        <div className="w-full md:w-auto grid grid-cols-1 sm:grid-cols-[1fr_auto] gap-3">
          <div className="flex flex-col">
            <label htmlFor="wp-q" className="text-xs font-semibold">
              Buscar
            </label>
            <input
              id="wp-q"
              type="text"
              value={filters.q}
              onChange={(e) => setFilters({ q: e.target.value })}
              className="px-3 py-2 rounded border border-oak bg-white"
              placeholder="Nombre, tipo, daño, propiedades, rareza o descripción…"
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

      {/* Conteo */}
      <p className="text-sm text-oak/70 mb-3">
        Mostrando <strong>{filtered.length}</strong> de {weapons.length}
      </p>

      {/* Resultados */}
      {filtered.length === 0 ? (
        <p className="italic text-gray-600">No hay armas que coincidan con la búsqueda.</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {filtered.map((weapon) => (
            <div
              key={weapon.id}
              className="bg-white border border-gold p-4 rounded-xl shadow space-y-2"
            >
              <h2 className="text-xl font-bold break-words">{weapon.name}</h2>
              <p className="text-sm italic">{weapon.tipo} · {weapon.tipoDaño}</p>
              <p className="text-sm">
                <strong>Daño:</strong>{" "}
                {weapon.dano.map((d) => `${d.cantidad}${d.dado}`).join(" + ")}
                {weapon.dano.length > 1
                  ? ` (${weapon.dano.map((d) => d.tipoDaño).join(", ")})`
                  : ""}
              </p>
              {Array.isArray(weapon.propiedades) && weapon.propiedades.length > 0 && (
                <p className="text-sm">Propiedades: {weapon.propiedades.join(" · ")}</p>
              )}
              {weapon.rareza && <p className="text-sm">Rareza: {weapon.rareza}</p>}

              <div className="flex gap-2 pt-2">
                <button
                  onClick={() => navigate(`/editar-arma/${weapon.id}`)}
                  className="text-sm bg-indigo-900 hover:bg-indigo-800 text-parchment px-3 py-1 rounded"
                >
                  ✏️ Editar
                </button>
                <button
                  onClick={() => handleDelete(weapon.id)}
                  className="text-sm bg-red-700 hover:bg-red-600 text-parchment px-3 py-1 rounded"
                >
                  🗑️ Eliminar
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
