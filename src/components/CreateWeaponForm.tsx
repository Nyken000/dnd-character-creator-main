import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { saveWeapon, getWeaponById, updateWeapon } from "../firebase/weapon";
import type { CustomWeapon, WeaponDamage } from "../firebase/weapon";

const tiposArma = [
  "Club", "Dagger", "Greatclub", "Handaxe", "Javelin", "Light Hammer", "Mace", "Quarterstaff",
  "Sickle", "Spear", "Firearm", "Crossbow, light", "Dart", "Shortbow", "Sling", "Battleaxe", "Flail",
  "Glaive", "Greataxe", "Greatsword", "Halberd", "Lance", "Longsword", "Maul", "Morningstar", "Pike",
  "Rapier", "Scimitar", "Shortsword", "Trident", "War ,pick", "Warhammer", "Whip", "Blowgun",
  "Crossbow, hand", "Crosbow, heavy", "Longbow", "Net"
];

const tiposDaño = [
  "Acid", "Bludgeoning", "Cold", "Fire", "Force", "Lighting", "Necrotic", "Piercing",
  "Poison", "Psychic", "Radiant", "Slashing", "Thunder", "Magic"
];

const habilidades = ["Strength", "Dexterity", "Constitution", "Intelligence", "Wisdom", "Charisma"];
const rarezas = ["Common", "Uncommon", "Rare", "Very Rare", "Legendary", "Unique", "Artifact"];
const municiones = ["None", "Arrow", "Bolt", "Sling Bullet", "Blowgun Needle", "Firearm Ammunation"];
const dados = ["d4", "d6", "d8", "d10", "d12", "d20"];
const propiedades = [
  "Simple", "Ligera", "Plata", "Pesada", "Cargada", "Especial",
  "A 2 manos", "Versátil", "Arrojadiza", "Liviana", "Alcance", "Improvisada", "Rango"
];

