"use client";

import type { HeroCaption } from "@/lib/types";
import { inputCls } from "./ui";

export const CAPTION_LINKS = [
  { href: "/carrocerias", label: "Carrocerías (catálogo)" },
  { href: "/carrocerias-termicas", label: "Carrocerías térmicas" },
  { href: "/usados", label: "Usados" },
  { href: "/trabajos", label: "Trabajos entregados" },
  { href: "/#taller", label: "Taller y servicios" },
  { href: "/#nosotros", label: "Nosotros" },
  { href: "/#contacto", label: "Contacto" },
  { href: "/guias", label: "Guías" },
];

const small = inputCls.replace("py-3", "py-2.5");

/** Campos de texto de una foto de la portada, editables en el lugar. */
export function CaptionFields({ value, onChange }: { value: HeroCaption; onChange: (c: HeroCaption) => void }) {
  const set = (k: keyof HeroCaption, v: string) => onChange({ ...value, [k]: v });
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <label className="block sm:col-span-2">
        <span className="mb-1 block text-xs font-semibold text-muted">Título grande (cada renglón, una línea)</span>
        <textarea
          value={value.title ?? ""}
          onChange={(e) => set("title", e.target.value)}
          rows={2}
          maxLength={120}
          placeholder={"Ej: Carrocerías térmicas\na medida"}
          className={small + " font-semibold"}
        />
      </label>
      <label className="block">
        <span className="mb-1 block text-xs font-semibold text-muted">Etiqueta (chica, arriba)</span>
        <input value={value.kicker ?? ""} onChange={(e) => set("kicker", e.target.value)} maxLength={80} placeholder="Ej: Taller propio en Crespo" className={small} />
      </label>
      <label className="block">
        <span className="mb-1 block text-xs font-semibold text-muted">Bajada</span>
        <input value={value.subtitle ?? ""} onChange={(e) => set("subtitle", e.target.value)} maxLength={240} placeholder="Una frase corta" className={small} />
      </label>
      <label className="block">
        <span className="mb-1 block text-xs font-semibold text-muted">Texto del link</span>
        <input value={value.link_label ?? ""} onChange={(e) => set("link_label", e.target.value)} maxLength={40} placeholder="Ver carrocerías" className={small} />
      </label>
      <label className="block">
        <span className="mb-1 block text-xs font-semibold text-muted">El link lleva a</span>
        <select value={value.link_href ?? ""} onChange={(e) => set("link_href", e.target.value)} className={small}>
          <option value="">Carrocerías (por defecto)</option>
          {CAPTION_LINKS.map((l) => (
            <option key={l.href} value={l.href}>
              {l.label}
            </option>
          ))}
        </select>
      </label>
    </div>
  );
}
