import { useEffect, useMemo, useState } from "react";
import { getAllSpells, deleteSpell } from "../../firebase/spell";
import { useNavigate } from "react-router-dom";
import type { CustomSpell } from "../../firebase/spell";

type SpellItem = CustomSpell & { id: string };

type Filters = {
  q: string; // texto libre
  level: string; // "all" | "0" | "1" | ...
  className: string; // "all" | "<clase>"
  school: string; // "all" | "<escuela>"
};

export default function SpellManager() {
  const [spells, setSpells] = useState<SpellItem[]>([]);
  const [collapsedLevels, setCollapsedLevels] = useState<Record<number, boolean>>({});
  const [filters, setFilters] = useState<Filters>({
    q: "",
    level: "all",
    className: "all",
    school: "all",
  });
  const navigate = useNavigate();

  // Comparador: primero por nivel ascendente, luego por nombre (alfabético ES)
  const compareSpells = (a: SpellItem, b: SpellItem) =>
    (a.level ?? 0) - (b.level ?? 0) ||
    (a.name ?? "").localeCompare(b.name ?? "", "es", { sensitivity: "base" });

  useEffect(() => {
    (async () => {
      const data = await getAllSpells();
      setSpells(data.slice().sort(compareSpells));
    })();
  }, []);

  // Opciones derivadas para filtros (niveles, clases, escuelas)
  const { levelOptions, classOptions, schoolOptions } = useMemo(() => {
    const levels = new Set<number>();
    const classes = new Set<string>();
    const schools = new Set<string>();

    for (const s of spells) {
      if (typeof s.level === "number") levels.add(s.level);
      (s.classes ?? []).forEach((c) => c && classes.add(c));
      if (s.school) schools.add(s.school);
    }

    const levelList = Array.from(levels).sort((a, b) => a - b);
    const classList = Array.from(classes).sort((a, b) =>
      a.localeCompare(b, "es", { sensitivity: "base" })
    );
    const schoolList = Array.from(schools).sort((a, b) =>
      a.localeCompare(b, "es", { sensitivity: "base" })
    );

    return { levelOptions: levelList, classOptions: classList, schoolOptions: schoolList };
  }, [spells]);

  // Filtrado + orden
  const filtered = useMemo(() => {
    const q = filters.q.trim().toLowerCase();
    const lvl = filters.level === "all" ? null : Number(filters.level);
    const cls = filters.className !== "all" ? filters.className : null;
    const sch = filters.school !== "all" ? filters.school : null;

    return spells
      .filter((s) => {
        if (lvl !== null && s.level !== lvl) return false;
        if (cls && !(s.classes ?? []).includes(cls)) return false;
        if (sch && s.school !== sch) return false;

        if (!q) return true;
        const haystack =
          `${s.name ?? ""} ${s.school ?? ""} ${(s.classes ?? []).join(" ")}`.toLowerCase();
        return haystack.includes(q);
      })
      .sort(compareSpells);
  }, [spells, filters]);

  // Mantener orden tras eliminar dentro de la vista filtrada
  const handleDelete = async (id: string) => {
    const confirmDelete = confirm("¿Estás seguro de que quieres eliminar este conjuro?");
    if (!confirmDelete) return;
    await deleteSpell(id);
    setSpells((prev) => prev.filter((s) => s.id !== id).sort(compareSpells));
  };

  // Asegura claves en collapsedLevels solo para los niveles presentes en el resultado filtrado
  useEffect(() => {
    if (filtered.length === 0) return;
    const levels = Array.from(new Set(filtered.map((s) => s.level)));
    setCollapsedLevels((prev) => {
      const next = { ...prev };
      for (const lvl of levels) if (next[lvl] === undefined) next[lvl] = false;
      // Limpia niveles que ya no están presentes
      for (const k of Object.keys(next)) {
        const n = Number(k);
        if (!levels.includes(n)) delete next[n];
      }
      return next;
    });
  }, [filtered]);

  // Agrupar por nivel (sobre el resultado filtrado)
  const groupedByLevel = useMemo(() => {
    const byLevel: Record<number, SpellItem[]> = {};
    for (const s of filtered) {
      (byLevel[s.level] ??= []).push(s);
    }
    return Object.entries(byLevel)
      .sort(([a], [b]) => Number(a) - Number(b))
      .map(([level, items]) => ({ level: Number(level), items }));
  }, [filtered]);

  const toggleLevel = (level: number) =>
    setCollapsedLevels((prev) => ({ ...prev, [level]: !prev[level] }));

  const setAllLevels = (value: boolean) =>
    setCollapsedLevels(() => {
      const next: Record<number, boolean> = {};
      for (const group of groupedByLevel) next[group.level] = value;
      return next;
    });

  const levelLabel = (lvl: number) => (lvl === 0 ? "Trucos (Nivel 0)" : `Nivel ${lvl}`);

  const clearFilters = () =>
    setFilters({
      q: "",
      level: "all",
      className: "all",
      school: "all",
    });

  return (
    <div className="min-h-screen bg-parchment font-medieval text-oak p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-red">🧙 Conjuros Personalizados</h1>
        <button
          onClick={() => navigate("/dm-panel")}
          className="text-sm bg-gold hover:bg-gold/90 text-parchment px-4 py-2 rounded-lg border border-oak"
        >
          🔙 Volver al Panel DM
        </button>
      </div>

      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 mb-4">
        <button
          onClick={() => navigate("/crear-hechizo")}
          className="bg-indigo-900 hover:bg-indigo-800 text-parchment px-4 py-2 rounded shadow border border-oak text-sm"
        >
          ➕ Crear Hechizo
        </button>

        {/* Panel de filtros */}
        <div className="w-full md:w-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {/* Texto libre */}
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
              placeholder="Nombre, escuela, clase…"
            />
          </div>

          {/* Nivel */}
          <div className="flex flex-col">
            <label htmlFor="lvl" className="text-xs font-semibold">
              Nivel
            </label>
            <select
              id="lvl"
              value={filters.level}
              onChange={(e) => setFilters((f) => ({ ...f, level: e.target.value }))}
              className="px-3 py-2 rounded border border-oak bg-parchment text-parchmentText"
            >
              <option value="all">Todos</option>
              {levelOptions.map((lvl) => (
                <option key={lvl} value={String(lvl)}>
                  {lvl === 0 ? "Trucos (0)" : `Nivel ${lvl}`}
                </option>
              ))}
            </select>
          </div>

          {/* Clase */}
          <div className="flex flex-col">
            <label htmlFor="cls" className="text-xs font-semibold">
              Clase
            </label>
            <select
              id="cls"
              value={filters.className}
              onChange={(e) => setFilters((f) => ({ ...f, className: e.target.value }))}
              className="px-3 py-2 rounded border border-oak bg-parchment text-parchmentText"
            >
              <option value="all">Todas</option>
              {classOptions.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          {/* Escuela / Tipo */}
          <div className="flex flex-col">
            <label htmlFor="sch" className="text-xs font-semibold">
              Escuela / Tipo
            </label>
            <select
              id="sch"
              value={filters.school}
              onChange={(e) => setFilters((f) => ({ ...f, school: e.target.value }))}
              className="px-3 py-2 rounded border border-oak bg-parchment text-parchmentText"
            >
              <option value="all">Todas</option>
              {schoolOptions.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Acciones auxiliares */}
      <div className="flex flex-wrap gap-2 mb-4">
        <button
          onClick={() => setAllLevels(true)}
          className="text-sm bg-oak/90 hover:bg-oak text-parchment px-3 py-1 rounded border border-oak/80"
        >
          ⬆️ Colapsar todo
        </button>
        <button
          onClick={() => setAllLevels(false)}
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

      {/* Secciones por nivel (sobre el resultado filtrado) */}
      {groupedByLevel.length === 0 ? (
        <p className="italic text-oak">No hay conjuros que coincidan con los filtros.</p>
      ) : (
        groupedByLevel.map(({ level, items }) => (
          <section key={level} className="mb-8 border border-gold rounded-xl bg-white/60">
            <header className="flex items-center justify-between px-4 py-3">
              <h2 className="text-2xl font-bold">{levelLabel(level)}</h2>
              <button
                onClick={() => toggleLevel(level)}
                aria-expanded={!collapsedLevels[level]}
                aria-controls={`level-${level}-grid`}
                className="text-sm bg-indigo-900 hover:bg-indigo-800 text-parchment px-3 py-1 rounded"
              >
                {collapsedLevels[level] ? "Mostrar" : "Ocultar"}
              </button>
            </header>

            {!collapsedLevels[level] && (
              <div
                id={`level-${level}-grid`}
                className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 p-4"
                role="region"
                aria-label={`Conjuros del ${levelLabel(level)}`}
              >
                {items.map((spell) => (
                  <div
                    key={spell.id}
                    className="bg-white border border-gold p-4 rounded-xl shadow space-y-2"
                  >
                    <h3 className="text-xl font-bold">{spell.name}</h3>
                    <p className="text-sm italic">
                      Nivel {spell.level === 0 ? "Cantrip" : spell.level} · {spell.school}
                    </p>
                    <p className="text-sm">
                      <strong>Clases:</strong> {spell.classes?.join(", ") || "-"}
                    </p>
                    <div className="flex gap-2 pt-2">
                      <button
                        onClick={() => navigate(`/editar-hechizo/${spell.id}`)}
                        className="text-sm bg-indigo-900 hover:bg-indigo-800 text-parchment px-3 py-1 rounded"
                      >
                        ✏️ Editar
                      </button>
                      <button
                        onClick={() => handleDelete(spell.id)}
                        className="text-sm bg-red-700 hover:bg-red-600 text-parchment px-3 py-1 rounded"
                      >
                        🗑️ Eliminar
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        ))
      )}
    </div>
  );
}
