import { useState } from "react";

type Trait = {
nombre: string;
descripciones: { nivel: number; texto: string }[];
};

type Props = {
value: {
name: string;
baseAC: number;
speed: {
normal: number;
excavado: number;
trepar: number;
volar: number;
nadar: number;
};
abilityBonuses: {
FUE: number;
DES: number;
CON: number;
INT: number;
SAB: number;
CAR: number;
};
traits: Trait[];
};
onChange: (data: Props["value"]) => void;
onNext: () => void;
};

export default function RaceStep1({ value, onChange, onNext }: Props) {
// --- Validación nombre obligatorio ---
const [touchedName, setTouchedName] = useState(false);
const isNameValid = value.name.trim().length > 0;

const handleNext = () => {
if (!isNameValid) {
setTouchedName(true);
return;
}
onNext();
};

const updateField = (field: string, subfield: string, val: number) => {
if (field === "speed") {
onChange({
...value,
speed: {
...value.speed,
[subfield]: val,
},
});
} else if (field === "abilityBonuses") {
onChange({
...value,
abilityBonuses: {
...value.abilityBonuses,
[subfield]: val,
},
});
}
};

const addTrait = () => {
onChange({
...value,
traits: [
...value.traits,
{ nombre: "", descripciones: [{ nivel: 1, texto: "" }] },
],
});
};

const removeTrait = (i: number) => {
const nuevos = [...value.traits];
nuevos.splice(i, 1);
onChange({ ...value, traits: nuevos });
};

const updateTrait = (index: number, newNombre: string) => {
const nuevos = [...value.traits];
nuevos[index].nombre = newNombre;
onChange({ ...value, traits: nuevos });
};

const updateTraitDesc = (
index: number,
descIndex: number,
key: "nivel" | "texto",
newValue: string
) => {
const nuevos = [...value.traits];
if (key === "nivel") {
nuevos[index].descripciones[descIndex].nivel = parseInt(newValue);
} else {
nuevos[index].descripciones[descIndex].texto = newValue;
}
onChange({ ...value, traits: nuevos });
};

const addTraitDesc = (index: number) => {
const nuevos = [...value.traits];
nuevos[index].descripciones.push({ nivel: 1, texto: "" });
onChange({ ...value, traits: nuevos });
};

const removeTraitDesc = (index: number, descIndex: number) => {
const nuevos = [...value.traits];
nuevos[index].descripciones.splice(descIndex, 1);
onChange({ ...value, traits: nuevos });
};

return (
<div className="bg-white border border-gold rounded-xl p-6 space-y-4">
<h2 className="text-2xl font-bold text-red">🧬 Información Básica</h2>
  <div>
    <label className="font-semibold" htmlFor="race-name">
      Nombre <span className="text-red-600">*</span>
    </label>
    <input
      id="race-name"
      value={value.name}
      onChange={(e) => onChange({ ...value, name: e.target.value })}
      onBlur={() => setTouchedName(true)}
      required
      aria-required="true"
      aria-invalid={touchedName && !isNameValid}
      aria-describedby={!isNameValid && touchedName ? "race-name-error" : undefined}
      className={`w-full border rounded px-2 py-1 ${
        touchedName && !isNameValid ? "border-red-600" : "border-oak"
      }`}
      placeholder="Ej.: Elfo de los Bosques"
    />
    {touchedName && !isNameValid && (
      <p id="race-name-error" className="text-sm text-red-600 mt-1">
        El nombre es obligatorio.
      </p>
    )}
  </div>

  <div>
    <label className="font-semibold">Clase de Armadura Base</label>
    <input
      type="number"
      min={0}
      value={value.baseAC}
      onChange={(e) =>
        onChange({ ...value, baseAC: parseInt(e.target.value) || 0 })
      }
      className="w-full border border-oak rounded px-2 py-1"
    />
  </div>

  <div>
    <label className="font-semibold">Velocidad</label>
    <div className="grid grid-cols-2 md:grid-cols-5 gap-2">
      {Object.entries(value.speed).map(([key, val]) => (
        <div key={key}>
          <label className="text-sm font-bold capitalize">{key}</label>
          <input
            type="number"
            min={0}
            value={val}
            onChange={(e) =>
              updateField("speed", key, parseInt(e.target.value) || 0)
            }
            className="w-full border border-oak rounded px-2 py-1"
          />
        </div>
      ))}
    </div>
  </div>

  <div>
    <label className="font-semibold">Bonificadores de Atributos</label>
    <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
      {Object.entries(value.abilityBonuses).map(([key, val]) => (
        <div key={key}>
          <label className="text-sm font-bold uppercase">{key}</label>
          <input
            type="number"
            value={val}
            onChange={(e) =>
              updateField(
                "abilityBonuses",
                key,
                Number.isNaN(parseInt(e.target.value))
                  ? 0
                  : parseInt(e.target.value)
              )
            }
            className="w-full border border-oak rounded px-2 py-1"
          />
          <p className="text-sm text-gray-600">Mod: {val >= 0 ? `+${val}` : val}</p>
        </div>
      ))}
    </div>
  </div>

  <div>
    <div className="flex justify-between items-center mb-2">
      <label className="font-semibold">Rasgos</label>
      <button
        onClick={addTrait}
        className="bg-indigo-900 text-parchment px-2 py-1 text-sm rounded hover:bg-indigo-800"
      >
        ➕ Añadir Rasgo
      </button>
    </div>

    {value.traits.map((trait, i) => (
      <div key={i} className="border border-oak p-3 rounded mb-3 space-y-2 bg-white">
        <div className="flex justify-between items-center">
          <input
            value={trait.nombre}
            onChange={(e) => updateTrait(i, e.target.value)}
            className="font-bold border border-oak rounded px-2 py-1 w-full mr-2"
            placeholder="Nombre del Rasgo"
          />
          <button
            onClick={() => removeTrait(i)}
            className="text-red-600 text-lg font-bold"
            aria-label="Eliminar rasgo"
            title="Eliminar rasgo"
          >
            ✖
          </button>
        </div>

        {trait.descripciones.map((desc, j) => (
          <div key={j} className="flex gap-2 items-center">
            <input
              type="number"
              min={1}
              value={desc.nivel}
              onChange={(e) =>
                updateTraitDesc(i, j, "nivel", e.target.value)
              }
              className="w-20 border border-oak rounded px-2 py-1"
              placeholder="Nvl"
            />
            <input
              value={desc.texto}
              onChange={(e) =>
                updateTraitDesc(i, j, "texto", e.target.value)
              }
              className="flex-1 border border-oak rounded px-2 py-1"
              placeholder="Descripción"
            />
            <button
              onClick={() => removeTraitDesc(i, j)}
              className="text-red-600 font-bold text-xl"
              aria-label="Eliminar descripción"
              title="Eliminar descripción"
            >
              ✖
            </button>
          </div>
        ))}
        <button
          onClick={() => addTraitDesc(i)}
          className="text-sm text-parchment bg-gold px-2 py-1 rounded"
        >
          ➕ Añadir Descripción
        </button>
      </div>
    ))}
  </div>

  <div className="flex justify-end">
    <button
      onClick={handleNext}
      className={`px-4 py-2 rounded font-bold ${
        isNameValid
          ? "bg-gold text-parchment hover:bg-gold/90"
          : "bg-gray-300 text-gray-600 cursor-not-allowed"
      }`}
      disabled={!isNameValid}
    >
      Siguiente →
    </button>
  </div>
</div>
);
}