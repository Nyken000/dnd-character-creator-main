import React, { useState } from "react";

// --- Tipos para reglas avanzadas de SpecialAbility ---
export interface SubRule {
  sign: "+" | "-";
  key: string;
  multiplier: number;
}

export interface AdvancedRule {
  level: number;
  aggregator: "Max of" | "Min of";
  subRules: SubRule[];
}

export interface SpecialAbility {
  name: string;
  associatedValueName: string;
  mode: "basic" | "advanced";
  maxPerLevel: { level: number; quantity: number; modifier?: number }[];
  advancedRules: AdvancedRule[];
}

export interface SelectableFeatureSet {
  name: string;
  reselectionAllowed: boolean;
  maxPerLevel: { level: number; quantity: number; modifier?: number }[];
  features?: {
    level: number;
    name: string;
    descriptions: { level: number; text: string }[];
  }[];
}

export type CasterProgression = "Full" | "Half" | "Third" | "Zero" | "AsParent" | "Custom";
export type AbilityAttribute = "STR" | "DEX" | "CON" | "INT" | "WIS" | "CHA";
export type SourceType = "Official" | "Homebrew";

export interface CustomClass {
  // Identidad y fuente
  name: string;
  sourceType: SourceType;
  homebrewAuthor?: string;

  // Atributos básicos
  hitDice: string;
  hitMod: string;
  extraHpMod: string;
  baseAC: number;
  acMod: string;
  unarmoredDefense: string;
  savingThrows: string[];

  // Rasgos
  features: {
    level: number;
    name: string;
    descriptions: string[];
  }[];

  // Conjuros
  hasCompanion: boolean;
  spellsByLevel: {
    level: number;
    description: string;
    spellId?: string;
  }[];

  // Habilidades especiales y sets seleccionables
  specialAbilities: SpecialAbility[];
  selectableFeatureSets: SelectableFeatureSet[];
  casterProgression: CasterProgression;
  spellcastingAbility: AbilityAttribute;

  // Paso equipamiento/habilidades
  ataquesPorAccion: { level: number; value: number }[];
  habilidadesAEleccion: { quantity: number; options: string[] }[];
  equipamientoAEleccion: {
    quantity: number;
    options: {
      name: string;
      amount: number;
      usesAmmo: boolean;
      ammoType?: string;
    }[];
  }[];

  // Competencias
  languages: { name: string; level: number }[];
  skillProficiencies: { name: string; level: number; proficiency: string }[];
  armorProficiencies: { type: string; level: number }[];
  weaponProficiencies: { type: string; level: number }[];
  toolProficiencies: { name: string; level: number }[];

  // Arquetipos/subtipos
  archetypeSelectionLevel: number;
  subtypeSelectionLevel: number;
  archetypes: CustomClass[];
  subtypes: CustomClass[];
}

interface Props {
  newClass: CustomClass;
  setNewClass: (data: CustomClass) => void;
  onNext: () => void;
  isSubEntity?: boolean;
}

const atributos = ["STR", "DEX", "CON", "INT", "WIS", "CHA"] as AbilityAttribute[];
const dadosGolpe = ["d4", "d6", "d8", "d10", "d12", "d20"];
const modAtributosObligatorio = atributos;
const modAtributosOpcional = ["None", ...atributos];
const defensaDesarmada = ["None", ...atributos];

