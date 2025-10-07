import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  saveArmor,
  updateArmor,
  getArmorById,
} from "../firebase/armor";
import type { ArmorType, ArmorModifier, CustomArmor } from "../firebase/armor";

const tipos: ArmorType[] = ["Light", "Medium", "Heavy", "Shield"];
const modificadores: ArmorModifier[] = ["None", "Strength", "Dexterity", "Constitution", "Intelligence", "Wisdom", "Charisma"];

export default function CreateArmorForm({ isEditMode = false }: { isEditMode?: boolean }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState<CustomArmor>({
    name: "",
    description: "",
    type: "Light",
    disadvantageStealth: false,
    baseAC: 10,
    modifier: "None",
    maxBonus: null,
    strengthReq: 0,
  });

  useEffect(() => {
    if (isEditMode && id) {
      getArmorById(id).then((data) => {
        if (data) setForm(data);
        setLoading(false);
      });
    } else {
      setLoading(false);
    }
  }, [id, isEditMode]);

  const handleSubmit = async () => {
    if (isEditMode && id) {
      await updateArmor(id, form);
      alert("Armadura actualizada correctamente");
    } else {
      await saveArmor(form);
      alert("Armadura creada correctamente");
    }
    navigate("/dm/armadura");
  };

  if (loading) return <p className="text-center text-white">Cargando...</p>;

  return (
    <div className="max-w-xl mx-auto bg-parchment text-oak font-medieval p-6 rounded shadow">
      <h1 className="text-3xl font-bold text-red mb-4">🛡️ {isEditMode ? "Editar" : "Crear"} Armadura</h1>

      <input
        className="w-full border border-oak rounded px-3 py-2 mb-2"
        placeholder="Nombre de Armadura"
        value={form.name}
        onChange={(e) => setForm({ ...form, name: e.target.value })}
      />
      <textarea
        className="w-full border border-oak rounded px-3 py-2 mb-4"
        placeholder="Descripción"
        value={form.description}
        onChange={(e) => setForm({ ...form, description: e.target.value })}
      />

      <div className="grid grid-cols-2 gap-4 mb-4">
        <div>
          <label className="block mb-1 font-semibold">Tipo de Armadura:</label>
          <select
            className="w-full border rounded px-2 py-1"
            value={form.type}
            onChange={(e) => setForm({ ...form, type: e.target.value as ArmorType })}
          >
            {tipos.map((t) => (
              <option key={t} value={t}>{t} Armor</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block mb-1 font-semibold">Modificador:</label>
          <select
            className="w-full border rounded px-2 py-1"
            value={form.modifier}
            onChange={(e) => setForm({ ...form, modifier: e.target.value as ArmorModifier })}
          >
            {modificadores.map((m) => (
              <option key={m} value={m}>{m}</option>
            ))}
          </select>
        </div>
      </div>

      <label className="flex items-center gap-2 mb-4">
        <input
          type="checkbox"
          checked={form.disadvantageStealth}
          onChange={(e) => setForm({ ...form, disadvantageStealth: e.target.checked })}
        />
        Desventaja en sigilo
      </label>

      <div className="grid grid-cols-2 gap-4 mb-4">
        <div>
          <label className="block">AC Base:</label>
          <input
            type="number"
            className="w-full border rounded px-2 py-1"
            value={form.baseAC}
            onChange={(e) => setForm({ ...form, baseAC: +e.target.value })}
          />
        </div>
        <div>
          <label className="block">Bono máximo (opcional):</label>
          <input
            type="number"
            className="w-full border rounded px-2 py-1"
            value={form.maxBonus ?? ""}
            onChange={(e) => setForm({ ...form, maxBonus: e.target.value ? +e.target.value : null })}
          />
        </div>
      </div>

      <div className="mb-6">
        <label className="block">Fuerza requerida:</label>
        <input
          type="number"
          className="w-full border rounded px-2 py-1"
          value={form.strengthReq}
          onChange={(e) => setForm({ ...form, strengthReq: +e.target.value })}
        />
      </div>

      <div className="flex justify-end gap-4">
        <button onClick={() => navigate("/dm/armadura")} className="bg-oak text-parchment px-4 py-2 rounded">Cancelar</button>
        <button onClick={handleSubmit} className="bg-gold text-parchment px-4 py-2 rounded">
          {isEditMode ? "Guardar Cambios" : "Crear"}
        </button>
      </div>
    </div>
  );
}
