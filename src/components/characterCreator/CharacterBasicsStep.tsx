import { useEffect, useMemo, useState } from "react";
import { getAllRaces } from "../../firebase/race";
import { getAllCustomClasses } from "../../firebase/class";
import type { HpMethod } from "../../utils/dice";
import { computeHP, getDieSides, normalizeAbilityScore } from "../../utils/dice";
import SearchSelect, { type Option } from "../common/SearchSelect";

type AbilityScores = {
  STR: number;
  DEX: number;
  CON: number;
  INT: number;
  WIS: number;
  CHA: number;
};

export type CharacterBasics = {
  name: string;
  raceId: string;
  classId: string;
  subclassId?: string | null; // aquí guardamos el id del ARQUETIPO
  level: number;
  hpMethod: HpMethod;
  hpValue: number;
  abilities: AbilityScores;
};

type Props = {
  value: CharacterBasics;
  onChange: (data: Partial<CharacterBasics>) => void;
  onNext?: () => void;
};

type RaceDoc = { id: string; name?: string; nombre?: string };
type Archetype = { id?: string; name?: string; nombre?: string };
type ClassDoc = {
  id: string;
  name?: string;
  nombre?: string;
  hitDice?: string; // "d10" | "1d10" | etc.

  // Solo usamos ARQUETIPOS como subclases
  archetypes?: Archetype[];

  // Nivel de selección de subclase (posibles claves en tu BD)
  archetypeSelectionLevel?: number;
  archetypeLevel?: number;
  archetypesLevel?: number;
  archetypesUnlockLevel?: number;

  // (ignoramos cualquier "subtype*" y "subclasses")
};

function getDocName(doc: { name?: string; nombre?: string } | undefined): string {
  if (!doc) return "";
  return (doc?.nombre || doc?.name || "").toString();
}

/** Devuelve el nivel en que se elige el ARQUETIPO. */
function getArchetypeUnlockLevel(cls?: Partial<ClassDoc>): number | null {
  if (!cls) return null;
  const candidates = [
    cls.archetypeSelectionLevel,
    cls.archetypeLevel,
    cls.archetypesLevel,
    cls.archetypesUnlockLevel,
  ].filter((n) => typeof n === "number") as number[];
  if (!candidates.length) return null;
  return Math.min(...candidates);
}

