// src/components/characterViewer/CharacterView.tsx
import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  getCharacterById,
  subscribeCharacter,
  updateCharacter,
  pushArrayField,
  removeArrayField,
  type CharacterDoc,
} from "../../firebase/character";
import { getDoc, doc } from "firebase/firestore";
import { db } from "../../firebase";
import SearchSelect, { type Option } from "../common/SearchSelect";
import { abilityMod, profBonus, ALL_SKILLS, SKILL_TO_ABILITY } from "../../utils/derived";

// Firebase catálogos (ya existen en el proyecto para los gestores DM)
import { getAllFeats } from "../../firebase/feat";
import { getAllArmor } from "../../firebase/armor";
import { getAllWeapons } from "../../firebase/weapon";
import { getAllItems } from "../../firebase/item";
import { getAllSpells } from "../../firebase/spell";

type SimpleDoc = {
  id: string;
  name?: string;
  nombre?: string;
  ac?: number;
  dexCap?: number;
};

function labelOf(d?: { name?: string; nombre?: string } | null) {
  if (!d) return "";
  return (d?.nombre || d?.name || "").toString();
}

function pick<T = any>(val: T | undefined, fallback: T): T {
  return typeof val === "undefined" || val === null ? fallback : val;
}

export default function CharacterView() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [char, setChar] = useState<(CharacterDoc & { id: string }) | null>(null);

  // catálogos
  const [feats, setFeats] = useState<Option[]>([]);
  const [armors, setArmors] = useState<Option[]>([]);
  const [weapons, setWeapons] = useState<Option[]>([]);
  const [items, setItems] = useState<Option[]>([]);
  const [spells, setSpells] = useState<Option[]>([]);

  // docs de raza/clase (para nombres y reglas)
  const [raceDoc, setRaceDoc] = useState<SimpleDoc | null>(null);
  const [classDoc, setClassDoc] = useState<any | null>(null);

  useEffect(() => {
    if (!id) return;
    const unsub = subscribeCharacter(id, (c) => setChar(c));
    return () => unsub && unsub();
  }, [id]);

  useEffect(() => {
    (async () => {
      setFeats(
        (await getAllFeats()).map((f: any) => ({ id: f.id, label: f.name || f.nombre || f.id }))
      );
      setArmors(
        (await getAllArmor()).map((a: any) => ({ id: a.id, label: a.name || a.nombre || a.id }))
      );
      setWeapons(
        (await getAllWeapons()).map((w: any) => ({ id: w.id, label: w.name || w.nombre || w.id }))
      );
      setItems(
        (await getAllItems()).map((i: any) => ({ id: i.id, label: i.name || i.nombre || i.id }))
      );
      setSpells(
        (await getAllSpells()).map((s: any) => ({ id: s.id, label: s.name || s.nombre || s.id }))
      );
    })();
  }, []);

  useEffect(() => {
    (async () => {
      if (!char) return;
      if (char.raceId) {
        const snap = await getDoc(doc(db, "customRaces", char.raceId));
        setRaceDoc({ id: snap.id, ...(snap.data() as any) });
      }
      if (char.classId) {
        const snap = await getDoc(doc(db, "customClasses", char.classId));
        setClassDoc({ id: snap.id, ...(snap.data() as any) });
      }
    })();
  }, [char?.raceId, char?.classId]); // eslint-disable-line react-hooks/exhaustive-deps

  const abil = char?.abilities || ({} as any);
  const mods = {
    STR: abilityMod(abil.STR),
    DEX: abilityMod(abil.DEX),
    CON: abilityMod(abil.CON),
    INT: abilityMod(abil.INT),
    WIS: abilityMod(abil.WIS),
    CHA: abilityMod(abil.CHA),
  };
  const pb = profBonus(char?.level || 1);
  const initiative = mods.DEX;

  // ✅ Velocidad normalizada (evita pasar un objeto a JSX)
  const { speedValue, speedExtras } = useMemo(() => {
    const r: any = raceDoc || {};
    let raw = r.speed ?? r.velocidad ?? r.movementSpeed;

    // Si viene como objeto (p. ej. { normal, trepar, nadar, volar, excavado })
    if (raw && typeof raw === "object") {
      const primary =
        Number(raw.normal ?? raw.walk ?? raw.land ?? raw.base ?? 30) || 30;

      const extras: string[] = [];
      const toNum = (v: any) => (Number(v) || undefined);
      const add = (label: string, val: any) => {
        const n = toNum(val);
        if (n) extras.push(`${label} ${n}`);
      };
      add("Trepar", raw.trepar ?? raw.climb);
      add("Nadar", raw.nadar ?? raw.swim);
      add("Volar", raw.volar ?? raw.fly);
      add("Excavar", raw.excavado ?? raw.burrow);

      return { speedValue: primary, speedExtras: extras };
    }

    // Si viene como número o string
    const n = Number(raw);
    return { speedValue: Number.isFinite(n) ? n : 30, speedExtras: [] };
  }, [raceDoc]);

  // CA: si tiene armadura, usamos su AC base y límite DEX; si no, 10 + DEX + posibles reglas de clase
  const [equippedArmor, setEquippedArmor] = useState<SimpleDoc | null>(null);
  useEffect(() => {
    (async () => {
      if (!char?.equippedArmorId) {
        setEquippedArmor(null);
        return;
      }
      const snap = await getDoc(doc(db, "armors", char.equippedArmorId));
      setEquippedArmor({ id: snap.id, ...(snap.data() as any) });
    })();
  }, [char?.equippedArmorId]);

  const armorClass = useMemo(() => {
    const dex = mods.DEX;
    if (equippedArmor?.ac) {
      const limit =
        typeof equippedArmor.dexCap === "number"
          ? Math.min(dex, equippedArmor.dexCap)
          : dex;
      return equippedArmor.ac + limit;
    }
    const base = classDoc?.baseAC ?? 10;
    const acMod = (classDoc?.acMod || "DEX") as keyof typeof mods;
    let ca = base + (mods[acMod] ?? dex);
    const unarm = (classDoc?.unarmoredDefense || "None") as
      | keyof typeof mods
      | "None";
    if (unarm !== "None" && unarm in mods) ca += mods[unarm as keyof typeof mods];
    return ca;
  }, [equippedArmor, classDoc, mods]);

  if (!id) return null;
  if (!char) {
    return (
      <div className="min-h-screen bg-parchment flex items-center justify-center text-oak font-medieval">
        Cargando personaje…
      </div>
    );
  }

  const raceName = labelOf(raceDoc);
  const className = labelOf(classDoc);

  const coins = char.coins || { cp: 0, sp: 0, ep: 0, gp: 0, pp: 0 };

  // helpers de competencia
  const savingProfs: string[] =
    classDoc?.savingThrows || char.savingThrowProficiencies || [];
  const hasSkillProf = (skill: string) => {
    const arr = char.skillProficiencies || (char as any).skills || [];
    return Array.isArray(arr) && arr.includes(skill);
  };

  const updateHP = async (delta: number) => {
    const next = Math.max(0, (char.currentHP ?? char.hpValue) + delta);
    await updateCharacter(char.id, { currentHP: next });
  };

  return (
    <div className="min-h-screen bg-parchment text-oak font-medieval">
      {/* Cabecera */}
      <div className="max-w-5xl mx-auto py-6 px-4">
        <button
          className="mb-4 text-indigo-900 hover:underline"
          onClick={() => navigate("/dashboard")}
        >
          ← Volver
        </button>

        <div className="bg-parchment border-2 border-gold rounded-2xl p-5 shadow">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <h1 className="text-3xl text-red font-bold">{char.name}</h1>
              <p className="opacity-80">
                {raceName} · {className} {char.level}
                {char.subclassId ? " — Subclase" : ""}
              </p>
            </div>

            {/* resumen rápido */}
            <div className="grid grid-cols-3 md:grid-cols-6 gap-3 text-center">
              <div className="bg-white/70 rounded-lg p-2 border">
                <div className="text-xs opacity-70">HP</div>
                <div className="text-lg font-bold">
                  {char.currentHP ?? char.hpValue}/{char.hpValue}
                </div>
                <div className="flex gap-1 justify-center mt-1">
                  <button
                    onClick={() => updateHP(-1)}
                    className="px-2 rounded bg-oak text-parchment"
                  >
                    −
                  </button>
                  <button
                    onClick={() => updateHP(+1)}
                    className="px-2 rounded bg-oak text-parchment"
                  >
                    +
                  </button>
                </div>
              </div>
              <div className="bg-white/70 rounded-lg p-2 border">
                <div className="text-xs opacity-70">C. Armadura</div>
                <div className="text-lg font-bold">{armorClass}</div>
              </div>
              <div className="bg-white/70 rounded-lg p-2 border">
                <div className="text-xs opacity-70">Iniciativa</div>
                <div className="text-lg font-bold">
                  {initiative >= 0 ? `+${initiative}` : initiative}
                </div>
              </div>
              <div className="bg-white/70 rounded-lg p-2 border">
                <div className="text-xs opacity-70">Velocidad</div>
                <div className="text-lg font-bold">{speedValue}</div>
                {speedExtras.length > 0 && (
                  <div className="text-[10px] opacity-70">
                    {speedExtras.join(", ")}
                  </div>
                )}
              </div>
              <div className="bg-white/70 rounded-lg p-2 border">
                <div className="text-xs opacity-70">Bonif. Competencia</div>
                <div className="text-lg font-bold">+{pb}</div>
              </div>
              <div className="bg-white/70 rounded-lg p-2 border">
                <div className="text-xs opacity-70">Hit Dice</div>
                <div className="text-lg font-bold">{classDoc?.hitDice || "d8"}</div>
              </div>
            </div>
          </div>
        </div>

        {/* Modificadores de habilidad */}
        <section className="mt-6 bg-parchment border rounded-xl p-4">
          <h2 className="text-xl text-red font-bold mb-3">Modificadores de Habilidad</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {(["STR", "DEX", "CON", "INT", "WIS", "CHA"] as const).map((k) => (
              <div key={k} className="bg-white/70 border rounded-lg p-3 text-center">
                <div className="text-xs opacity-70">{k}</div>
                <div className="text-2xl font-bold">
                  {mods[k] >= 0 ? `+${mods[k]}` : mods[k]}
                </div>
                <div className="text-xs">{abil[k]}</div>
              </div>
            ))}
          </div>
        </section>

        {/* Tiradas de salvación */}
        <section className="mt-6 bg-parchment border rounded-xl p-4">
          <h2 className="text-xl text-red font-bold mb-3">Tiradas de Salvación</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {(["STR", "DEX", "CON", "INT", "WIS", "CHA"] as const).map((k) => {
              const bonus = mods[k] + (savingProfs.includes(k) ? pb : 0);
              return (
                <div key={k} className="bg-white/70 border rounded-lg p-3 text-center">
                  <div className="text-xs opacity-70">{k}</div>
                  <div className="text-xl font-bold">
                    {bonus >= 0 ? `+${bonus}` : bonus}
                  </div>
                  {savingProfs.includes(k) && (
                    <div className="text-[10px] text-indigo-900">proficiente</div>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* Skills */}
        <section className="mt-6 bg-parchment border rounded-xl p-4">
          <h2 className="text-xl text-red font-bold mb-3">Skills</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-2">
            {ALL_SKILLS.map((sk) => {
              const abilKey = SKILL_TO_ABILITY[sk];
              const bonus = mods[abilKey] + (hasSkillProf(sk) ? pb : 0);
              return (
                <div
                  key={sk}
                  className="bg-white/70 border rounded-lg px-3 py-2 flex items-center justify-between"
                >
                  <span>{sk}</span>
                  <span
                    className={`font-bold ${
                      hasSkillProf(sk) ? "text-indigo-900" : ""
                    }`}
                  >
                    {bonus >= 0 ? `+${bonus}` : bonus}
                  </span>
                </div>
              );
            })}
          </div>
        </section>

        {/* Recursos de clase */}
        {!!classDoc?.specialAbilities?.length && (
          <section className="mt-6 bg-parchment border rounded-xl p-4">
            <h2 className="text-xl text-red font-bold mb-3">Recursos de Clase</h2>
            <ul className="list-disc pl-4">
              {classDoc.specialAbilities.map((s: any, i: number) => {
                const max = (s.maxPerLevel || [])
                  .slice()
                  .reverse()
                  .find((m: any) => (char.level || 1) >= (m.level || 1));
                return (
                  <li key={i}>
                    <span className="font-semibold">{s.name}</span>
                    {max ? ` · usos: ${max.quantity ?? "-"}` : ""}
                    {typeof max?.modifier === "number"
                      ? ` · mod: ${max.modifier}`
                      : ""}
                  </li>
                );
              })}
            </ul>
          </section>
        )}

        {/* Feats */}
        <section className="mt-6 bg-parchment border rounded-xl p-4">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-xl text-red font-bold">Feats</h2>
            <div className="w-72">
              <SearchSelect
                placeholder="Añadir feat…"
                value=""
                options={feats}
                onChange={async (featId) =>
                  featId && (await pushArrayField(char.id, "featIds", featId))
                }
              />
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            {(char.featIds || []).map((fid) => (
              <span
                key={fid}
                className="px-2 py-1 rounded bg-indigo-900 text-parchment cursor-pointer"
                title="Quitar"
                onClick={() => removeArrayField(char.id, "featIds", fid)}
              >
                {feats.find((f) => f.id === fid)?.label || fid} ✖
              </span>
            ))}
            {!(char.featIds || []).length && (
              <div className="opacity-60 text-sm">Sin feats</div>
            )}
          </div>
        </section>

        {/* Armadura */}
        <section className="mt-6 bg-parchment border rounded-xl p-4">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-xl text-red font-bold">Armadura</h2>
            <div className="w-72">
              <SearchSelect
                placeholder="Equipar armadura…"
                value=""
                options={armors}
                onChange={(armorId) =>
                  updateCharacter(char.id, { equippedArmorId: armorId || null })
                }
              />
            </div>
          </div>
          <div className="opacity-80">
            {equippedArmor ? labelOf(equippedArmor) : "Sin armadura"}
          </div>
        </section>

        {/* Equipamiento / Monedas */}
        <section className="mt-6 bg-parchment border rounded-xl p-4">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-xl text-red font-bold">Equipamiento</h2>
            <div className="w-72">
              <SearchSelect
                placeholder="Añadir objeto…"
                value=""
                options={items}
                onChange={(itemId) =>
                  itemId && pushArrayField(char.id, "equipmentItemIds", itemId)
                }
              />
            </div>
          </div>

          <div className="grid grid-cols-5 gap-2 mb-3 text-center">
            {(["cp", "sp", "ep", "gp", "pp"] as const).map((c) => (
              <div key={c} className="bg-white/70 border rounded p-2">
                <div className="text-xs">{c.toUpperCase()}</div>
                <div className="text-lg font-bold">{coins[c]}</div>
                <div className="flex gap-1 justify-center mt-1">
                  <button
                    className="px-2 rounded bg-oak text-parchment"
                    onClick={() =>
                      updateCharacter(char.id, {
                        coins: { ...coins, [c]: Math.max(0, coins[c] - 1) },
                      })
                    }
                  >
                    −
                  </button>
                  <button
                    className="px-2 rounded bg-oak text-parchment"
                    onClick={() =>
                      updateCharacter(char.id, {
                        coins: { ...coins, [c]: coins[c] + 1 },
                      })
                    }
                  >
                    +
                  </button>
                </div>
              </div>
            ))}
          </div>

          <ul className="list-disc pl-4">
            {(char.equipmentItemIds || []).map((iid) => (
              <li key={iid}>
                {items.find((i) => i.id === iid)?.label || iid}
                <button
                  className="ml-2 text-red-700"
                  onClick={() =>
                    removeArrayField(char.id, "equipmentItemIds", iid)
                  }
                >
                  (quitar)
                </button>
              </li>
            ))}
            {!(char.equipmentItemIds || []).length && (
              <li className="opacity-60">Sin equipamiento adicional</li>
            )}
          </ul>
        </section>

        {/* Armas */}
        <section className="mt-6 bg-parchment border rounded-xl p-4">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-xl text-red font-bold">Armas</h2>
            <div className="w-72">
              <SearchSelect
                placeholder="Añadir arma…"
                value=""
                options={weapons}
                onChange={(wid) =>
                  wid && pushArrayField(char.id, "equippedWeaponIds", wid)
                }
              />
            </div>
          </div>
          <ul className="list-disc pl-4">
            {(char.equippedWeaponIds || []).map((wid) => (
              <li key={wid}>
                {weapons.find((w) => w.id === wid)?.label || wid}
                <button
                  className="ml-2 text-red-700"
                  onClick={() =>
                    removeArrayField(char.id, "equippedWeaponIds", wid)
                  }
                >
                  (quitar)
                </button>
              </li>
            ))}
            {!(char.equippedWeaponIds || []).length && (
              <li className="opacity-60">Sin armas equipadas</li>
            )}
          </ul>
        </section>

        {/* Espacios de Conjuro + Hechizos (muy simplificado) */}
        <section className="mt-6 bg-parchment border rounded-xl p-4">
          <h2 className="text-xl text-red font-bold mb-3">Espacios de Conjuro</h2>
          <p className="text-sm opacity-80">
            {classDoc?.casterProgression === "Zero"
              ? "Esta clase no tiene progresión de conjuros."
              : "Tabla simplificada: los espacios exactos dependen de la clase y nivel."}
          </p>

          <div className="mt-4 flex items-center justify-between">
            <h3 className="text-lg font-semibold">Hechizos</h3>
            <div className="w-72">
              <SearchSelect
                placeholder="Añadir hechizo…"
                value=""
                options={spells}
                onChange={(sid) => sid && pushArrayField(char.id, "spellIds", sid)}
              />
            </div>
          </div>
          <ul className="list-disc pl-4 mt-2">
            {(char.spellIds || []).map((sid) => (
              <li key={sid}>
                {spells.find((s) => s.id === sid)?.label || sid}
                <button
                  className="ml-2 text-red-700"
                  onClick={() => removeArrayField(char.id, "spellIds", sid)}
                >
                  (quitar)
                </button>
              </li>
            ))}
            {!(char.spellIds || []).length && (
              <li className="opacity-60">Sin hechizos añadidos</li>
            )}
          </ul>
        </section>

        <div className="h-8" />
      </div>
    </div>
  );
}
