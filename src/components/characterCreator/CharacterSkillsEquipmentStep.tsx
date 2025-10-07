import { useEffect, useMemo, useState } from "react";
import SearchSelect from "../common/SearchSelect";
import { getAllCustomClasses } from "../../firebase/class";
import { getAllBackgrounds } from "../../firebase/background";

/** ==========================
 *  Utilidades robustas de lectura
 *  (adaptadas al esquema REAL que muestras)
 *  ========================== */
type AnyDoc = Record<string, any>;
const toArray = (x: any): any[] => (Array.isArray(x) ? x : x ? [x] : []);
const getName = (x: any) =>
  (x?.nombre || x?.name || x?.label || x?.title || "").toString();
const asStringList = (arr: any[]) =>
  arr
    .map((v) => {
      if (typeof v === "string") return v;
      // Equipamiento suele venir como { name, amount }
      const n = getName(v);
      const amount = typeof v?.amount === "number" && v.amount > 1 ? ` x${v.amount}` : "";
      return (n + amount).trim();
    })
    .filter((s) => s && typeof s === "string");

/** Lista “fallback” si en BD sólo viene “Elige 1” sin opciones explícitas */
const DEFAULT_LANGUAGES = [
  "Common",
  "Dwarvish",
  "Elvish",
  "Giant",
  "Gnomish",
  "Goblin",
  "Halfling",
  "Orc",
  "Abyssal",
  "Celestial",
  "Draconic",
  "Deep Speech",
  "Infernal",
  "Primordial",
  "Sylvan",
  "Undercommon",
];

/** ==========================
 *  Tipos del estado del paso
 *  ========================== */
export type ChoiceGroup = { id: string; title: string; options: string[]; max: number; min?: number };

export type CharacterSkillsEquipment = {
  grantedSkills: string[];                    // Habilidades “base” (trasfondo)
  chosenSkills: string[];                     // Habilidades elegidas (clase)
  chosenTools: string[];                      // Herramientas (trasfondo)
  chosenLanguages: string[];                  // Idiomas (clase + trasfondo)
  equipmentChoices: Record<string, string[]>; // Grupo -> opciones elegidas
};

type Props = {
  classId: string;
  backgroundId: string;
  value: CharacterSkillsEquipment;
  onChange: (data: Partial<CharacterSkillsEquipment>) => void;
  onNext?: () => void;
  retroceder?: () => void;
};

/** ==========================
 *  Extractores adaptados al esquema que enviaste
 *  ========================== */

/** 1) Habilidades base desde el TRASFONDO:
 * En tu BD:
 * bg.skills = [
 *   { cantidadAElegir: 1, opciones: ["Insight"] },
 *   { cantidadAElegir: 1, opciones: ["Religion"] }
 * ]
 * ✅ La decisión: TODAS las opciones de cada bloque de `skills`
 *    se consideran otorgadas como “habilidades base” (no elegibles).
 */
function extractBackgroundFixedSkills(bg?: AnyDoc): string[] {
  if (!bg?.skills) return [];
  const blocks: any[] = toArray(bg.skills);
  const all = blocks.flatMap((b) => asStringList(toArray(b?.opciones ?? b?.options ?? [])));
  return Array.from(new Set(all));
}

/** 2) Habilidades elegibles por la CLASE:
 * class.habilidadesAEleccion = [{ options:[...], quantity:2 }]
 */
function extractClassSkillChoices(cls?: AnyDoc): { options: string[]; count: number } {
  if (!cls) return { options: [], count: 0 };
  const blocks: any[] = toArray(cls.habilidadesAEleccion ?? cls.skillProficiencies ?? []);
  // Unificamos todas las opciones (si hay más de un bloque, las concatenamos)
  const options = Array.from(
    new Set(
      blocks.flatMap((b) => asStringList(toArray(b?.options ?? b?.opciones ?? [])))
    )
  );
  const count =
    blocks.reduce(
      (acc, b) => acc + (Number(b?.quantity ?? b?.cantidadAElegir ?? 0) || 0),
      0
    ) || 0;
  return { options, count };
}

/** 3) Herramientas elegibles por TRASFONDO */
function extractBackgroundToolChoices(bg?: AnyDoc): { options: string[]; count: number } {
  const blocks: any[] = toArray(
    bg?.toolProficiencies ??
      bg?.toolProficiencias ??
      bg?.tools ??
      bg?.toolChoices ??
      []
  );
  const options = Array.from(
    new Set(
      blocks.flatMap((b) => asStringList(toArray(b?.options ?? b?.opciones ?? b)))
    )
  );
  const count =
    blocks.reduce(
      (acc, b) => acc + (Number(b?.quantity ?? b?.cantidadAElegir ?? b?.choose ?? 0) || 0),
      0
    ) || 0;

  return { options, count };
}

