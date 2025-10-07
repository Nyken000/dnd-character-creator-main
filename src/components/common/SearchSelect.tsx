import { useEffect, useMemo, useRef, useState } from "react";

export type Option = { id: string; label: string };

type Props = {
  /** Opción seleccionada (id) */
  value?: string;
  /** Lista total de opciones */
  options: Option[];
  /** Llamado al seleccionar una opción */
  onChange: (id: string) => void;
  /** Texto cuando no hay selección */
  placeholder?: string;
  /** Deshabilitar el control */
  disabled?: boolean;
  /** Ancho extra por clases */
  className?: string;
};

export default function SearchSelect({
  value,
  options,
  onChange,
  placeholder = "Selecciona…",
  disabled,
  className = "",
}: Props) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const wrapRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const currentLabel = useMemo(
    () => options.find((o) => o.id === value)?.label ?? "",
    [options, value]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return options;
    return options.filter((o) => o.label.toLowerCase().includes(q));
  }, [options, query]);

  // Cerrar al hacer click fuera
  useEffect(() => {
    function onDoc(ev: MouseEvent) {
      if (!wrapRef.current) return;
      if (wrapRef.current.contains(ev.target as Node)) return;
      setOpen(false);
    }
    if (open) document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, [open]);

  // Enfocar el buscador al abrir
  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 0);
    } else {
      setQuery("");
    }
  }, [open]);

  return (
    <div ref={wrapRef} className={`relative ${className}`}>
      {/* Botón/trigger con apariencia de input */}
      <button
        type="button"
        disabled={disabled}
        onClick={() => setOpen((v) => !v)}
        className={`w-full rounded-lg border px-3 py-2 text-left ${
          disabled
            ? "bg-gray-100 text-gray-400 border-gray-200"
            : "bg-white/70 border-gray-300 hover:bg-purple-50"
        }`}
        title={currentLabel || placeholder}
      >
        <span className={currentLabel ? "text-gray-900" : "text-gray-500"}>
          {currentLabel || placeholder}
        </span>
      </button>

      {/* Dropdown */}
      {open && !disabled && (
        <div className="absolute z-30 mt-2 w-full rounded-lg border border-gray-200 bg-white shadow-lg">
          <div className="p-2 border-b border-gray-100">
            <input
              ref={inputRef}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Escape") setOpen(false);
              }}
              placeholder="Buscar…"
              className="w-full rounded-md border border-gray-300 bg-white px-2 py-1 outline-none focus:ring-2 focus:ring-purple-500"
            />
          </div>

          <div className="max-h-56 overflow-auto py-1">
            {filtered.map((o) => (
              <button
                key={o.id}
                type="button"
                onClick={() => {
                  onChange(o.id);
                  setOpen(false);
                }}
                className={`block w-full px-3 py-2 text-left hover:bg-purple-50 ${
                  o.id === value ? "bg-purple-100 font-medium" : ""
                }`}
              >
                {o.label}
              </button>
            ))}
            {!filtered.length && (
              <div className="px-3 py-2 text-sm text-gray-500">Sin resultados</div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
