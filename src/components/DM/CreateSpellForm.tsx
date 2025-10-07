import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { saveSpell, getSpellById, updateSpell } from "../../firebase/spell";
import { getAllCustomClasses } from "../../firebase/class";

const spellLevels = [
  { label: "Cantrip", value: 0 },
  ...Array.from({ length: 9 }, (_, i) => ({ label: `Nivel ${i + 1}`, value: i + 1 }))
];

const spellSchools = [
  "Abjuration", "Conjuration", "Divination", "Enchantment",
  "Evocation", "Illusion", "Necromancy", "Transmutation"
];

export default function SpellWizard({ isEditMode = false }: { isEditMode?: boolean }) {
  const navigate = useNavigate();
  const { id } = useParams();

  const [classes, setClasses] = useState<string[]>([]);
  const [form, setForm] = useState({
    name: "",
    level: 0,
    school: "Abjuration",
    ritual: false,
    castingTime: "",
    range: "",
    duration: "",
    components: "",
    description: "",
    higherLevels: "",
    classes: [] as string[]
  });

  useEffect(() => {
    (async () => {
      const fetched = await getAllCustomClasses();
      setClasses(fetched.map((c: any) => c.name));
    })();
  }, []);

  useEffect(() => {
    if (!isEditMode || !id) return;

    (async () => {
      const data = await getSpellById(id);
      if (data) {
        setForm(data);
      } else {
        alert("Conjuro no encontrado");
        navigate("/dm/hechizos");
      }
    })();
  }, [isEditMode, id]);

  const handleChange = (field: string, value: any) => {
    setForm(prev => ({ ...prev, [field]: value }));
  };

  const toggleClass = (className: string) => {
    setForm(prev => ({
      ...prev,
      classes: prev.classes.includes(className)
        ? prev.classes.filter(c => c !== className)
        : [...prev.classes, className]
    }));
  };

  const handleSubmit = async () => {
    try {
      if (isEditMode && id) {
        await updateSpell(id, form);
        alert("Conjuro actualizado correctamente");
      } else {
        await saveSpell(form);
        alert("Conjuro creado correctamente");
      }
      navigate("/dm/hechizos");
    } catch (err) {
      console.error("Error al guardar:", err);
      alert("Error al guardar el conjuro");
    }
  };

  return (
    <div className="max-w-3xl mx-auto bg-parchment text-oak font-medieval p-6 space-y-4">
      <h1 className="text-3xl font-bold text-red mb-4">
        {isEditMode ? "🪄 Editar Conjuro" : "✨ Crear Conjuro"}
      </h1>

      <input
        className="w-full border border-oak rounded px-3 py-2"
        placeholder="Nombre"
        value={form.name}
        onChange={e => handleChange("name", e.target.value)}
      />

      <div className="flex gap-4">
        <div className="flex-1">
          <label className="block font-semibold">Nivel:</label>
          <select
            className="w-full border rounded px-2 py-1"
            value={form.level}
            onChange={e => handleChange("level", Number(e.target.value))}
          >
            {spellLevels.map(level => (
              <option key={level.value} value={level.value}>{level.label}</option>
            ))}
          </select>
        </div>

        <div className="flex-1">
          <label className="block font-semibold">Escuela:</label>
          <select
            className="w-full border rounded px-2 py-1"
            value={form.school}
            onChange={e => handleChange("school", e.target.value)}
          >
            {spellSchools.map(s => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>
      </div>

      <label className="flex items-center gap-2">
        <input
          type="checkbox"
          checked={form.ritual}
          onChange={e => handleChange("ritual", e.target.checked)}
        /> Ritual
      </label>

      <input
        className="w-full border border-oak rounded px-3 py-2"
        placeholder="Tiempo de Conjuración"
        value={form.castingTime}
        onChange={e => handleChange("castingTime", e.target.value)}
      />

      <input
        className="w-full border border-oak rounded px-3 py-2"
        placeholder="Rango"
        value={form.range}
        onChange={e => handleChange("range", e.target.value)}
      />

      <input
        className="w-full border border-oak rounded px-3 py-2"
        placeholder="Duración"
        value={form.duration}
        onChange={e => handleChange("duration", e.target.value)}
      />

      <input
        className="w-full border border-oak rounded px-3 py-2"
        placeholder="Componentes"
        value={form.components}
        onChange={e => handleChange("components", e.target.value)}
      />

      <textarea
        className="w-full border border-oak rounded px-3 py-2"
        rows={3}
        placeholder="Descripción"
        value={form.description}
        onChange={e => handleChange("description", e.target.value)}
      />

      <textarea
        className="w-full border border-oak rounded px-3 py-2"
        rows={2}
        placeholder="Descripción a mayores niveles"
        value={form.higherLevels}
        onChange={e => handleChange("higherLevels", e.target.value)}
      />

      <div>
        <label className="block font-semibold mb-1">Clases que pueden aprenderlo:</label>
        <div className="grid grid-cols-2 gap-2">
          {classes.map(className => (
            <label key={className} className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={form.classes.includes(className)}
                onChange={() => toggleClass(className)}
              />
              {className}
            </label>
          ))}
        </div>
      </div>

      <div className="flex justify-end gap-4 pt-4">
        <button
          onClick={() => navigate("/dm/hechizos")}
          className="bg-oak text-parchment px-4 py-2 rounded"
        >Cancelar</button>

        <button
          onClick={handleSubmit}
          className="bg-gold text-parchment px-4 py-2 rounded"
        >
          {isEditMode ? "Guardar Cambios" : "Crear"}
        </button>
      </div>
    </div>
  );
}