export default function CreateWeaponForm({ isEditMode = false }: { isEditMode?: boolean }) {
  const navigate = useNavigate();
  const { id } = useParams();
  const [form, setForm] = useState<CustomWeapon>({
    name: "",
    description: "",
    tipo: tiposArma[0],
    tipoDaño: tiposDaño[0],
    habilidadAtaque: habilidades[0],
    rareza: rarezas[0],
    requiereArmonizacion: false,
    propiedades: [],
    bonificadorAtaqueExtra: 0,
    dano: [{ cantidad: 1, dado: "d4", tipoDaño: tiposDaño[0] }],
    bonificadorDanoExtra: 0
  });

  // --- Validación (nombre obligatorio)
  const [touchedName, setTouchedName] = useState(false);
  const isNameValid = form.name.trim().length > 0;

  useEffect(() => {
    if (isEditMode && id) {
      getWeaponById(id).then((data) => {
        if (data) setForm(data);
      });
    }
  }, [isEditMode, id]);

  const toggleProp = (prop: string) => {
    setForm((prev) => ({
      ...prev,
      propiedades: prev.propiedades.includes(prop)
        ? prev.propiedades.filter((p) => p !== prop)
        : [...prev.propiedades, prop]
    }));
  };

  const handleDamageChange = (index: number, field: keyof WeaponDamage, value: any) => {
    const newDano = [...form.dano];
    newDano[index] = { ...newDano[index], [field]: value };
    setForm({ ...form, dano: newDano });
  };

  const removeDamage = (index: number) => {
    const newDano = [...form.dano];
    newDano.splice(index, 1);
    setForm({ ...form, dano: newDano });
  };

  const addDamage = () => {
    setForm({ ...form, dano: [...form.dano, { cantidad: 1, dado: "d4", tipoDaño: tiposDaño[0] }] });
  };

  const handleSubmit = async () => {
    if (!isNameValid) {
      setTouchedName(true);
      return;
    }
    if (isEditMode && id) {
      await updateWeapon(id, form);
      alert("Arma actualizada correctamente");
    } else {
      await saveWeapon(form);
      alert("Arma creada correctamente");
    }
    navigate("/dm/armas");
  };

  return (
    <div className="max-w-3xl mx-auto bg-parchment text-oak font-medieval p-6 space-y-4">
      <h1 className="text-3xl font-bold text-red mb-4">
        ⚔️ {isEditMode ? "Editar" : "Crear"} Arma Personalizada
      </h1>

      {/* Nombre (obligatorio) */}
      <div>
        <label htmlFor="weapon-name" className="block text-sm font-bold mb-1">
          Nombre <span className="text-red-600">*</span>
        </label>
        <input
          id="weapon-name"
          className={`w-full border rounded px-3 py-2 ${
            touchedName && !isNameValid ? "border-red-600" : "border-oak"
          }`}
          placeholder="Nombre del arma"
          value={form.name}
          onChange={e => setForm({ ...form, name: e.target.value })}
          onBlur={() => setTouchedName(true)}
          required
          aria-required="true"
          aria-invalid={touchedName && !isNameValid}
          aria-describedby={!isNameValid && touchedName ? "weapon-name-error" : undefined}
        />
        {touchedName && !isNameValid && (
          <p id="weapon-name-error" className="text-sm text-red-600 mt-1">
            El nombre es obligatorio.
          </p>
        )}
      </div>

      <textarea
        className="w-full border border-oak rounded px-3 py-2"
        placeholder="Descripción del arma"
        value={form.description}
        onChange={e => setForm({ ...form, description: e.target.value })}
      />

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-bold mb-1">Tipo de arma</label>
          <select value={form.tipo} onChange={e => setForm({ ...form, tipo: e.target.value })} className="border rounded px-2 py-1 w-full">
            {tiposArma.map(t => <option key={t}>{t}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-sm font-bold mb-1">Tipo de daño principal</label>
          <select value={form.tipoDaño} onChange={e => setForm({ ...form, tipoDaño: e.target.value })} className="border rounded px-2 py-1 w-full">
            {tiposDaño.map(d => <option key={d}>{d}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-sm font-bold mb-1">Atributo de ataque</label>
          <select value={form.habilidadAtaque} onChange={e => setForm({ ...form, habilidadAtaque: e.target.value })} className="border rounded px-2 py-1 w-full">
            {habilidades.map(h => <option key={h}>{h}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-sm font-bold mb-1">Rareza</label>
          <select value={form.rareza} onChange={e => setForm({ ...form, rareza: e.target.value })} className="border rounded px-2 py-1 w-full">
            {rarezas.map(r => <option key={r}>{r}</option>)}
          </select>
        </div>
      </div>

      <label className="flex items-center gap-2 mt-2">
        <input type="checkbox" checked={form.requiereArmonizacion} onChange={e => setForm({ ...form, requiereArmonizacion: e.target.checked })} />
        Requiere armonización
      </label>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mt-4">
        {propiedades.map(p => (
          <label key={p} className="flex items-center gap-2">
            <input type="checkbox" checked={form.propiedades.includes(p)} onChange={() => toggleProp(p)} />
            {p}
          </label>
        ))}
      </div>

      {form.propiedades.includes("Versátil") && (
        <div className="flex gap-2 mt-2">
          <input type="number" className="w-20 border rounded px-2 py-1" placeholder="Cantidad" onChange={e => setForm({ ...form, versatil: { cantidad: +e.target.value, dado: form.versatil?.dado || "d4" } })} />
          <select className="border rounded px-2 py-1" onChange={e => setForm({ ...form, versatil: { cantidad: form.versatil?.cantidad || 1, dado: e.target.value } })}>
            {dados.map(d => <option key={d}>{d}</option>)}
          </select>
        </div>
      )}

      {form.propiedades.includes("Rango") && (
        <div className="flex gap-2 mt-2">
          <input type="number" placeholder="Min" className="w-20 border rounded px-2 py-1" onChange={e => setForm({ ...form, rango: { min: +e.target.value, max: form.rango?.max || 0 } })} />
          <input type="number" placeholder="Max" className="w-20 border rounded px-2 py-1" onChange={e => setForm({ ...form, rango: { min: form.rango?.min || 0, max: +e.target.value } })} />
          <select className="border rounded px-2 py-1" onChange={e => setForm({ ...form, municion: e.target.value })}>
            {municiones.map(m => <option key={m}>{m}</option>)}
          </select>
        </div>
      )}

      {form.propiedades.includes("Arrojadiza") && (
        <div className="flex gap-2 mt-2">
          <input type="number" placeholder="Min" className="w-20 border rounded px-2 py-1" onChange={e => setForm({ ...form, arrojadiza: { min: +e.target.value, max: form.arrojadiza?.max || 0 } })} />
          <input type="number" placeholder="Max" className="w-20 border rounded px-2 py-1" onChange={e => setForm({ ...form, arrojadiza: { min: form.arrojadiza?.min || 0, max: +e.target.value } })} />
        </div>
      )}

      {form.propiedades.includes("Alcance") && (
        <input type="number" className="w-24 border rounded px-2 py-1 mt-2" placeholder="Alcance" onChange={e => setForm({ ...form, alcance: +e.target.value })} />
      )}

      <div className="mt-4">
        <label>Bonificador de ataque extra:</label>
        <input type="number" value={form.bonificadorAtaqueExtra} onChange={e => setForm({ ...form, bonificadorAtaqueExtra: +e.target.value })} className="border rounded px-2 py-1 w-24" />
      </div>

      <div className="mt-4 space-y-2">
        <label className="block font-semibold">Daño:</label>
        {form.dano.map((d, i) => (
          <div key={i} className="flex gap-2 items-center">
            <input
              type="number"
              value={d.cantidad}
              onChange={e => handleDamageChange(i, "cantidad", +e.target.value)}
              className="w-16 border rounded px-2 py-1"
            />
            <select
              value={d.dado}
              onChange={e => handleDamageChange(i, "dado", e.target.value)}
              className="border rounded px-2 py-1"
            >
              {dados.map(die => <option key={die}>{die}</option>)}
            </select>
            {i > 0 && (
              <>
                <select
                  value={d.tipoDaño}
                  onChange={e => handleDamageChange(i, "tipoDaño", e.target.value)}
                  className="border rounded px-2 py-1"
                >
                  {tiposDaño.map(dt => <option key={dt}>{dt}</option>)}
                </select>
                <button
                  onClick={() => removeDamage(i)}
                  className="text-red-700 text-lg font-bold px-2 hover:text-red-900"
                  title="Eliminar daño"
                >
                  🗑️
                </button>
              </>
            )}
          </div>
        ))}
        <button onClick={addDamage} className="text-indigo-900 text-sm mt-1">➕ Añadir tipo de daño</button>
      </div>

      <div className="mt-4">
        <label>Bonificador de daño extra:</label>
        <input type="number" value={form.bonificadorDanoExtra} onChange={e => setForm({ ...form, bonificadorDanoExtra: +e.target.value })} className="border rounded px-2 py-1 w-24" />
      </div>

      <div className="flex justify-end gap-4 pt-4">
        <button onClick={() => navigate("/dm/armas")} className="bg-oak text-parchment px-4 py-2 rounded">Cancelar</button>
        <button
          onClick={handleSubmit}
          className={`px-4 py-2 rounded font-bold ${
            isNameValid
              ? "bg-gold text-parchment hover:bg-gold/90"
              : "bg-gray-300 text-gray-600 cursor-not-allowed"
          }`}
          disabled={!isNameValid}
        >
          {isEditMode ? "Guardar cambios" : "Crear"}
        </button>
      </div>
    </div>
  );
}