export default function ClassBasicInfoForm({ newClass, setNewClass, onNext, isSubEntity }: Props) {
  const [nameTouched, setNameTouched] = useState(false);

  const toggleSavingThrow = (attr: AbilityAttribute) => {
    const actuales = newClass.savingThrows || [];
    setNewClass({
      ...newClass,
      savingThrows: actuales.includes(attr) ? actuales.filter((a) => a !== attr) : [...actuales, attr],
    });
  };

  const handleSourceTypeChange = (value: SourceType) => {
    setNewClass({
      ...newClass,
      sourceType: value,
      homebrewAuthor: value === "Homebrew" ? (newClass.homebrewAuthor ?? "") : "",
    });
  };

  const isNameValid = (newClass.name ?? "").trim().length > 0;

  const handleContinue = () => {
    if (!isNameValid) {
      setNameTouched(true);
      return;
    }
    onNext();
  };

  return (
    <div className="font-medieval text-oak bg-parchment p-6 rounded-xl shadow-lg border border-oak max-w-2xl mx-auto space-y-6">
      {!isSubEntity && <h2 className="text-3xl text-red font-bold mb-4">📜 Crear Clase Personalizada</h2>}
      {/* Nombre */}
      <div>
        <label className="block font-semibold mb-1">🏷️ Nombre <span className="text-red-700">*</span></label>
        <input
          type="text"
          className={`w-full px-4 py-2 rounded border bg-white text-parchmentText outline-none transition
            ${!isNameValid && nameTouched ? "border-red-700 ring-1 ring-red-700" : "border-oak focus:ring-1 focus:ring-oak"}
          `}
          value={newClass.name ?? ""}
          onChange={(e) => setNewClass({ ...newClass, name: e.target.value })}
          onBlur={() => setNameTouched(true)}
          aria-invalid={!isNameValid && nameTouched}
          aria-describedby={!isNameValid && nameTouched ? "error-nombre" : undefined}
          placeholder="Ej: Caballero Arcano"
        />
        {!isNameValid && nameTouched && (
          <p id="error-nombre" className="mt-1 text-sm text-red-700">Debes ingresar un nombre para continuar.</p>
        )}
      </div>

      {/* Fuente (Official/Homebrew) y Autor */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block font-semibold mb-1">📚 Fuente</label>
          <select
            className="w-full px-3 py-2 rounded border border-oak bg-parchment text-parchmentText"
            value={newClass.sourceType ?? "Homebrew"}
            onChange={(e) => handleSourceTypeChange(e.target.value as SourceType)}
          >
            <option value="Homebrew">Homebrew</option>
            <option value="Official">Oficial</option>
          </select>
        </div>
        {(newClass.sourceType ?? "Homebrew") === "Homebrew" && (
          <div>
            <label className="block font-semibold mb-1">👤 Autor (Homebrew)</label>
            <input
              type="text"
              placeholder="Ej: Juan Pérez / @usuario"
              className="w-full px-4 py-2 rounded border border-oak bg-white text-parchmentText"
              value={newClass.homebrewAuthor ?? ""}
              onChange={(e) => setNewClass({ ...newClass, homebrewAuthor: e.target.value })}
            />
          </div>
        )}
      </div>

      {!isSubEntity && (
        <div>
          <label className="block font-semibold mb-1">💢 Dado de Golpe</label>
          <select
            className="w-full px-3 py-2 rounded border border-oak bg-parchment text-parchmentText"
            value={newClass.hitDice}
            onChange={(e) => setNewClass({ ...newClass, hitDice: e.target.value })}
          >
            {dadosGolpe.map((d) => (
              <option key={d}>{d}</option>
            ))}
          </select>
        </div>
      )}

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block font-semibold mb-1">❤️ Mod. de PG</label>
          <select
            className="w-full px-3 py-2 rounded border border-oak bg-parchment text-parchmentText"
            value={newClass.hitMod}
            onChange={(e) => setNewClass({ ...newClass, hitMod: e.target.value })}
          >
            {modAtributosObligatorio.map((a) => (
              <option key={a}>{a}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block font-semibold mb-1">➕ Mod. PG Adicional</label>
          <select
            className="w-full px-3 py-2 rounded border border-oak bg-parchment text-parchmentText"
            value={newClass.extraHpMod}
            onChange={(e) => setNewClass({ ...newClass, extraHpMod: e.target.value })}
          >
            {modAtributosOpcional.map((a) => (
              <option key={a}>{a}</option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label className="block font-semibold mb-1">🛡️ Clase de Armadura Base</label>
        <input
          type="number"
          className="w-full px-4 py-2 rounded border border-oak bg-white text-parchmentText"
          value={newClass.baseAC}
          onChange={(e) => setNewClass({ ...newClass, baseAC: parseInt(e.target.value) || 10 })}
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block font-semibold mb-1">🎯 Modificador de CA</label>
          <select
            className="w-full px-3 py-2 rounded border border-oak bg-parchment text-parchmentText"
            value={newClass.acMod}
            onChange={(e) => setNewClass({ ...newClass, acMod: e.target.value })}
          >
            {modAtributosObligatorio.map((a) => (
              <option key={a}>{a}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block font-semibold mb-1">🧘 Defensa Desarmada</label>
          <select
            className="w-full px-3 py-2 rounded border border-oak bg-parchment text-parchmentText"
            value={newClass.unarmoredDefense}
            onChange={(e) => setNewClass({ ...newClass, unarmoredDefense: e.target.value })}
          >
            {defensaDesarmada.map((a) => (
              <option key={a}>{a}</option>
            ))}
          </select>
        </div>
      </div>

      {!isSubEntity && (
        <div>
          <label className="block font-semibold mb-2">🛡️ Tiradas de Salvación Competentes</label>
          <div className="flex flex-wrap gap-3">
            {atributos.map((attr) => (
              <button
                key={attr}
                type="button"
                onClick={() => toggleSavingThrow(attr)}
                className={`px-4 py-2 rounded border-2 font-semibold transition text-sm ${
                  newClass.savingThrows.includes(attr)
                    ? "bg-gold text-burgundy border-burgundy shadow-md"
                    : "bg-parchment text-oak border-oak hover:bg-oak/10"
                }`}
              >
                {attr}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="flex justify-end pt-4">
        <button
          className={`px-6 py-2 rounded-lg font-bold transition
            ${isNameValid ? "bg-gold text-burgundy hover:bg-gold/80" : "bg-oak/20 text-oak/60 cursor-not-allowed"}
          `}
          onClick={handleContinue}
          disabled={!isNameValid}
          aria-disabled={!isNameValid}
          title={!isNameValid ? "Ingresa un nombre para continuar" : "Continuar"}
        >
          Continuar →
        </button>
      </div>
    </div>
  );
}
