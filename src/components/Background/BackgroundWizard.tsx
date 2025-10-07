import { useNavigate, useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import BackgroundStep1 from "./BackgroundStep1";
import BackgroundStep2 from "./BackgroundStep2";

import {
  saveBackground,
  updateBackground,
  getBackgroundById,
  normalizeBackground,
} from "../../firebase/background";
import type { CustomBackground } from "../../firebase/background";

export default function BackgroundWizard({ isEditMode = false }: { isEditMode?: boolean }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [backgroundId, setBackgroundId] = useState<string | null>(null);

  const [bg, setBg] = useState<CustomBackground>({
    name: "",
    gold: 10,
    features: [],
    equipmentOptions: [],
    skills: [],
    toolProficiencies: [],
    languages: [],
  });

  useEffect(() => {
    if (!isEditMode || !id) return;

    (async () => {
      try {
        const data = await getBackgroundById(id);
        if (data) {
          // Aseguramos que todo quede normalizado (backwards compatible)
          setBg(normalizeBackground(data));
          setBackgroundId(id);
        } else {
          alert("Trasfondo no encontrado");
          navigate("/dm/trasfondos");
        }
      } catch (err) {
        console.error("[BackgroundWizard] ERROR cargando trasfondo:", err);
        alert("Error al cargar el trasfondo");
        navigate("/dm/trasfondos");
      }
    })();
  }, [isEditMode, id, navigate]);

  const handleSave = async () => {
    try {
      console.groupCollapsed("[BackgroundWizard] Guardar trasfondo");
      console.log("isEditMode:", isEditMode, "id:", backgroundId);
      console.log("bg (payload original):", bg);

      if (isEditMode && backgroundId) {
        await updateBackground(backgroundId, bg);
        console.info("[BackgroundWizard] Trasfondo ACTUALIZADO");
        alert("Trasfondo actualizado correctamente");
      } else {
        const newId = await saveBackground(bg);
        console.info("[BackgroundWizard] Trasfondo CREADO id:", newId);
        alert("Trasfondo guardado correctamente");
      }
      console.groupEnd();
      navigate("/dm/trasfondos");
    } catch (err: any) {
      console.groupEnd?.();
      console.error("[BackgroundWizard] ERROR al guardar:", err);
      alert("Error al guardar el trasfondo");
    }
  };

  return (
    <div className="min-h-screen bg-parchment font-medieval text-oak p-6 relative">
      <button
        onClick={() => navigate("/dm/trasfondos")}
        className="fixed top-4 left-4 bg-oak text-parchment text-sm px-4 py-2 rounded-lg shadow border border-gold hover:bg-oak/90"
      >
        🔙 Cancelar y Volver
      </button>

      <div className="max-w-4xl mx-auto space-y-6">
        {step === 0 && (
          <BackgroundStep1
            value={bg}
            onChange={(val) => setBg((prev) => ({ ...prev, ...val }))}
            onNext={() => setStep(1)}
          />
        )}

        {step === 1 && (
          <BackgroundStep2
            value={{
              skills: bg.skills,
              toolProficiencies: bg.toolProficiencies,
              languages: bg.languages,
            }}
            onChange={(val) => setBg((prev) => ({ ...prev, ...val }))}
            retroceder={() => setStep(0)}
            onNext={handleSave}
          />
        )}
      </div>
    </div>
  );
}
