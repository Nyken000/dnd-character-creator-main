import { useState } from "react";
import type { CustomClass } from "./ClassBasicInfoForm";

type Props = {
  value: Pick<
    CustomClass,
    | "languages"
    | "skillProficiencies"
    | "armorProficiencies"
    | "weaponProficiencies"
    | "toolProficiencies"
  >;
  onChange: (data: Partial<CustomClass>) => void;
  retroceder: () => void;
  onNext: () => void;
};

export default function StepCompetencias({
  value,
  onChange,
  retroceder,
  onNext,
}: Props) {
  const [newLanguage, setNewLanguage] = useState("");
  const [languageLevel, setLanguageLevel] = useState(1);

  const addLanguage = (entry: { name: string; level: number }) => {
    onChange({ languages: [...value.languages, entry] });
  };
  const addSkillProficiency = (entry: any) => {
    onChange({ skillProficiencies: [...value.skillProficiencies, entry] });
  };
  const addArmorProficiency = (entry: any) => {
    onChange({ armorProficiencies: [...value.armorProficiencies, entry] });
  };
  const addWeaponProficiency = (entry: any) => {
    onChange({ weaponProficiencies: [...value.weaponProficiencies, entry] });
  };
  const addToolProficiency = (entry: any) => {
    onChange({ toolProficiencies: [...value.toolProficiencies, entry] });
  };

  return (
    <section className="border border-oak bg-parchment p-6 rounded-xl space-y-10">
      <h2 className="text-3xl font-bold text-red">📘 Competencias</h2>

      {/* Idiomas */}
      <div>
        <h3 className="text-xl font-bold text-oak">🌐 Idiomas</h3>
        <div className="flex gap-2 mt-2">
          <input
            type="number"
            min={1}
            value={languageLevel}
            onChange={(e) => setLanguageLevel(parseInt(e.target.value))}
            className="input w-16"
            placeholder="Nvl"
          />
          <input
            type="text"
            value={newLanguage}
            onChange={(e) => setNewLanguage(e.target.value)}
            className="input flex-1"
            placeholder="Nombre del idioma"
          />
          <button
            onClick={() => {
              if (newLanguage.trim()) {
                addLanguage({ name: newLanguage.trim(), level: languageLevel });
                setNewLanguage("");
              }
            }}
            className="text-purple-700 text-2xl"
          >
            ＋
          </button>
        </div>
        <div className="mt-2 space-y-1">
          {value.languages.map((lang, idx) => (
            <div
              key={idx}
              className="flex justify-between items-center text-sm border-b border-oak pb-1"
            >
              <span className="text-oak">
                Nivel {lang.level} - {lang.name}
              </span>
              <button
                className="text-red-600 font-bold"
                onClick={() => {
                  const updated = [...value.languages];
                  updated.splice(idx, 1);
                  onChange({ languages: updated });
                }}
              >
                ✖
              </button>
            </div>
          ))}
        </div>
      </div>

      <SkillProficiencyBlock
        value={value}
        onAdd={addSkillProficiency}
        onChange={onChange}
      />
      <ArmorProficiencyBlock
        value={value}
        onAdd={addArmorProficiency}
        onChange={onChange}
      />
      <WeaponProficiencyBlock
        value={value}
        onAdd={addWeaponProficiency}
        onChange={onChange}
      />
      <ToolProficiencyBlock
        value={value}
        onAdd={addToolProficiency}
        onChange={onChange}
      />

      <div className="flex justify-between pt-6">
        <button
          onClick={retroceder}
          className="px-6 py-2 rounded-lg bg-gold text-burgundy font-bold hover:bg-gold/80"
        >
          ← Volver
        </button>
        <button
          onClick={onNext}
          className="px-6 py-2 rounded-lg bg-gold text-burgundy font-bold hover:bg-gold/80"
        >
          Continuar →
        </button>
      </div>
    </section>
  );
}

