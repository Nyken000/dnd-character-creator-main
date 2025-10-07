import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  getAllArmor,
  deleteArmor,
  type CustomArmor,
} from "../../firebase/armor";

const armorCategories = ["Light", "Medium", "Heavy", "Shield"] as const;

const categoryLabels: Record<string, string> = {
  Light: "Armaduras Ligeras",
  Medium: "Armaduras Medias",
  Heavy: "Armaduras Pesadas",
  Shield: "Escudos",
};

export default function ArmorManager() {
  const [armors, setArmors] = useState<(CustomArmor & { id: string })[]>([]);
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});
  const navigate = useNavigate();

  // Índice de orden para categorías (desconocidas al final)
  const catIndex = (t: string) => {
    const i = armorCategories.indexOf(t as any);
    return i === -1 ? Number.MAX_SAFE_INTEGER : i;
  };

  // Orden: por categoría (según armorCategories) y luego por nombre (alfabético ES)
  const compareArmor = (
    a: CustomArmor & { id: string },
    b: CustomArmor & { id: string }
  ) =>
    catIndex(a.type) - catIndex(b.type) ||
    (a.name ?? "").localeCompare(b.name ?? "", "es", { sensitivity: "base" });

  useEffect(() => {
    (async () => {
      const data = await getAllArmor();
      setArmors(data.slice().sort(compareArmor));
    })();
  }, []);

  const handleDelete = async (id: string) => {
    const confirmDelete = confirm("¿Estás seguro de que quieres eliminar esta armadura?");
    if (!confirmDelete) return;
    await deleteArmor(id);
    setArmors((prev) => prev.filter((a) => a.id !== id).sort(compareArmor));
  };

  // Agrupar por categoría en el orden definido y omitir vacías
  const groupedByCategory = useMemo(() => {
    const byCat: Record<string, (CustomArmor & { id: string })[]> = {};
    for (const a of armors) {
      if (!armorCategories.includes(a.type as any)) continue;
      (byCat[a.type] ??= []).push(a);
    }
    return armorCategories
      .map((c) => ({ category: c, items: byCat[c] ?? [] }))
      .filter((g) => g.items.length > 0);
  }, [armors]);

  // Inicializa claves en "collapsed" para categorías presentes (por defecto expandido)
  useEffect(() => {
    if (groupedByCategory.length === 0) return;
    setCollapsed((prev) => {
      const next = { ...prev };
      for (const g of groupedByCategory) {
        if (next[g.category] === undefined) next[g.category] = false;
      }
      return next;
    });
  }, [groupedByCategory]);

  const toggleCategory = (category: string) =>
    setCollapsed((prev) => ({ ...prev, [category]: !prev[category] }));

  const setAll = (value: boolean) => {
    const next: Record<string, boolean> = {};
    for (const g of groupedByCategory) next[g.category] = value;
    setCollapsed(next);
  };

  return (
    <div className="min-h-screen bg-parchment font-medieval text-oak p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-red">🛡️ Armaduras Personalizadas</h1>
        <button
          onClick={() => navigate("/dm-panel")}
          className="text-sm bg-gold hover:bg-gold/90 text-parchment px-4 py-2 rounded-lg border border-oak"
        >
          🔙 Volver al Panel DM
        </button>
      </div>

      <button
        onClick={() => navigate("/crear-armadura")}
        className="bg-indigo-900 hover:bg-indigo-800 text-parchment px-4 py-2 rounded shadow border border-oak text-sm mb-6"
      >
        ➕ Crear Armadura
      </button>

      {/* Controles globales */}
      {groupedByCategory.length > 0 && (
        <div className="flex gap-2 mb-4">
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
        </div>
      )}

      {/* Secciones por categoría */}
      {groupedByCategory.map(({ category, items }) => (
        <section
          key={category}
          className="mb-8 border border-gold rounded-xl bg-white/60"
        >
          <header className="flex items-center justify-between px-4 py-3">
            <h2 className="text-2xl font-bold">
              {categoryLabels[category] ?? category}
            </h2>
            <button
              onClick={() => toggleCategory(category)}
              aria-expanded={!collapsed[category]}
              aria-controls={`cat-${category}-grid`}
              className="text-sm bg-indigo-900 hover:bg-indigo-800 text-parchment px-3 py-1 rounded"
            >
              {collapsed[category] ? "Mostrar" : "Ocultar"}
            </button>
          </header>

          {!collapsed[category] && (
            <div
              id={`cat-${category}-grid`}
              className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 p-4"
              role="region"
              aria-label={`Listado de ${categoryLabels[category] ?? category}`}
            >
              {items.map((armor) => (
                <div
                  key={armor.id}
                  className="bg-white border border-gold p-4 rounded-xl shadow space-y-2"
                >
                  <h3 className="text-lg font-bold">{armor.name}</h3>
                  <p className="text-sm italic">{armor.type}</p>
                  <p className="text-sm">
                    <strong>AC Base:</strong> {armor.baseAC}{" "}
                    {armor.modifier !== "None" && `+ ${armor.modifier}`}{" "}
                    {armor.maxBonus !== null && `(máx +${armor.maxBonus})`}
                  </p>
                  <p className="text-sm">
                    <strong>Fuerza requerida:</strong> {armor.strengthReq}
                  </p>
                  <p className="text-sm">
                    <strong>Desventaja en sigilo:</strong>{" "}
                    {armor.disadvantageStealth ? "Sí" : "No"}
                  </p>

                  <div className="flex gap-2 pt-2">
                    <button
                      onClick={() => navigate(`/editar-armadura/${armor.id}`)}
                      className="text-sm bg-indigo-900 hover:bg-indigo-800 text-parchment px-3 py-1 rounded"
                    >
                      ✏️ Editar
                    </button>
                    <button
                      onClick={() => handleDelete(armor.id)}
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
      ))}
    </div>
  );
}
