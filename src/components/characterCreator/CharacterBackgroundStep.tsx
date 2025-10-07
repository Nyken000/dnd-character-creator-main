import { useEffect, useMemo, useState } from "react";
import SearchSelect, { type Option } from "../common/SearchSelect";
import { getAllBackgrounds } from "../../firebase/background";

type BackgroundDoc = { id: string; name?: string; nombre?: string };

export type CharacterBackground = {
  backgroundId: string;
  alignment:
    | "Lawful Good"
    | "Neutral Good"
    | "Chaotic Good"
    | "Lawful Neutral"
    | "True Neutral"
    | "Chaotic Neutral"
    | "Lawful Evil"
    | "Neutral Evil"
    | "Chaotic Evil"
    | "";
  about?: string;
  personalityTraits?: string;
  ideals?: string;
  bonds?: string;
  flaws?: string;
  bio?: string; // alias de "Acerca de"
};

type Props = {
  value: CharacterBackground;
  onChange: (data: Partial<CharacterBackground>) => void;
  onNext?: () => void;
  retroceder?: () => void;
};

function getDocName(doc?: { name?: string; nombre?: string }) {
  return (doc?.nombre || doc?.name || "").toString();
}

const ALIGNMENTS: Option[] = [
  { id: "Lawful Good", label: "Lawful Good" },
  { id: "Neutral Good", label: "Neutral Good" },
  { id: "Chaotic Good", label: "Chaotic Good" },
  { id: "Lawful Neutral", label: "Lawful Neutral" },
  { id: "True Neutral", label: "True Neutral" },
  { id: "Chaotic Neutral", label: "Chaotic Neutral" },
  { id: "Lawful Evil", label: "Lawful Evil" },
  { id: "Neutral Evil", label: "Neutral Evil" },
  { id: "Chaotic Evil", label: "Chaotic Evil" },
];

export default function CharacterBackgroundStep({
  value,
  onChange,
  onNext,
  retroceder,
}: Props) {
  const [backgrounds, setBackgrounds] = useState<BackgroundDoc[]>([]);

  useEffect(() => {
    (async () => {
      try {
        const list = await getAllBackgrounds();
        setBackgrounds(list as any);
      } catch {
        setBackgrounds([]);
      }
    })();
  }, []);

  const backgroundOptions: Option[] = useMemo(
    () => backgrounds.map((b) => ({ id: b.id, label: getDocName(b) || b.id })),
    [backgrounds]
  );

  const canContinue = !!value.backgroundId && !!value.alignment;

  return (
    <div className="w-full max-w-3xl mx-auto p-4 text-left">
      <h2 className="text-2xl font-bold mb-2">Character Background</h2>
      <p className="text-sm text-gray-500 mb-6">
        Elige un trasfondo y alineamiento. Los campos de texto son opcionales.
      </p>

      {/* Trasfondo + Alineamiento */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <span className="text-sm font-semibold">Trasfondo *</span>
          <SearchSelect
            value={value.backgroundId}
            options={backgroundOptions}
            onChange={(id) => onChange({ backgroundId: id })}
            placeholder="Selecciona un trasfondo…"
            className="mt-1"
          />
          <div className="flex items-center gap-4 mt-2">
            <button
              type="button"
              onClick={() => alert("Ver detalles de trasfondo: en desarrollo")}
              className="text-purple-600 font-semibold"
            >
              Ver detalles
            </button>
          </div>
        </div>

        <div>
          <span className="text-sm font-semibold">Alineamiento *</span>
          <SearchSelect
            value={value.alignment}
            options={ALIGNMENTS}
            onChange={(id) => onChange({ alignment: id as CharacterBackground["alignment"] })}
            placeholder="Selecciona un alineamiento…"
            className="mt-1"
          />
        </div>
      </div>

      {/* Escribe un poco de ti */}
      <label className="block mt-6">
        <span className="text-sm font-semibold">Escribe un poco de ti</span>
        <textarea
          value={value.about || ""}
          onChange={(e) => onChange({ about: e.target.value })}
          placeholder="Opcional"
          rows={3}
          className="mt-1 w-full rounded-lg border border-gray-300 bg-white/70 px-3 py-2 outline-none focus:ring-2 focus:ring-purple-500"
        />
      </label>

      {/* Rasgos/Ideales/Vínculos/Defectos/Acerca de */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
        <label className="block">
          <span className="text-sm font-semibold">Rasgos de Personalidad</span>
          <textarea
            value={value.personalityTraits || ""}
            onChange={(e) => onChange({ personalityTraits: e.target.value })}
            placeholder="Opcional"
            rows={2}
            className="mt-1 w-full rounded-lg border border-gray-300 bg-white/70 px-3 py-2 outline-none focus:ring-2 focus:ring-purple-500"
          />
        </label>

        <label className="block">
          <span className="text-sm font-semibold">Ideales</span>
          <textarea
            value={value.ideals || ""}
            onChange={(e) => onChange({ ideals: e.target.value })}
            placeholder="Opcional"
            rows={2}
            className="mt-1 w-full rounded-lg border border-gray-300 bg-white/70 px-3 py-2 outline-none focus:ring-2 focus:ring-purple-500"
          />
        </label>

        <label className="block">
          <span className="text-sm font-semibold">Vínculos</span>
          <textarea
            value={value.bonds || ""}
            onChange={(e) => onChange({ bonds: e.target.value })}
            placeholder="Opcional"
            rows={2}
            className="mt-1 w-full rounded-lg border border-gray-300 bg-white/70 px-3 py-2 outline-none focus:ring-2 focus:ring-purple-500"
          />
        </label>

        <label className="block">
          <span className="text-sm font-semibold">Defectos</span>
          <textarea
            value={value.flaws || ""}
            onChange={(e) => onChange({ flaws: e.target.value })}
            placeholder="Opcional"
            rows={2}
            className="mt-1 w-full rounded-lg border border-gray-300 bg-white/70 px-3 py-2 outline-none focus:ring-2 focus:ring-purple-500"
          />
        </label>

        <label className="block md:col-span-2">
          <span className="text-sm font-semibold">Acerca de</span>
          <textarea
            value={value.bio || ""}
            onChange={(e) => onChange({ bio: e.target.value })}
            placeholder="Opcional"
            rows={3}
            className="mt-1 w-full rounded-lg border border-gray-300 bg-white/70 px-3 py-2 outline-none focus:ring-2 focus:ring-purple-500"
          />
        </label>
      </div>

      {/* Acciones */}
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
          NEXT
        </button>
      </div>
    </div>
  );
}
