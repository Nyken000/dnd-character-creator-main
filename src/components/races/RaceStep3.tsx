import { useState } from "react";

type Props = {
  value: {
    languages: { name: string; level: number }[];
    skillProficiencies: any[];
    armorProficiencies: any[];
    weaponProficiencies: any[];
    toolProficiencies: any[];
  };
  onChange: (data: Partial<Props["value"]>) => void;
  retroceder: () => void;
  onNext: () => void;
};

export default function RaceStep3({ value, onChange, retroceder, onNext }: Props) {
  const [newLanguage, setNewLanguage] = useState("");
  const [languageLevel, setLanguageLevel] = useState(1);

  const addEntry = (field: keyof Props["value"], entry: any) => {
    onChange({ [field]: [...value[field], entry] });
  };

  return (
    <div className="bg-white border border-gold rounded-xl p-6 space-y-6">
      <h2 className="text-2xl font-bold text-red">📘 Competencias Raciales</h2>

      {/* Idiomas */}
      <div>
        <h3 className="text-xl font-bold text-oak">🌐 Idiomas</h3>
        <div className="flex gap-2 mt-2">
          <input
            type="number"
            min={1}
            value={languageLevel}
            onChange={(e) => setLanguageLevel(parseInt(e.target.value))}
            className="border rounded px-2 py-1 w-16"
            placeholder="Nvl"
          />
          <input
            type="text"
            value={newLanguage}
            onChange={(e) => setNewLanguage(e.target.value)}
            className="border rounded px-2 py-1 flex-1"
            placeholder="Idioma"
          />
          <button
            onClick={() => {
              if (newLanguage.trim()) {
                addEntry("languages", { name: newLanguage.trim(), level: languageLevel });
                setNewLanguage("");
              }
            }}
            className="text-purple-700 text-2xl"
          >
            ＋
          </button>
        </div>
        <div className="mt-2 space-y-1">
          {value.languages.map((lang, i) => (
            <div key={i} className="flex justify-between items-center text-sm border-b border-oak pb-1">
              <span className="text-oak">Nivel {lang.level} - {lang.name}</span>
              <button
                onClick={() => {
                  const updated = [...value.languages];
                  updated.splice(i, 1);
                  onChange({ languages: updated });
                }}
                className="text-red-600 font-bold"
              >✖</button>
            </div>
          ))}
        </div>
      </div>

      <SkillBlock value={value} onChange={onChange} />
      <ArmorBlock value={value} onChange={onChange} />
      <WeaponBlock value={value} onChange={onChange} />
      <ToolBlock value={value} onChange={onChange} />

      <div className="flex justify-between pt-6">
        <button onClick={retroceder} className="bg-oak text-parchment px-4 py-2 rounded">← Volver</button>
        <button onClick={onNext} className="bg-gold text-parchment px-4 py-2 rounded">Continuar →</button>
      </div>
    </div>
  );
}

function SkillBlock({ value, onChange }: any) {
  const [level, setLevel] = useState(1);
  const [skill, setSkill] = useState("");
  const [proficiency, setProficiency] = useState("Completo");
  const skills = ["Percepción", "Sigilo", "Supervivencia", "Atletismo", "Engaño"];

  return (
    <div>
      <h3 className="text-xl font-bold text-oak">🧠 Habilidades</h3>
      <div className="flex gap-2 mt-2">
        <input type="number" min={1} value={level} onChange={(e) => setLevel(parseInt(e.target.value))} className="border rounded px-2 py-1 w-16" />
        <select value={skill} onChange={(e) => setSkill(e.target.value)} className="border rounded px-2 py-1">
          <option value="">-- Habilidad --</option>
          {skills.map((s) => <option key={s}>{s}</option>)}
        </select>
        <select value={proficiency} onChange={(e) => setProficiency(e.target.value)} className="border rounded px-2 py-1">
          <option value="Completo">Completo</option>
          <option value="Experto">Experto</option>
        </select>
        <button onClick={() => {
          if (skill) {
            onChange({
              skillProficiencies: [...value.skillProficiencies, { name: skill, level, proficiency }]
            });
            setSkill("");
          }
        }} className="text-purple-700 text-2xl">＋</button>
      </div>
      <div className="mt-2 space-y-1">
        {value.skillProficiencies.map((s: any, i: number) => (
          <div key={i} className="flex justify-between items-center text-sm border-b border-oak pb-1">
            <span className="text-oak">Nivel {s.level} - {s.name} ({s.proficiency})</span>
            <button onClick={() => {
              const updated = [...value.skillProficiencies];
              updated.splice(i, 1);
              onChange({ skillProficiencies: updated });
            }} className="text-red-600 font-bold">✖</button>
          </div>
        ))}
      </div>
    </div>
  );
}