export default function CharacterBasicsStep({ value, onChange, onNext }: Props) {
  const [races, setRaces] = useState<RaceDoc[]>([]);
  const [classes, setClasses] = useState<ClassDoc[]>([]);

  const selectedClass = useMemo(
    () => classes.find((c) => c.id === value.classId),
    [classes, value.classId]
  );

  const dieSides = useMemo(() => getDieSides(selectedClass?.hitDice || "d8"), [selectedClass]);

  /** Opciones de subclase = SOLO ARQUETIPOS */
  const archetypeOptions: Option[] = useMemo(() => {
    const list = (selectedClass?.archetypes || []) as Archetype[];
    return list.map((a, idx) => ({
      id: a.id || getDocName(a) || `arquetipo-${idx}`,
      label: getDocName(a) || `Arquetipo ${idx + 1}`,
    }));
  }, [selectedClass]);

  const archetypeUnlockLevel = useMemo(
    () => getArchetypeUnlockLevel(selectedClass || undefined),
    [selectedClass]
  );

  // Mostrar selector SOLO si hay arquetipos y el nivel ya lo permite
  const showArchetypeSelect = useMemo(() => {
    if (!selectedClass) return false;
    if (!archetypeOptions.length) return false;
    const unlock = archetypeUnlockLevel;
    if (unlock == null) return false;
    return value.level >= unlock;
  }, [selectedClass, archetypeOptions, archetypeUnlockLevel, value.level]);

  useEffect(() => {
    (async () => {
      const [r, c] = await Promise.all([getAllRaces(), getAllCustomClasses()]);
      setRaces(r as any);
      setClasses(c as any);
    })();
  }, []);

  // Defaults de habilidades (8) si vienen vacíos
  useEffect(() => {
    const fixed: Partial<CharacterBasics> = {};
    const current = value.abilities || ({} as AbilityScores);
    const keys: (keyof AbilityScores)[] = ["STR", "DEX", "CON", "INT", "WIS", "CHA"];
    let changed = false;
    for (const k of keys) {
      const v = (current as any)[k];
      if (typeof v !== "number") {
        (fixed as any).abilities = { ...(fixed as any).abilities, [k]: 8 };
        changed = true;
      }
    }
    if (changed) onChange(fixed);
  }, [value.abilities, onChange]);

  // Recalcular P. de Golpe cuando cambie método o el dado
  useEffect(() => {
    onChange({ hpValue: computeHP(value.hpMethod, dieSides) });
  }, [value.hpMethod, dieSides]); // eslint-disable-line react-hooks/exhaustive-deps

  const raceOptions: Option[] = useMemo(
    () => races.map((r) => ({ id: r.id, label: getDocName(r) || r.id })),
    [races]
  );
  const classOptions: Option[] = useMemo(
    () => classes.map((c) => ({ id: c.id, label: getDocName(c) || c.id })),
    [classes]
  );

  const setAbility = (key: keyof AbilityScores, val: string | number) => {
    const n = normalizeAbilityScore(val);
    onChange({ abilities: { ...value.abilities, [key]: n } });
  };

  const canContinue =
    value.name.trim().length > 0 && !!value.raceId && !!value.classId && value.level >= 1;

  return (
    <div className="w-full max-w-3xl mx-auto p-4 text-left">
      <h2 className="text-2xl font-bold mb-4">Character Basics</h2>

      {/* Nombre */}
      <label className="block mb-4">
        <span className="text-sm font-semibold">Nombre de Personaje *</span>
        <input
          type="text"
          value={value.name}
          onChange={(e) => onChange({ name: e.target.value })}
          placeholder="Introduce un nombre"
          className="mt-1 w-full rounded-lg border border-gray-300 bg-white/70 px-3 py-2 outline-none focus:ring-2 focus:ring-purple-500"
          required
        />
      </label>

      {/* Raza + Clase + Nivel */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Raza */}
        <div>
          <span className="text-sm font-semibold">Raza *</span>
          <SearchSelect
            value={value.raceId}
            options={raceOptions}
            onChange={(id) => onChange({ raceId: id })}
            placeholder="Selecciona una raza…"
            className="mt-1"
          />
          <button
            type="button"
            onClick={() => alert("Ver detalles de raza: en desarrollo")}
            className="mt-2 text-purple-600 font-semibold"
          >
            Ver detalles de raza
          </button>
        </div>

        {/* Clase */}
        <div>
          <span className="text-sm font-semibold">Clase *</span>
          <SearchSelect
            value={value.classId}
            options={classOptions}
            onChange={(id) => onChange({ classId: id, subclassId: null })}
            placeholder="Selecciona una clase…"
            className="mt-1"
          />
          <button
            type="button"
            onClick={() => alert("Ver detalles de clase: en desarrollo")}
            className="mt-2 text-purple-600 font-semibold"
          >
            Ver detalles de clase
          </button>
        </div>

        {/* Nivel */}
        <label className="block">
          <span className="text-sm font-semibold">Nivel</span>
          <input
            type="number"
            min={1}
            max={20}
            value={value.level}
            onChange={(e) =>
              onChange({
                level: Math.min(20, Math.max(1, parseInt(e.target.value || "1", 10))),
              })
            }
            className="mt-1 w-full rounded-lg border border-gray-300 bg-white/70 px-3 py-2 outline-none focus:ring-2 focus:ring-purple-500"
          />
        </label>
      </div>

      {/* Subclase = ARQUETIPO (solo si el nivel lo permite) */}
      {showArchetypeSelect && (
        <div className="mt-4">
          <span className="text-sm font-semibold">Subclase (Arquetipo)</span>
          <SearchSelect
            value={value.subclassId || ""}
            options={archetypeOptions}
            onChange={(id) => onChange({ subclassId: id })}
            placeholder="Selecciona un arquetipo…"
            className="mt-1"
          />
        </div>
      )}

      {/* P. de Golpe */}
      <div className="mt-6">
        <div className="flex items-end gap-4">
          <div>
            <div className="text-sm font-semibold">P. de Golpe</div>
            <div className="flex items-center gap-3 mt-2">
              <span className="text-xl font-bold">{value.hpValue}</span>
              <span className="text-sm text-gray-500">dado: d{dieSides}</span>
            </div>
          </div>
          <div className="ml-auto flex gap-2">
            {(["roll", "average", "max"] as HpMethod[]).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => onChange({ hpMethod: m, hpValue: computeHP(m, dieSides) })}
                className={`px-3 py-2 rounded-lg border text-sm ${
                  value.hpMethod === m
                    ? "border-purple-500 bg-purple-600 text-white"
                    : "border-gray-300 bg-white hover:bg-purple-50"
                }`}
                title={m === "roll" ? "Tirada" : m === "average" ? "Media (mitad +1)" : "Máximo"}
              >
                {m === "roll" ? "TIRA" : m === "average" ? "MED." : "MÁX"}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Puntajes de Habilidades */}
      <div className="mt-6">
        <div className="text-lg font-semibold mb-2">Puntajes de Habilidades</div>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {(
            [
              ["FUE", "STR"],
              ["DES", "DEX"],
              ["CON", "CON"],
              ["INT", "INT"],
              ["SAB", "WIS"],
              ["CAR", "CHA"],
            ] as [string, keyof AbilityScores][]
          ).map(([label, key]) => (
            <label key={key} className="block">
              <span className="text-sm font-semibold">{label}</span>
              <input
                type="number"
                min={0}
                max={20}
                value={value.abilities?.[key] ?? 8}
                onChange={(e) => setAbility(key, e.target.value)}
                className="mt-1 w-full rounded-lg border border-gray-300 bg-white/70 px-3 py-2 outline-none focus:ring-2 focus:ring-purple-500"
              />
            </label>
          ))}
        </div>
        <p className="text-xs text-gray-500 mt-1">
          Cada habilidad debe estar entre 0 y 20. Si se deja en blanco, se usa 8 por defecto.
        </p>
      </div>

      {/* Acciones */}
      <div className="mt-8 flex justify-end">
        <button
          type="button"
          disabled={!canContinue}
          onClick={() => onNext?.()}
          className={`px-5 py-2 rounded-lg font-semibold ${
            canContinue
              ? "bg-purple-600 text-white hover:bg-purple-700"
              : "bg-gray-300 text-gray-600 cursor-not-allowed"
          }`}
        >
          NEXT
        </button>
      </div>
    </div>
  );
}