/** 4) Idiomas (sumando CLASE + TRASFONDO) */
function extractLanguageChoices(cls?: AnyDoc, bg?: AnyDoc): { options: string[]; count: number } {
  const take = (src?: AnyDoc) => {
    if (!src) return { options: [] as string[], count: 0 };
    // a) Bloques con { options, quantity }
    const asBlocks: any[] = toArray(src.languages ?? src.languageChoices ?? []);
    const explicitOpts = Array.from(
      new Set(
        asStringList(
          asBlocks.flatMap((b) => toArray(b?.options ?? b?.opciones ?? []))
        )
      )
    );
    const explicitCount =
      asBlocks.reduce(
        (acc, b) => acc + (Number(b?.quantity ?? b?.cantidadAElegir ?? b?.choose ?? 0) || 0),
        0
      ) || 0;

    // b) Formato “isSelection: true, description: 'Elige 1'”
    const countIsSel =
      asBlocks.reduce((acc, b) => acc + (b?.isSelection ? 1 : 0), 0) || 0;

    const count = explicitCount || countIsSel || 0;
    const options = explicitOpts.length ? explicitOpts : [];
    return { options, count };
  };

  const a = take(cls);
  const b = take(bg);

  const count = (a.count || 0) + (b.count || 0);
  let options = Array.from(new Set([...(a.options || []), ...(b.options || [])]));
  if (!options.length && count > 0) options = DEFAULT_LANGUAGES;

  return { options, count };
}

/** 5) Equipamiento (CLASE + TRASFONDO):
 * En tu CLASE: equipamientoAEleccion = [{ quantity, options:[{name, amount} | string] }, ...]
 */
function extractEquipmentGroups(cls?: AnyDoc, bg?: AnyDoc): ChoiceGroup[] {
  const parse = (src?: AnyDoc, prefix = "G"): ChoiceGroup[] => {
    const raw: any[] = toArray(
      src?.equipamientoAEleccion ??
        src?.equipmentChoices ??
        src?.startingEquipmentChoices ??
        []
    );
    return raw
      .map((g, idx) => {
        const title =
          getName(g) ||
          g?.title ||
          "Selecciona equipamiento";
        const options = asStringList(toArray(g?.options ?? g?.opciones ?? g));
        const max = Number(g?.quantity ?? g?.choose ?? g?.count ?? 1) || 1;
        return options.length
          ? { id: `${prefix}-${idx}`, title, options, max, min: 0 }
          : null;
      })
      .filter(Boolean) as ChoiceGroup[];
  };

  return [...parse(cls, "C"), ...parse(bg, "B")];
}

/** ==========================
 *  Componente principal
 *  ========================== */
