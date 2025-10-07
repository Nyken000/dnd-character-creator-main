import { useState } from "react";
import type {
  BackgroundFeature,
  EquipmentBlock,
  EquipmentItem,
} from "../../firebase/background";

type FeatureDescription = {
  level: number;
  text: string;
};

type Props = {
  value: {
    name: string;
    gold: number;
    features: BackgroundFeature[];
    equipmentOptions: EquipmentBlock[];
  };
  onChange: (val: Partial<Props["value"]>) => void;
  onNext: () => void;
};

const munitionTypes = [
  "Flechas",
  "Virolas",
  "Balas de honda",
  "Agujas",
  "Munición de fuego",
];

export default function BackgroundStep1({ value, onChange, onNext }: Props) {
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

  // Funciones para características
  const handleFeatureChange = (index: number, field: keyof BackgroundFeature, val: any) => {
    const updated = [...value.features];
    updated[index] = {
      ...updated[index],
      [field]: val,
    };
    onChange({ features: updated });
  };

  const handleDescriptionChange = (featureIndex: number, descIndex: number, field: keyof FeatureDescription, val: string) => {
    const features = [...value.features];
    const descs = [...features[featureIndex].descriptions];
    descs[descIndex] = {
      ...descs[descIndex],
      [field]: field === "level" ? parseInt(val) || 1 : val,
    };
    features[featureIndex].descriptions = descs;
    onChange({ features });
  };

  const addFeature = () => {
    onChange({
      features: [
        ...value.features,
        {
          name: "",
          descriptions: [{ level: 1, text: "" }],
        },
      ],
    });
  };

  const removeFeature = (index: number) => {
    const updated = [...value.features];
    updated.splice(index, 1);
    onChange({ features: updated });
  };

  const addDescription = (index: number) => {
    const updated = [...value.features];
    updated[index].descriptions.push({ level: 1, text: "" });
    onChange({ features: updated });
  };

  const removeDescription = (featureIndex: number, descIndex: number) => {
    const updated = [...value.features];
    updated[featureIndex].descriptions.splice(descIndex, 1);
    onChange({ features: updated });
  };

  // Funciones para equipamiento
  const addBlock = () => {
    onChange({
      equipmentOptions: [
        ...value.equipmentOptions,
        {
          cantidadAEligir: 1,
          opciones: [],
        },
      ],
    });
  };

  const removeBlock = (i: number) => {
    const updated = [...value.equipmentOptions];
    updated.splice(i, 1);
    onChange({ equipmentOptions: updated });
  };

  const addItem = (blockIndex: number) => {
    const updated = [...value.equipmentOptions];
    updated[blockIndex].opciones.push({ name: "", isMunition: false });
    onChange({ equipmentOptions: updated });
  };

  const removeItem = (blockIndex: number, itemIndex: number) => {
    const updated = [...value.equipmentOptions];
    updated[blockIndex].opciones.splice(itemIndex, 1);
    onChange({ equipmentOptions: updated });
  };

  const updateItem = (
    blockIndex: number,
    itemIndex: number,
    field: keyof EquipmentItem,
    val: string | boolean
  ) => {
    const updated = [...value.equipmentOptions];
    const current = updated[blockIndex].opciones[itemIndex] || ({} as EquipmentItem);

    const next: EquipmentItem = {
      name: current.name ?? "",
      isMunition: !!current.isMunition,
      munitionType: current.munitionType,
      [field]: val as any,
    } as EquipmentItem;

    // Si se desmarca "Es munición", limpiamos el tipo
    if (field === "isMunition" && !val) {
      delete (next as any).munitionType;
    }

    updated[blockIndex].opciones[itemIndex] = next;
    onChange({ equipmentOptions: updated });
  };

  return (
    <div className="bg-white border border-gold rounded-xl p-6 space-y-6">
      <h2 className="text-2xl font-bold text-red">📜 Información del Trasfondo</h2>

      {/* Nombre y Oro */}
      <div className="space-y-2">
        <label className="block font-semibold" htmlFor="bg-name">
          Nombre <span className="text-red-600">*</span>
        </label>
        <input
          id="bg-name"
          className={`border px-3 py-1 rounded w-full ${
            touchedName && !isNameValid ? "border-red-600" : "border-oak"
          }`}
          value={value.name}
          onChange={(e) => onChange({ name: e.target.value })}
          onBlur={() => setTouchedName(true)}
          required
          aria-required="true"
          aria-invalid={touchedName && !isNameValid}
          aria-describedby={!isNameValid && touchedName ? "bg-name-error" : undefined}
          placeholder="Ej.: Artesano de la Liga"
        />
        {touchedName && !isNameValid && (
          <p id="bg-name-error" className="text-sm text-red-600">
            El nombre del trasfondo es obligatorio.
          </p>
        )}
      </div>

      <div className="space-y-2">
        <label className="block font-semibold">Piezas de oro iniciales</label>
        <input
          type="number"
          className="border px-3 py-1 rounded w-32 border-oak"
          value={value.gold}
          onChange={(e) => onChange({ gold: parseInt(e.target.value) || 0 })}
          min={0}
        />
      </div>

      {/* Características */}
      <div className="space-y-4">
        <h3 className="font-semibold text-lg">🧬 Características</h3>
        {value.features.map((feature, i) => (
          <div key={i} className="bg-parchment border border-oak rounded p-4 space-y-2">
            <input
              placeholder="Nombre de la característica"
              value={feature.name}
              onChange={(e) => handleFeatureChange(i, "name", e.target.value)}
              className="w-full border px-2 py-1 rounded border-oak"
            />
            {feature.descriptions.map((desc, j) => (
              <div key={j} className="flex gap-2 items-center">
                <input
                  type="number"
                  min={1}
                  value={desc.level}
                  onChange={(e) => handleDescriptionChange(i, j, "level", e.target.value)}
                  className="w-16 border px-2 py-1 rounded border-oak"
                  placeholder="Nvl"
                />
                <input
                  value={desc.text}
                  onChange={(e) => handleDescriptionChange(i, j, "text", e.target.value)}
                  className="flex-1 border px-2 py-1 rounded border-oak"
                  placeholder="Descripción"
                />
                <button onClick={() => removeDescription(i, j)} className="text-red-600 text-sm">✖</button>
              </div>
            ))}
            <button onClick={() => addDescription(i)} className="text-indigo-800 text-sm">➕ Añadir descripción</button>
            <button onClick={() => removeFeature(i)} className="text-red-600 text-sm">✖ Eliminar característica</button>
          </div>
        ))}
        <button onClick={addFeature} className="bg-indigo-900 text-parchment px-3 py-1 rounded hover:bg-indigo-800">
          ➕ Agregar Característica
        </button>
      </div>

      {/* Equipamiento */}
      <div className="space-y-4 pt-6">
        <h3 className="font-semibold text-lg">🧳 Equipamiento Inicial</h3>
        {value.equipmentOptions.map((block, i) => (
          <div key={i} className="border border-oak rounded p-4 bg-parchment space-y-2">
            <label className="font-semibold">Cantidad a elegir</label>
            <input
              type="number"
              min={1}
              className="w-24 border px-2 py-1 rounded border-oak"
              value={block.cantidadAEligir}
              onChange={(e) => {
                const updated = [...value.equipmentOptions];
                updated[i].cantidadAEligir = parseInt(e.target.value) || 1;
                onChange({ equipmentOptions: updated });
              }}
            />

            {block.opciones.map((item, j) => (
              <div key={j} className="border border-oak rounded p-2 space-y-1 bg-white">
                <input
                  placeholder="Nombre del ítem"
                  className="w-full border px-2 py-1 rounded border-oak"
                  value={item.name}
                  onChange={(e) => updateItem(i, j, "name", e.target.value)}
                />

                <label className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={!!item.isMunition}
                    onChange={(e) => updateItem(i, j, "isMunition", e.target.checked)}
                  />
                  ¿Es munición?
                </label>

                {!!item.isMunition && (
                  <select
                    className="w-full border px-2 py-1 rounded border-oak"
                    value={item.munitionType || ""}
                    onChange={(e) => updateItem(i, j, "munitionType", e.target.value)}
                  >
                    <option value="">Selecciona tipo de munición</option>
                    {munitionTypes.map((m) => (
                      <option key={m} value={m}>{m}</option>
                    ))}
                  </select>
                )}
                <button
                  onClick={() => removeItem(i, j)}
                  className="text-red-600 text-sm mt-1"
                >
                  ✖ Eliminar ítem
                </button>
              </div>
            ))}

            <button
              onClick={() => addItem(i)}
              className="text-sm text-indigo-900"
            >
              ➕ Añadir ítem
            </button>
            <button
              onClick={() => removeBlock(i)}
              className="text-red-600 text-sm mt-1"
            >
              ✖ Eliminar bloque
            </button>
          </div>
        ))}

        <button
          onClick={addBlock}
          className="bg-indigo-900 text-parchment px-3 py-1 rounded hover:bg-indigo-800"
        >
          ➕ Añadir Bloque de Equipamiento
        </button>
      </div>

      <div className="flex justify-end pt-6">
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