function SkillProficiencyBlock({ onAdd, value, onChange }: any) {
  const [level, setLevel] = useState(1);
  const [skill, setSkill] = useState("");
  const [proficiency, setProficiency] = useState("Completo");

  // Lista completa de habilidades de DnD 5e (ES)
  const skills: string[] = [
    "Acrobacias",          // Acrobatics (DEX)
    "Trato con Animales",  // Animal Handling (WIS)
    "Arcanos",             // Arcana (INT)
    "Atletismo",           // Athletics (STR)
    "Engaño",              // Deception (CHA)
    "Historia",            // History (INT)
    "Perspicacia",         // Insight (WIS)
    "Intimidación",        // Intimidation (CHA)
    "Investigación",       // Investigation (INT)
    "Medicina",            // Medicine (WIS)
    "Naturaleza",          // Nature (INT)
    "Percepción",          // Perception (WIS)
    "Interpretación",      // Performance (CHA)
    "Persuasión",          // Persuasion (CHA)
    "Religión",            // Religion (INT)
    "Juego de Manos",      // Sleight of Hand (DEX)
    "Sigilo",              // Stealth (DEX)
    "Supervivencia"        // Survival (WIS)
  ];

  // Filtrar las habilidades ya añadidas para no permitir duplicados
  const selectedSkills = value.skillProficiencies.map((s: any) => s.name);
  const availableSkills = skills.filter((s) => !selectedSkills.includes(s));

  return (
    <div>
      <h3 className="text-xl font-bold text-oak">🧠 Habilidades</h3>
      <div className="flex gap-2 mt-2">
        <input
          type="number"
          min={1}
          value={level}
          onChange={(e) => setLevel(parseInt(e.target.value))}
          className="input w-16"
          placeholder="Nvl"
        />
        <select
          value={skill}
          onChange={(e) => setSkill(e.target.value)}
          className="input"
        >
          <option value="">-- Habilidad --</option>
          {availableSkills.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
        <select
          value={proficiency}
          onChange={(e) => setProficiency(e.target.value)}
          className="input"
        >
          <option value="Completo">Completo</option>
          <option value="Experto">Experto</option>
        </select>
        <button
          onClick={() => {
            if (skill) {
              onAdd({ name: skill, level, proficiency });
              setSkill("");
            }
          }}
          className="text-purple-700 text-2xl"
        >
          ＋
        </button>
      </div>
      <div className="mt-2 space-y-1">
        {value.skillProficiencies.map((s: any, idx: number) => (
          <div
            key={idx}
            className="flex justify-between items-center text-sm border-b border-oak pb-1"
          >
            <span className="text-oak">
              Nivel {s.level} - {s.name} ({s.proficiency})
            </span>
            <button
              className="text-red-600 font-bold"
              onClick={() => {
                const updated = [...value.skillProficiencies];
                updated.splice(idx, 1);
                onChange({ skillProficiencies: updated });
              }}
            >
              ✖
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

function ArmorProficiencyBlock({ onAdd, value, onChange }: any) {
  const [level, setLevel] = useState(1);
  const [armorType, setArmorType] = useState("");
  const options = ["Ligero", "Mediano", "Pesado", "Escudo"];

  return (
    <div>
      <h3 className="text-xl font-bold text-oak">🛡️ Armaduras</h3>
      <div className="flex gap-2 mt-2">
        <input
          type="number"
          min={1}
          value={level}
          onChange={(e) => setLevel(parseInt(e.target.value))}
          className="input w-16"
          placeholder="Nvl"
        />
        <select
          value={armorType}
          onChange={(e) => setArmorType(e.target.value)}
          className="input"
        >
          <option value="">-- Tipo de armadura --</option>
          {options.map((t) => (
            <option key={t}>{t}</option>
          ))}
        </select>
        <button
          onClick={() => {
            if (armorType) {
              onAdd({ type: armorType, level });
              setArmorType("");
            }
          }}
          className="text-purple-700 text-2xl"
        >
          ＋
        </button>
      </div>
      <div className="mt-2 space-y-1">
        {value.armorProficiencies.map((a: any, idx: number) => (
          <div
            key={idx}
            className="flex justify-between items-center text-sm border-b border-oak pb-1"
          >
            <span className="text-oak">
              Nivel {a.level} - {a.type}
            </span>
            <button
              className="text-red-600 font-bold"
              onClick={() => {
                const updated = [...value.armorProficiencies];
                updated.splice(idx, 1);
                onChange({ armorProficiencies: updated });
              }}
            >
              ✖
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

function WeaponProficiencyBlock({ onAdd, value, onChange }: any) {
  const [level, setLevel] = useState(1);
  const [weaponType, setWeaponType] = useState("");
  const options = ["Todas las simples", "Todas las marciales", "Añadir específica"];

  return (
    <div>
      <h3 className="text-xl font-bold text-oak">⚔️ Armas</h3>
      <div className="flex gap-2 mt-2">
        <input
          type="number"
          min={1}
          value={level}
          onChange={(e) => setLevel(parseInt(e.target.value))}
          className="input w-16"
          placeholder="Nvl"
        />
        <select
          value={weaponType}
          onChange={(e) => setWeaponType(e.target.value)}
          className="input"
        >
          <option value="">-- Tipo de arma --</option>
          {options.map((t) => (
            <option key={t}>{t}</option>
          ))}
        </select>
        <button
          onClick={() => {
            if (weaponType) {
              onAdd({ type: weaponType, level });
              if (weaponType === "Añadir específica")
                alert(
                  "Pronto disponible. Esta opción estará conectada a la base de datos de armas."
                );
              setWeaponType("");
            }
          }}
          className="text-purple-700 text-2xl"
        >
          ＋
        </button>
      </div>
      <div className="mt-2 space-y-1">
        {value.weaponProficiencies.map((w: any, idx: number) => (
          <div
            key={idx}
            className="flex justify-between items-center text-sm border-b border-oak pb-1"
          >
            <span className="text-oak">
              Nivel {w.level} - {w.type}
            </span>
            <button
              className="text-red-600 font-bold"
              onClick={() => {
                const updated = [...value.weaponProficiencies];
                updated.splice(idx, 1);
                onChange({ weaponProficiencies: updated });
              }}
            >
              ✖
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

function ToolProficiencyBlock({ onAdd, value, onChange }: any) {
  const [toolName, setToolName] = useState("");
  const [level, setLevel] = useState(1);

  return (
    <div>
      <h3 className="text-xl font-bold text-oak">🧰 Herramientas</h3>
      <div className="flex gap-2 mt-2">
        <input
          type="number"
          min={1}
          value={level}
          onChange={(e) => setLevel(parseInt(e.target.value))}
          className="input w-16"
          placeholder="Nvl"
        />
        <input
          type="text"
          value={toolName}
          onChange={(e) => setToolName(e.target.value)}
          className="input flex-1"
          placeholder="Nombre de la herramienta"
        />
        <button
          onClick={() => {
            if (toolName.trim()) {
              onAdd({ name: toolName.trim(), level });
              setToolName("");
            }
          }}
          className="text-purple-700 text-2xl"
        >
          ＋
        </button>
      </div>
      <div className="mt-2 space-y-1">
        {value.toolProficiencies.map((t: any, idx: number) => (
          <div
            key={idx}
            className="flex justify-between items-center text-sm border-b border-oak pb-1"
          >
            <span className="text-oak">
              Nivel {t.level} - {t.name}
            </span>
            <button
              className="text-red-600 font-bold"
              onClick={() => {
                const updated = [...value.toolProficiencies];
                updated.splice(idx, 1);
                onChange({ toolProficiencies: updated });
              }}
            >
              ✖
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