function ArmorBlock({ value, onChange }: any) {
  const [level, setLevel] = useState(1);
  const [type, setType] = useState("");
  const options = ["Ligero", "Mediano", "Pesado", "Escudo"];

  return (
    <div>
      <h3 className="text-xl font-bold text-oak">🛡️ Armaduras</h3>
      <div className="flex gap-2 mt-2">
        <input type="number" min={1} value={level} onChange={(e) => setLevel(parseInt(e.target.value))} className="border rounded px-2 py-1 w-16" />
        <select value={type} onChange={(e) => setType(e.target.value)} className="border rounded px-2 py-1">
          <option value="">-- Tipo --</option>
          {options.map((t) => <option key={t}>{t}</option>)}
        </select>
        <button onClick={() => {
          if (type) {
            onChange({ armorProficiencies: [...value.armorProficiencies, { type, level }] });
            setType("");
          }
        }} className="text-purple-700 text-2xl">＋</button>
      </div>
      <div className="mt-2 space-y-1">
        {value.armorProficiencies.map((a: any, i: number) => (
          <div key={i} className="flex justify-between items-center text-sm border-b border-oak pb-1">
            <span className="text-oak">Nivel {a.level} - {a.type}</span>
            <button onClick={() => {
              const updated = [...value.armorProficiencies];
              updated.splice(i, 1);
              onChange({ armorProficiencies: updated });
            }} className="text-red-600 font-bold">✖</button>
          </div>
        ))}
      </div>
    </div>
  );
}

function WeaponBlock({ value, onChange }: any) {
  const [level, setLevel] = useState(1);
  const [type, setType] = useState("");
  const options = ["Todas las simples", "Todas las marciales", "Personalizada"];

  return (
    <div>
      <h3 className="text-xl font-bold text-oak">⚔️ Armas</h3>
      <div className="flex gap-2 mt-2">
        <input type="number" min={1} value={level} onChange={(e) => setLevel(parseInt(e.target.value))} className="border rounded px-2 py-1 w-16" />
        <select value={type} onChange={(e) => setType(e.target.value)} className="border rounded px-2 py-1">
          <option value="">-- Tipo --</option>
          {options.map((t) => <option key={t}>{t}</option>)}
        </select>
        <button onClick={() => {
          if (type) {
            onChange({ weaponProficiencies: [...value.weaponProficiencies, { type, level }] });
            setType("");
          }
        }} className="text-purple-700 text-2xl">＋</button>
      </div>
      <div className="mt-2 space-y-1">
        {value.weaponProficiencies.map((w: any, i: number) => (
          <div key={i} className="flex justify-between items-center text-sm border-b border-oak pb-1">
            <span className="text-oak">Nivel {w.level} - {w.type}</span>
            <button onClick={() => {
              const updated = [...value.weaponProficiencies];
              updated.splice(i, 1);
              onChange({ weaponProficiencies: updated });
            }} className="text-red-600 font-bold">✖</button>
          </div>
        ))}
      </div>
    </div>
  );
}

function ToolBlock({ value, onChange }: any) {
  const [level, setLevel] = useState(1);
  const [name, setName] = useState("");

  return (
    <div>
      <h3 className="text-xl font-bold text-oak">🧰 Herramientas</h3>
      <div className="flex gap-2 mt-2">
        <input type="number" min={1} value={level} onChange={(e) => setLevel(parseInt(e.target.value))} className="border rounded px-2 py-1 w-16" />
        <input type="text" value={name} onChange={(e) => setName(e.target.value)} className="border rounded px-2 py-1 flex-1" placeholder="Nombre" />
        <button onClick={() => {
          if (name.trim()) {
            onChange({ toolProficiencies: [...value.toolProficiencies, { name: name.trim(), level }] });
            setName("");
          }
        }} className="text-purple-700 text-2xl">＋</button>
      </div>
      <div className="mt-2 space-y-1">
        {value.toolProficiencies.map((t: any, i: number) => (
          <div key={i} className="flex justify-between items-center text-sm border-b border-oak pb-1">
            <span className="text-oak">Nivel {t.level} - {t.name}</span>
            <button onClick={() => {
              const updated = [...value.toolProficiencies];
              updated.splice(i, 1);
              onChange({ toolProficiencies: updated });
            }} className="text-red-600 font-bold">✖</button>
          </div>
        ))}
      </div>
    </div>
  );
}
