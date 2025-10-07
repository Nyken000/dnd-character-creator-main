import { useEffect, useMemo, useState } from "react";
import { getAllCustomClasses, deleteCustomClass } from "../../firebase/class";
import { useNavigate } from "react-router-dom";

type SourceType = "Official" | "Homebrew";
type ClassItem = {
  id: string;
  name: string;
  hitDice?: string;
  savingThrows?: string[];
  sourceType?: SourceType;
  homebrewAuthor?: string;
};

type Filters = {
  q: string;                     // texto libre: name, author, hitDice, savingThrows
  source: "all" | SourceType;    // fuente
  hitDice: "all" | string;       // d4, d6, d8...
  save: "all" | "STR" | "DEX" | "CON" | "INT" | "WIS" | "CHA";
};

const SOURCE_TYPES: SourceType[] = ["Official", "Homebrew"];
const sourceLabels: Record<SourceType, string> = {
  Official: "Oficial",
  Homebrew: "Homebrew",
};

export default function ClassManager() {
  const [clases, setClases] = useState<ClassItem[]>([]);
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});
  const [filters, setFilters] = useState<Filters>({
    q: "",
    source: "all",
    hitDice: "all",
    save: "all",
  });
  const navigate = useNavigate();

  const stIndex = (t?: SourceType) => (t === "Official" ? 0 : 1);
  const compareClasses = (a: ClassItem, b: ClassItem) =>
    stIndex(a.sourceType) - stIndex(b.sourceType) ||
    (a.name ?? "").localeCompare(b.name ?? "", "es", { sensitivity: "base" });

  useEffect(() => {
    getAllCustomClasses().then((data) => {
      setClases((data as ClassItem[]).slice().sort(compareClasses));
    });
  }, []);

  const handleDelete = async (id: string) => {
    const confirmDelete = confirm("¿Eliminar esta clase personalizada?");
    if (!confirmDelete) return;

    await deleteCustomClass(id);
    setClases((prev) => prev.filter((cls) => cls.id !== id).sort(compareClasses));
  };

  // Opciones derivadas (dados de golpe presentes)
  const hitDiceOptions = useMemo(() => {
    const set = new Set<string>();
    for (const c of clases) if (c.hitDice) set.add(c.hitDice);
    return Array.from(set).sort((a, b) => a.localeCompare(b, "es", { sensitivity: "base" }));
  }, [clases]);

  // Resultado filtrado
  const filtered = useMemo(() => {
    const q = filters.q.trim().toLowerCase();
    const src = filters.source !== "all" ? filters.source : null;
    const hd = filters.hitDice !== "all" ? filters.hitDice : null;
    const sv = filters.save !== "all" ? filters.save : null;

    return clases
      .filter((c) => {
        if (src && (c.sourceType ?? "Homebrew") !== src) return false;
        if (hd && c.hitDice !== hd) return false;
        if (sv && !(c.savingThrows ?? []).includes(sv)) return false;

        if (!q) return true;
        const haystack = [
          c.name ?? "",
          c.homebrewAuthor ?? "",
          c.hitDice ?? "",
          ...(c.savingThrows ?? []),
          c.sourceType ? sourceLabels[c.sourceType] : "Homebrew",
        ]
          .join(" ")
          .toLowerCase();
        return haystack.includes(q);
      })
      .sort(compareClasses);
  }, [clases, filters]);

  // Agrupar por fuente sobre el resultado filtrado
  const groupedBySource = useMemo(() => {
    const by: Record<SourceType, ClassItem[]> = { Official: [], Homebrew: [] };
    for (const c of filtered) {
      const key: SourceType = c.sourceType === "Official" ? "Official" : "Homebrew";
      by[key].push(c);
    }
    return SOURCE_TYPES
      .map((s) => ({
        source: s,
        items: by[s].slice().sort((a, b) =>
          (a.name ?? "").localeCompare(b.name ?? "", "es", { sensitivity: "base" })
        ),
      }))
      .filter((g) => g.items.length > 0);
  }, [filtered]);

  // Mantener estado de colapso por grupo visible
  useEffect(() => {
    if (groupedBySource.length === 0) return;
    setCollapsed((prev) => {
      const next = { ...prev };
      for (const g of groupedBySource) if (next[g.source] === undefined) next[g.source] = false;
      // Limpia fuentes que ya no existen tras filtrar
      for (const key of Object.keys(next)) {
        if (!groupedBySource.find((g) => g.source === (key as SourceType))) delete next[key];
      }
      return next;
    });
  }, [groupedBySource]);

  const toggleSection = (src: SourceType) =>
    setCollapsed((prev) => ({ ...prev, [src]: !prev[src] }));

  const setAll = (value: boolean) => {
    const next: Record<string, boolean> = {};
    for (const g of groupedBySource) next[g.source] = value;
    setCollapsed(next);
  };

  const clearFilters = () =>
    setFilters({
      q: "",
      source: "all",
      hitDice: "all",
      save: "all",
    });

  return (
    <div className="p-6 font-medieval bg-parchment text-oak min-h-screen">
      <div className="mb-6">
        <div className="flex justify-between items-center mb-2">
          <h1 className="text-3xl font-bold border-b-2 border-gold pb-2">📚 Clases Personalizadas</h1>
          <button
            onClick={() => navigate("/dm-panel")}
            className="text-sm bg-gold hover:bg-gold/90 text-parchment font-semibold px-4 py-2 rounded-lg border border-oak shadow"
          >
            🔙 Volver al Panel del DM
          </button>
        </div>

        {/* Acciones + Filtros */}
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
          <button
            onClick={() => navigate("/crear-clase")}
            className="bg-indigo-900 hover:bg-indigo-800 text-parchment px-4 py-2 rounded shadow border border-oak text-sm"
          >
            ➕ Crear Clase
          </button>

          <div className="w-full md:w-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {/* Buscar */}
            <div className="flex flex-col">
              <label htmlFor="q" className="text-xs font-semibold">Buscar</label>
              <input
                id="q"
                type="text"
                value={filters.q}
                onChange={(e) => setFilters((f) => ({ ...f, q: e.target.value }))}
                className="px-3 py-2 rounded border border-oak bg-white text-parchmentText"
                placeholder="Nombre, autor, dado, salvaciones…"
              />
            </div>

            {/* Fuente */}
            <div className="flex flex-col">
              <label htmlFor="src" className="text-xs font-semibold">Fuente</label>
              <select
                id="src"
                value={filters.source}
                onChange={(e) =>
                  setFilters((f) => ({ ...f, source: e.target.value as Filters["source"] }))
                }
                className="px-3 py-2 rounded border border-oak bg-parchment text-parchmentText"
              >
                <option value="all">Todas</option>
                {SOURCE_TYPES.map((s) => (
                  <option key={s} value={s}>{sourceLabels[s]}</option>
                ))}
              </select>
            </div>

            {/* Dado de golpe */}
            <div className="flex flex-col">
              <label htmlFor="hd" className="text-xs font-semibold">Dado de golpe</label>
              <select
                id="hd"
                value={filters.hitDice}
                onChange={(e) => setFilters((f) => ({ ...f, hitDice: e.target.value as Filters["hitDice"] }))}
                className="px-3 py-2 rounded border border-oak bg-parchment text-parchmentText"
              >
                <option value="all">Todos</option>
                {hitDiceOptions.map((d) => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
            </div>

            {/* Salvación competente */}
            <div className="flex flex-col">
              <label htmlFor="sv" className="text-xs font-semibold">Salvación competente</label>
              <select
                id="sv"
                value={filters.save}
                onChange={(e) => setFilters((f) => ({ ...f, save: e.target.value as Filters["save"] }))}
                className="px-3 py-2 rounded border border-oak bg-parchment text-parchmentText"
              >
                <option value="all">Todas</option>
                <option value="STR">STR</option>
                <option value="DEX">DEX</option>
                <option value="CON">CON</option>
                <option value="INT">INT</option>
                <option value="WIS">WIS</option>
                <option value="CHA">CHA</option>
              </select>
            </div>
          </div>
        </div>

        {/* Auxiliares */}
        {groupedBySource.length > 0 && (
          <div className="flex flex-wrap gap-2 mt-4">
            <button
              onClick={() => setAll(true)}
              className="text-sm bg-oak/90 hover:bg-oak text-parchment px-3 py-1 rounded border border-oak/80"
            >
              ⬆️ Colapsar todo
            </button>
            <button
              onClick={() => setAll(false)}
              className="text-sm bg-gold hover:bg-gold/90 text-parchment px-3 py-1 rounded border border-oak/80"
            >
              ⬇️ Expandir todo
            </button>
            <button
              onClick={clearFilters}
              className="text-sm bg-white hover:bg-parchment px-3 py-1 rounded border border-oak"
            >
              🧹 Limpiar filtros
            </button>
          </div>
        )}
      </div>

      {/* Secciones por fuente (sobre el resultado filtrado) */}
      {groupedBySource.map(({ source, items }) => (
        <section key={source} className="mb-8 border border-gold rounded-xl bg-white/60">
          <header className="flex items-center justify-between px-4 py-3">
            <h2 className="text-2xl font-bold">{sourceLabels[source]}</h2>
            <button
              onClick={() => toggleSection(source)}
              aria-expanded={!collapsed[source]}
              aria-controls={`src-${source}-grid`}
              className="text-sm bg-indigo-900 hover:bg-indigo-800 text-parchment px-3 py-1 rounded"
            >
              {collapsed[source] ? "Mostrar" : "Ocultar"}
            </button>
          </header>

          {!collapsed[source] && (
            <div
              id={`src-${source}-grid`}
              className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 p-4"
              role="region"
              aria-label={`Clases ${sourceLabels[source]}`}
            >
              {items.map((cls) => (
                <div key={cls.id} className="bg-white rounded-xl shadow border border-gold p-4 space-y-2">
                  <div>
                    <h3 className="text-xl font-bold break-words">{cls.name}</h3>
                    <p className="text-sm italic">
                      {sourceLabels[cls.sourceType === "Official" ? "Official" : "Homebrew"]}
                      {cls.sourceType !== "Official" && cls.homebrewAuthor ? ` · Autor: ${cls.homebrewAuthor}` : ""}
                    </p>
                    <p className="text-sm">Dado de golpe: {cls.hitDice ?? "-"}</p>
                    <p className="text-sm">
                      Tiradas de salvación: {cls.savingThrows?.join(", ") || "-"}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      className="text-sm bg-indigo-900 text-parchment px-3 py-1 rounded hover:bg-indigo-800"
                      onClick={() => navigate(`/dm/clases/${cls.id}/editar`)}
                    >
                      ✏️ Editar
                    </button>
                    <button
                      className="text-sm bg-red-700 text-parchment px-3 py-1 rounded hover:bg-red-600"
                      onClick={() => handleDelete(cls.id)}
                    >
                      🗑️ Eliminar
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      ))}

      {groupedBySource.length === 0 && (
        <p className="mt-8 italic text-oak">No hay clases que coincidan con los filtros.</p>
      )}
    </div>
  );
}
