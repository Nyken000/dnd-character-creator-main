import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  saveItem,
  updateItem,
  getItemById,
  type CustomItem,
  type Currency,
  type WeightUnit,
  type Rarity,
  type AmmunitionType,
} from "../firebase/item";
import MagicEffectForm from "./MagicEffectForm";

const itemTypes = [
  "Adventuring Gear",
  "Ammunition",
  "Armor",
  "Artisan's Tools",
  "Food & Drink",
  "Explosive",
  "Gaming Set",
  "Instrument",
  "Mount",
  "Other",
  "Poison",
  "Potion",
  "Ring",
  "Rod",
  "Rune",
  "Scroll",
  "Spellcasting Focus",
  "Staff",
  "Tack & Harness",
  "Tool",
  "Trade Good",
  "Vehicle (Air)",
  "Vehicle (Land)",
  "Vehicle (Space)",
  "Vechicle (Water)",
  "Wand",
  "Weapon",
  "Wondrous",
];

const currencyOptions: Currency[] = ["cp", "sp", "ep", "gp", "pp"];
const weightUnits: WeightUnit[] = ["lb", "oz"];
const rarities: Rarity[] = [
  "None",
  "Unknown",
  "Varies",
  "Common",
  "Uncommon",
  "Rare",
  "Very rare",
  "Legendary",
  "Unique",
  "Artifact",
];
const ammunitionTypes: AmmunitionType[] = [
  "Arrow",
  "Bolt",
  "Sling Bullet",
  "Blowgun Needle",
  "Firearm Ammunition",
];