export default function CharacterSkillsEquipmentStep({
  classId,
  backgroundId,
  value,
  onChange,
  onNext,
  retroceder,
}: Props) {
  const [cls, setCls] = useState<AnyDoc | null>(null);
  const [bg, setBg] = useState<AnyDoc | null>(null);

  useEffect(() => {
    (async () => {
      const [classes, bgs] = await Promise.all([getAllCustomClasses(), getAllBackgrounds()]);
      setCls((classes as AnyDoc[]).find((c) => c.id === classId) || null);
      setBg((bgs as AnyDoc[]).find((b) => b.id === backgroundId) || null);
    })();
  }, [classId, backgroundId]);

  // Derivados
  const fixedSkills = useMemo(() => extractBackgroundFixedSkills(bg || undefined), [bg]);
  const skillChoices = useMemo(() => extractClassSkillChoices(cls || undefined), [cls]);
  const toolChoices = useMemo(() => extractBackgroundToolChoices(bg || undefined), [bg]);
  const languageChoices = useMemo(
    () => extractLanguageChoices(cls || undefined, bg || undefined),
    [cls, bg]
  );
  const equipmentGroups = useMemo(
    () => extractEquipmentGroups(cls || undefined, bg || undefined),
    [cls, bg]
  );

  // Asegurar que guardamos las habilidades base otorgadas
  useEffect(() => {
    if (fixedSkills.join("|") !== (value.grantedSkills || []).join("|")) {
      onChange({ grantedSkills: fixedSkills });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fixedSkills]);

  /** Helpers selección */
  const toggleLimited = (arr: string[], item: string, max: number) => {
    const has = arr.includes(item);
    if (has) return arr.filter((x) => x !== item);
    if (arr.length >= max) return arr;
    return [...arr, item];
  };

  const setEquipmentForGroup = (groupId: string, option: string, max: number) => {
    const current = value.equipmentChoices[groupId] || [];
    let updated = [...current];
    if (max === 1) updated = [option];
    else updated = toggleLimited(updated, option, max);
    onChange({ equipmentChoices: { ...value.equipmentChoices, [groupId]: updated } });
  };

  // Contadores/validaciones
  const skillsLeft = Math.max(0, (skillChoices.count || 0) - (value.chosenSkills?.length || 0));
  const toolsLeft = Math.max(0, (toolChoices.count || 0) - (value.chosenTools?.length || 0));
  const langsLeft = Math.max(0, (languageChoices.count || 0) - (value.chosenLanguages?.length || 0));

  const canContinue =
    (value.chosenSkills?.length || 0) === (skillChoices.count || 0) &&
    (value.chosenTools?.length || 0) === (toolChoices.count || 0) &&
    (value.chosenLanguages?.length || 0) === (languageChoices.count || 0) &&
    equipmentGroups.every((g) => (value.equipmentChoices[g.id]?.length || 0) >= Math.min(g.max, 1));

  return (
    <div className="w-full max-w-3xl mx-auto p-4 text-left">
      <h2 className="text-2xl font-bold mb-2">Habilidades &amp; Equipamiento</h2>

      {/* HABILIDADES BASE (trasfondo) */}
      <div className="mt-4">
        <div className="text-sm font-semibold">Habilidades base:</div>
        {fixedSkills.length ? (
          <div className="mt-1 flex flex-wrap gap-2">
            {fixedSkills.map((s) => (
              <span
                key={s}
                className="inline-flex items-center rounded-full bg-purple-100 px-3 py-1 text-xs font-medium text-purple-800"
              >
                {s}
              </span>
            ))}
          </div>
        ) : (
          <div className="text-xs text-gray-500 mt-1">
            Este trasfondo no otorga habilidades fijas
          </div>
        )}
      </div>

      {/* HABILIDADES ELEGIBLES (clase) */}
      <div className="mt-6">
        <div className="text-sm font-semibold">
          Selecciona {skillChoices.count || 0} habilidad
          {(skillChoices.count || 0) === 1 ? "" : "es"}:
          {skillsLeft > 0 && (
            <span className="ml-2 text-xs text-gray-500">(faltan {skillsLeft})</span>
          )}
        </div>
        <div className="mt-2 grid grid-cols-1 sm:grid-cols-2 gap-2">
          {skillChoices.options.map((opt) => {
            const checked = value.chosenSkills?.includes(opt) || false;
            const disabled =
              !checked && (value.chosenSkills?.length || 0) >= (skillChoices.count || 0);
            return (
              <label
                key={opt}
                className={`flex items-center gap-2 rounded-lg border px-3 py-2 ${
                  checked ? "border-purple-500 bg-purple-50" : "border-gray-300 bg-white"
                } ${disabled ? "opacity-60 cursor-not-allowed" : "cursor-pointer"}`}
              >
                <input
                  type="checkbox"
                  className="accent-purple-600"
                  checked={checked}
                  disabled={disabled}
                  onChange={() =>
                    onChange({
                      chosenSkills: toggleLimited(
                        value.chosenSkills || [],
                        opt,
                        skillChoices.count || 0
                      ),
                    })
                  }
                />
                <span>{opt}</span>
              </label>
            );
          })}
          {!skillChoices.options.length && (
            <div className="text-xs text-gray-500">
              Esta clase no define habilidades a elegir
            </div>
          )}
        </div>
      </div>

      {/* HERRAMIENTAS (trasfondo) */}
      <div className="mt-6">
        <div className="text-sm font-semibold">
          Selecciona herramientas{toolChoices.count ? ` (${toolChoices.count})` : ""}:
          {toolsLeft > 0 && (
            <span className="ml-2 text-xs text-gray-500">(faltan {toolsLeft})</span>
          )}
        </div>
        {toolChoices.count <= 1 ? (
          <SearchSelect
            className="mt-2"
            value={value.chosenTools?.[0] || ""}
            options={toolChoices.options.map((t) => ({ id: t, label: t }))}
            onChange={(id) => onChange({ chosenTools: id ? [id] : [] })}
            placeholder={toolChoices.options.length ? "Selecciona…" : "No hay opciones"}
          />
        ) : (
          <div className="mt-2 grid grid-cols-1 sm:grid-cols-2 gap-2">
            {toolChoices.options.map((opt) => {
              const checked = value.chosenTools?.includes(opt) || false;
              const disabled =
                !checked && (value.chosenTools?.length || 0) >= (toolChoices.count || 0);
              return (
                <label
                  key={opt}
                  className={`flex items-center gap-2 rounded-lg border px-3 py-2 ${
                    checked ? "border-purple-500 bg-purple-50" : "border-gray-300 bg-white"
                  } ${disabled ? "opacity-60 cursor-not-allowed" : "cursor-pointer"}`}
                >
                  <input
                    type="checkbox"
                    className="accent-purple-600"
                    checked={checked}
                    disabled={disabled}
                    onChange={() =>
                      onChange({
                        chosenTools: toggleLimited(
                          value.chosenTools || [],
                          opt,
                          toolChoices.count || 0
                        ),
                      })
                    }
                  />
                  <span>{opt}</span>
                </label>
              );
            })}
            {!toolChoices.options.length && (
              <div className="text-xs text-gray-500">
                Este trasfondo no define selección de herramientas
              </div>
            )}
          </div>
        )}
      </div>

      {/* IDIOMAS (clase + trasfondo) */}
      <div className="mt-6">
        <div className="text-sm font-semibold">
          Idiomas{languageChoices.count ? ` (${languageChoices.count})` : ""}:
          {langsLeft > 0 && (
            <span className="ml-2 text-xs text-gray-500">(faltan {langsLeft})</span>
          )}
        </div>
        {languageChoices.count <= 1 ? (
          <SearchSelect
            className="mt-2"
            value={value.chosenLanguages?.[0] || ""}
            options={languageChoices.options.map((l) => ({ id: l, label: l }))}
            onChange={(id) => onChange({ chosenLanguages: id ? [id] : [] })}
            placeholder={languageChoices.options.length ? "Selecciona…" : "No hay opciones"}
          />
        ) : (
          <div className="mt-2 grid grid-cols-1 sm:grid-cols-2 gap-2">
            {languageChoices.options.map((opt) => {
              const checked = value.chosenLanguages?.includes(opt) || false;
              const disabled =
                !checked &&
                (value.chosenLanguages?.length || 0) >= (languageChoices.count || 0);
              return (
                <label
                  key={opt}
                  className={`flex items-center gap-2 rounded-lg border px-3 py-2 ${
                    checked ? "border-purple-500 bg-purple-50" : "border-gray-300 bg-white"
                  } ${disabled ? "opacity-60 cursor-not-allowed" : "cursor-pointer"}`}
                >
                  <input
                    type="checkbox"
                    className="accent-purple-600"
                    checked={checked}
                    disabled={disabled}
                    onChange={() =>
                      onChange({
                        chosenLanguages: toggleLimited(
                          value.chosenLanguages || [],
                          opt,
                          languageChoices.count || 0
                        ),
                      })
                    }
                  />
                  <span>{opt}</span>
                </label>
              );
            })}
            {!languageChoices.options.length && (
              <div className="text-xs text-gray-500">No hay idiomas a seleccionar</div>
            )}
          </div>
        )}
      </div>

      {/* EQUIPAMIENTO (grupos) */}
      <div className="mt-6">
        <div className="text-sm font-semibold">Selecciona equipamiento:</div>
        {equipmentGroups.length ? (
          <div className="mt-2 space-y-4">
            {equipmentGroups.map((g) => {
              const picked = value.equipmentChoices[g.id] || [];
              const isRadio = g.max === 1;
              return (
                <div key={g.id} className="rounded-lg border border-gray-200 bg-white">
                  <div className="px-3 py-2 border-b text-sm font-medium">{g.title}</div>
                  <div className="p-2 grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {g.options.map((opt) => {
                      const checked = picked.includes(opt);
                      const disabled = !checked && picked.length >= g.max;
                      return (
                        <label
                          key={opt}
                          className={`flex items-center gap-2 rounded-lg border px-3 py-2 ${
                            checked ? "border-purple-500 bg-purple-50" : "border-gray-300 bg-white"
                          } ${disabled ? "opacity-60 cursor-not-allowed" : "cursor-pointer"}`}
                        >
                          <input
                            type={isRadio ? "radio" : "checkbox"}
                            name={`equip-${g.id}`}
                            className="accent-purple-600"
                            checked={checked}
                            disabled={disabled}
                            onChange={() => setEquipmentForGroup(g.id, opt, g.max)}
                          />
                          <span>{opt}</span>
                        </label>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="text-xs text-gray-500 mt-1">
            No hay grupos de equipamiento a elegir
          </div>
        )}
      </div>

      {/* ACCIONES */}
      <div className="mt-8 flex justify-between">
        <button
          type="button"
          onClick={() => retroceder?.()}
          className="px-5 py-2 rounded-lg font-semibold bg-gray-200 text-gray-800 hover:bg-gray-300"
        >
          ATRÁS
        </button>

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
          DONE
        </button>
      </div>
    </div>
  );
}
