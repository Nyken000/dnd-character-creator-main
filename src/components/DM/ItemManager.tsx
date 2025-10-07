import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  getAllItems,
  deleteItem,
  type CustomItem,
} from "../../firebase/item";

type Item = CustomItem & { id: string };

type Filters = {
  q: string;                        // búsqueda libre: nombre, descripción, tipo, rareza, precio, peso, unidad
  type: "all" | string;             // tipo de objeto
  rarity: "all" | string;           // rareza
  magic: "all" | "yes" | "no";      // mágico o no
};

export default function ItemManager() {
  const [items, setItems] = useState<Item[]>([]);
  const [filters, setFilters] = useState<Filters>({
    q: "",
    type: "all",
    rarity: "all",
    magic: "all",
  });
  const navigate = useNavigate();

  const compareByName = (a: Item, b: Item) =>
    (a.name ?? "").localeCompare(b.name ?? "", "es", { sensitivity: "base" });

  useEffect(() => {
    (async () => {
      const data = (await getAllItems()) as Item[];
      setItems(data.slice().sort(compareByName));
    })();
  }, []);

  const handleDelete = async (id: string) => {
    const confirmDelete = confirm("¿Estás seguro de que quieres eliminar este objeto?");
    if (!confirmDelete) return;
    await deleteItem(id);
    setItems((prev) => prev.filter((item) => item.id !== id).sort(compareByName));
  };

  const clearFilters = () =>
    setFilters({
      q: "",
      type: "all",
      rarity: "all",
      magic: "all",
    });

  // Opciones derivadas desde los datos
  const typeOptions = useMemo(() => {
    const set = new Set<string>();
    for (const it of items) if (it.type) set.add(it.type);
    return Array.from(set).sort((a, b) => a.localeCompare(b, "es", { sensitivity: "base" }));
  }, [items]);

  const rarityOptions = useMemo(() => {
    const set = new Set<string>();
    for (const it of items) if (it.rarity) set.add(it.rarity);
    return Array.from(set).sort((a, b) => a.localeCompare(b, "es", { sensitivity: "base" }));
  }, [items]);

  // Resultado filtrado
  const filtered = useMemo(() => {
    const q = filters.q.trim().toLowerCase();
    const ty = filters.type !== "all" ? filters.type.toLowerCase() : null;
    const ry = filters.rarity !== "all" ? filters.rarity.toLowerCase() : null;
    const mg = filters.magic !== "all" ? filters.magic : null;

    return items
      .filter((it) => {
        if (ty && (it.type ?? "").toLowerCase() !== ty) return false;
        if (ry && (it.rarity ?? "").toLowerCase() !== ry) return false;
        if (mg === "yes" && !it.isMagic) return false;
        if (mg === "no" && it.isMagic) return false;

        if (!q) return true;

        const haystack = [
          it.name ?? "",
          it.description ?? "",
          it.type ?? "",
          it.rarity ?? "",
          String(it.price ?? ""),
          it.priceUnit ?? "",
          String(it.weight ?? ""),
          it.weightUnit ?? "",
        ]
          .join(" ")
          .toLowerCase();

        return haystack.includes(q);
      })
      .slice()
      .sort(compareByName);
  }, [items, filters]);

  return (
    <div className="min-h-screen bg-parchment font-medieval text-oak p-6">
      {/* Encabezado */}
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-red">🎒 Objetos Personalizados</h1>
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
          onClick={() => navigate("/crear-item")}
          className="bg-indigo-900 hover:bg-indigo-800 text-parchment px-4 py-2 rounded shadow border border-oak text-sm"
        >
          ➕ Crear Objeto
        </button>

        <div className="w-full md:w-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {/* Buscar */}
          <div className="flex flex-col">
            <label htmlFor="itm-q" className="text-xs font-semibold">Buscar</label>
            <input
              id="itm-q"
              type="text"
              value={filters.q}
              onChange={(e) => setFilters((f) => ({ ...f, q: e.target.value }))}
              className="px-3 py-2 rounded border border-oak bg-white"
              placeholder="Nombre, descripción, tipo, rareza, precio…"
            />
          </div>

          {/* Tipo */}
          <div className="flex flex-col">
            <label htmlFor="itm-type" className="text-xs font-semibold">Tipo</label>
            <select
              id="itm-type"
              value={filters.type}
              onChange={(e) => setFilters((f) => ({ ...f, type: e.target.value as Filters["type"] }))}
              className="px-3 py-2 rounded border border-oak bg-parchment"
            >
              <option value="all">Todos</option>
              {typeOptions.map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
          </div>

          {/* Rareza */}
          <div className="flex flex-col">
            <label htmlFor="itm-rarity" className="text-xs font-semibold">Rareza</label>
            <select
              id="itm-rarity"
              value={filters.rarity}
              onChange={(e) => setFilters((f) => ({ ...f, rarity: e.target.value as Filters["rarity"] }))}
              className="px-3 py-2 rounded border border-oak bg-parchment"
            >
              <option value="all">Todas</option>
              {rarityOptions.map((r) => (
                <option key={r} value={r}>{r}</option>
              ))}
            </select>
          </div>

          {/* Mágico */}
          <div className="flex flex-col">
            <label htmlFor="itm-magic" className="text-xs font-semibold">Mágico</label>
            <select
              id="itm-magic"
              value={filters.magic}
              onChange={(e) => setFilters((f) => ({ ...f, magic: e.target.value as Filters["magic"] }))}
              className="px-3 py-2 rounded border border-oak bg-parchment"
            >
              <option value="all">Todos</option>
              <option value="yes">Sí</option>
              <option value="no">No</option>
            </select>
          </div>
        </div>

        {/* Auxiliares */}
        <div className="flex gap-2">
          <button
            onClick={clearFilters}
            className="text-sm bg-white hover:bg-parchment px-3 py-2 rounded border border-oak"
          >
            🧹 Limpiar filtros
          </button>
        </div>
      </div>

      {/* Conteo */}
      <p className="text-sm text-oak/70 mb-3">
        Mostrando <strong>{filtered.length}</strong> de {items.length}
      </p>

      {/* Resultados */}
      {filtered.length === 0 ? (
        <p className="italic text-gray-600">No se encontraron objetos que coincidan con los filtros.</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {filtered.map((item) => (
            <div key={item.id} className="bg-white border border-gold p-4 rounded-xl shadow space-y-2">
              <h2 className="text-xl font-bold break-words">{item.name}</h2>
              <p className="text-sm italic">{item.type}</p>
              {item.description && <p className="text-sm">{item.description}</p>}
              <p className="text-sm"><strong>Precio:</strong> {item.price} {item.priceUnit}</p>
              <p className="text-sm"><strong>Peso:</strong> {item.weight} {item.weightUnit}</p>
              {item.rarity && <p className="text-sm"><strong>Rareza:</strong> {item.rarity}</p>}
              {item.isMagic && <p className="text-sm text-indigo-800">✨ Mágico</p>}
              {item.isCursed && <p className="text-sm text-red-700">☠️ Maldito</p>}
              {item.isFocus && <p className="text-sm text-emerald-700">🔮 Enfoque</p>}

              <div className="flex gap-2 pt-2">
                <button
                  onClick={() => navigate(`/editar-item/${item.id}`)}
                  className="text-sm bg-indigo-900 hover:bg-indigo-800 text-parchment px-3 py-1 rounded"
                >
                  ✏️ Editar
                </button>
                <button
                  onClick={() => handleDelete(item.id)}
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