export default function CreateItemForm({ isEditMode = false }: { isEditMode?: boolean }) {
  const { id } = useParams();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState<CustomItem>({
    name: "",
    description: "",
    type: "Adventuring Gear",
    price: 0,
    priceUnit: "gp",
    weight: 0,
    weightUnit: "lb",
    isAmmunition: false,
    ammunitionType: "Arrow",
    rarity: "Common",
    isMagic: false,
    requiresAttunement: false,
    changeNameOnAttune: false,
    attunedName: "",
    isCursed: false,
    isSentient: false,
    isFocus: false,
  });

  // --- Validación de nombre obligatorio ---
  const [touchedName, setTouchedName] = useState(false);
  const isNameValid = form.name.trim().length > 0;

  useEffect(() => {
    if (isEditMode && id) {
      getItemById(id).then((data) => {
        if (data) setForm(data);
        setLoading(false);
      });
    } else {
      setLoading(false);
    }
  }, [isEditMode, id]);

  const handleCheckbox = (key: keyof CustomItem) => {
    setForm((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleSubmit = async () => {
    if (!isNameValid) {
      setTouchedName(true);
      return alert("Falta el nombre del objeto");
    }
    // La descripción es OPCIONAL: no validamos su presencia

    try {
      if (isEditMode && id) {
        await updateItem(id, form);
        alert("Objeto actualizado correctamente");
      } else {
        await saveItem(form);
        alert("Objeto creado correctamente");
      }
      navigate("/dm/item");
    } catch (error) {
      console.error("Error al guardar el objeto:", error);
      alert("Error al guardar el objeto");
    }
  };

  if (loading) return <p className="text-center text-white">Cargando...</p>;

  return (
    <div className="max-w-2xl mx-auto bg-parchment p-6 rounded shadow text-oak font-medieval">
      <h1 className="text-3xl text-red font-bold mb-4">
        🎒 {isEditMode ? "Editar" : "Crear"} Objeto
      </h1>

      <label htmlFor="item-name" className="block mb-1 font-semibold">
        Nombre <span className="text-red-600">*</span>
      </label>
      <input
        id="item-name"
        className={`w-full border rounded px-3 py-2 mb-2 ${
          touchedName && !isNameValid ? "border-red-600" : "border-oak"
        }`}
        placeholder="Nombre"
        value={form.name}
        onChange={(e) => setForm({ ...form, name: e.target.value })}
        onBlur={() => setTouchedName(true)}
        required
        aria-required="true"
        aria-invalid={touchedName && !isNameValid}
        aria-describedby={!isNameValid && touchedName ? "item-name-error" : undefined}
      />
      {touchedName && !isNameValid && (
        <p id="item-name-error" className="text-sm text-red-600 -mt-1 mb-2">
          El nombre es obligatorio.
        </p>
      )}

      <textarea
        className="w-full border border-oak rounded px-3 py-2 mb-4"
        placeholder="Descripción (opcional)"
        value={form.description}
        onChange={(e) => setForm({ ...form, description: e.target.value })}
      />

      <div className="mb-4">
        <label className="block mb-1 font-semibold">Tipo:</label>
        <select
          className="w-full border rounded px-2 py-1"
          value={form.type}
          onChange={(e) => setForm({ ...form, type: e.target.value })}
        >
          {itemTypes.map((type) => (
            <option key={type}>{type}</option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-2 gap-4 mb-4">
        <div>
          <label>Precio:</label>
          <div className="flex gap-2">
            <input
              type="number"
              className="w-full border rounded px-2 py-1"
              value={form.price}
              onChange={(e) => setForm({ ...form, price: +e.target.value })}
            />
            <select
              value={form.priceUnit}
              onChange={(e) => setForm({ ...form, priceUnit: e.target.value as Currency })}
              className="border rounded px-2 py-1"
            >
              {currencyOptions.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label>Peso:</label>
          <div className="flex gap-2">
            <input
              type="number"
              className="w-full border rounded px-2 py-1"
              value={form.weight}
              onChange={(e) => setForm({ ...form, weight: +e.target.value })}
            />
            <select
              value={form.weightUnit}
              onChange={(e) => setForm({ ...form, weightUnit: e.target.value as WeightUnit })}
              className="border rounded px-2 py-1"
            >
              {weightUnits.map((w) => (
                <option key={w}>{w}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <label className="flex items-center gap-2 mb-2">
        <input
          type="checkbox"
          checked={form.isAmmunition}
          onChange={() => handleCheckbox("isAmmunition")}
        />
        Municiones
      </label>

      {form.isAmmunition && (
        <div className="mb-4">
          <select
            className="w-full border rounded px-2 py-1"
            value={form.ammunitionType}
            onChange={(e) => setForm({ ...form, ammunitionType: e.target.value as AmmunitionType })}
          >
            {ammunitionTypes.map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </div>
      )}

      <div className="grid grid-cols-2 gap-4 mb-4">
        <div>
          <label className="block mb-1">Rareza:</label>
          <select
            className="w-full border rounded px-2 py-1"
            value={form.rarity}
            onChange={(e) => setForm({ ...form, rarity: e.target.value as Rarity })}
          >
            {rarities.map((r) => (
              <option key={r}>{r}</option>
            ))}
          </select>
        </div>
        <label className="flex items-center gap-2 mt-6">
          <input
            type="checkbox"
            checked={form.isMagic}
            onChange={() => handleCheckbox("isMagic")}
          />
          Es mágico
        </label>
      </div>

      <label className="flex items-center gap-2 mb-4">
        <input
          type="checkbox"
          checked={form.requiresAttunement}
          onChange={() => handleCheckbox("requiresAttunement")}
        />
        Requiere armonización
      </label>

      {form.requiresAttunement && (
        <label className="flex items-center gap-2 mb-4">
          <input
            type="checkbox"
            checked={form.changeNameOnAttune}
            onChange={() => handleCheckbox("changeNameOnAttune")}
          />
          Cambia de nombre al armonizar
        </label>
      )}

      {form.requiresAttunement && form.changeNameOnAttune && (
        <div className="mb-4">
          <label>Nombre armonizado:</label>
          <input
            className="w-full border rounded px-2 py-1"
            value={form.attunedName}
            onChange={(e) => setForm({ ...form, attunedName: e.target.value })}
          />
        </div>
      )}

      {form.isMagic && (
        <>
          <div className="grid grid-cols-2 gap-4 mb-4">
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={form.isCursed}
                onChange={() => handleCheckbox("isCursed")}
              />
              Maldito
            </label>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={form.isSentient}
                onChange={() => handleCheckbox("isSentient")}
              />
              Inteligente
            </label>
          </div>

          <label className="flex items-center gap-2 mb-4">
            <input
              type="checkbox"
              checked={form.isFocus}
              onChange={() => handleCheckbox("isFocus")}
            />
            Enfoque de Hechicería
          </label>
        </>
      )}

      <div className="mb-6">
        <h2 className="text-lg font-semibold text-red mb-2">✨ Efectos</h2>

        {form.magicEffects?.map((effect, index) => (
          <div key={index} className="mb-4">
            <MagicEffectForm
              defaultEffect={effect}
              onChange={(updated) => {
                const updatedEffects = [...(form.magicEffects || [])];
                updatedEffects[index] = updated;
                setForm({ ...form, magicEffects: updatedEffects });
              }}
              onRemove={() => {
                const updatedEffects = [...(form.magicEffects || [])];
                updatedEffects.splice(index, 1);
                setForm({ ...form, magicEffects: updatedEffects });
              }}
            />
          </div>
        ))}

        <button
          type="button"
          onClick={() =>
            setForm({
              ...form,
              magicEffects: [
                ...(form.magicEffects || []),
                {
                  name: "",
                  type: "Passive",
                  activationConditions: [],
                  hasCharges: false,
                  effect: "None",
                },
              ],
            })
          }
          className="text-sm text-indigo-800 hover:underline"
        >
          ➕ Añadir nuevo efecto
        </button>
      </div>

      <div className="flex justify-end gap-4">
        <button
          onClick={() => navigate("/dm/item")}
          className="bg-oak text-parchment px-4 py-2 rounded"
        >
          Cancelar
        </button>
        <button
          onClick={handleSubmit}
          className={`px-4 py-2 rounded font-bold ${
            isNameValid
              ? "bg-gold text-parchment hover:bg-gold/90"
              : "bg-gray-300 text-gray-600 cursor-not-allowed"
          }`}
          disabled={!isNameValid}
        >
          {isEditMode ? "Guardar Cambios" : "Crear"}
        </button>
      </div>
    </div>
  );
}
