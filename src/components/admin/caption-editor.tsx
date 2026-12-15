"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import type { HeroCaption, MediaAsset } from "@/lib/types";
import { mediaUrl } from "@/lib/cloudinary";
import { focusStyle } from "./focus-editor";
import { inputCls } from "./ui";

const LINKS = [
  { href: "/carrocerias", label: "Carrocerías (catálogo)" },
  { href: "/carrocerias-termicas", label: "Carrocerías térmicas" },
  { href: "/usados", label: "Usados" },
  { href: "/trabajos", label: "Trabajos entregados" },
  { href: "/#taller", label: "Taller y servicios" },
  { href: "/#nosotros", label: "Nosotros" },
  { href: "/#contacto", label: "Contacto" },
  { href: "/guias", label: "Guías" },
];

/**
 * Textos de una foto de la portada: etiqueta, título, bajada y link.
 * Lo que quede vacío usa los textos generales de la portada.
 */
export function CaptionEditor({
  asset,
  onSave,
  onClose,
}: {
  asset: MediaAsset;
  onSave: (c: HeroCaption | undefined) => void;
  onClose: () => void;
}) {
  const [c, setC] = useState<HeroCaption>(asset.caption ?? {});
  const set = (k: keyof HeroCaption, v: string) => setC((cur) => ({ ...cur, [k]: v }));
  const lines = (c.title ?? "").split(/\n+/).filter(Boolean);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [onClose]);

  const host = typeof document !== "undefined" ? (document.getElementById("admin-root") ?? document.body) : null;
  if (!host) return null;

  const save = () => {
    const clean = Object.fromEntries(Object.entries(c).map(([k, v]) => [k, String(v ?? "").trim()])) as HeroCaption;
    onSave(Object.values(clean).some(Boolean) ? clean : undefined);
  };

  return createPortal(
    <div className="fixed inset-0 z-[80] grid place-items-center bg-black/70 p-3 sm:p-6" role="dialog" aria-modal aria-label="Textos de la foto" onClick={onClose}>
      <div className="card flex max-h-full w-full max-w-5xl flex-col overflow-hidden" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between gap-4 border-b border-line px-5 py-4">
          <div>
            <h2 className="font-bold">Textos de esta foto</h2>
            <p className="text-sm text-dim">Aparecen sobre la portada mientras se ve esta foto. Lo que dejes vacío usa los textos generales.</p>
          </div>
          <button type="button" onClick={onClose} className="grid size-9 shrink-0 place-items-center rounded-lg border border-line text-muted hover:text-white" aria-label="Cerrar">
            <X className="size-4" />
          </button>
        </div>

        <div className="grid gap-6 overflow-y-auto p-5 lg:grid-cols-[1fr_1.1fr]">
          <div className="space-y-4">
            <label className="block">
              <span className="text-sm font-semibold">Etiqueta (texto chico, arriba)</span>
              <input value={c.kicker ?? ""} onChange={(e) => set("kicker", e.target.value)} maxLength={80} placeholder="Ej: Diseño, ingeniería y fabricación" className={inputCls + " mt-1.5"} />
            </label>
            <label className="block">
              <span className="text-sm font-semibold">Título grande</span>
              <textarea
                value={c.title ?? ""}
                onChange={(e) => set("title", e.target.value)}
                rows={3}
                maxLength={120}
                placeholder={"Ej: Carrocerías térmicas\na medida"}
                className={inputCls + " mt-1.5 text-lg font-semibold"}
              />
              <span className="mt-1 block text-xs text-dim">Cada renglón es una línea del título. Mejor 2 o 3 renglones cortos.</span>
            </label>
            <label className="block">
              <span className="text-sm font-semibold">Bajada</span>
              <textarea value={c.subtitle ?? ""} onChange={(e) => set("subtitle", e.target.value)} rows={2} maxLength={240} placeholder="Una o dos frases" className={inputCls + " mt-1.5"} />
            </label>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="text-sm font-semibold">Texto del link</span>
                <input value={c.link_label ?? ""} onChange={(e) => set("link_label", e.target.value)} maxLength={40} placeholder="Ver carrocerías" className={inputCls + " mt-1.5"} />
              </label>
              <label className="block">
                <span className="text-sm font-semibold">Lleva a</span>
                <select value={c.link_href ?? ""} onChange={(e) => set("link_href", e.target.value)} className={inputCls + " mt-1.5"}>
                  <option value="">Carrocerías (por defecto)</option>
                  {LINKS.map((l) => (
                    <option key={l.href} value={l.href}>
                      {l.label}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            <p className="text-xs text-dim">El botón amarillo “Pedir presupuesto” queda siempre igual.</p>
          </div>

          {/* Vista previa */}
          <div>
            <p className="mb-2 text-xs font-bold tracking-[0.15em] text-muted uppercase">Vista previa</p>
            <div className="relative aspect-[16/10] overflow-hidden rounded-xl bg-[#0d0d0f]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={mediaUrl(asset, 1000)} alt="" className="absolute inset-0 h-full w-full object-cover" style={focusStyle(asset.focus)} />
              <div className="absolute inset-0 bg-[linear-gradient(to_top,rgba(10,11,12,0.92)_0%,rgba(10,11,12,0.35)_55%,rgba(10,11,12,0.2)_100%)]" />
              <div className="absolute inset-x-0 bottom-0 p-5 text-[#fff]">
                {c.kicker && <p className="mb-2 text-[0.6rem] font-bold tracking-[0.2em] text-[#ffc21a] uppercase">{c.kicker}</p>}
                <p className="text-2xl leading-[0.95] font-extrabold uppercase" style={{ fontStretch: "125%" }}>
                  {lines.length ? lines.map((l, i) => <span key={i} className="block">{l}</span>) : <span className="text-[#fff]/40">Título general</span>}
                </p>
                <div className="mt-3 flex flex-wrap items-center gap-3 border-t border-[#fff]/20 pt-3">
                  {c.subtitle && <p className="max-w-[16rem] text-[0.65rem] leading-snug text-[#fff]/80">{c.subtitle}</p>}
                  <span className="rounded-full bg-[#ffc21a] px-3 py-1.5 text-[0.6rem] font-bold text-[#0d0d0f]">Pedir presupuesto</span>
                  <span className="border-b border-[#fff]/60 text-[0.6rem] font-semibold">{c.link_label || "Ver carrocerías"}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-end gap-3 border-t border-line px-5 py-4">
          <button type="button" onClick={() => setC({})} className="mr-auto text-sm font-semibold text-muted hover:text-white">
            Usar los textos generales
          </button>
          <button type="button" onClick={onClose} className="btn-ghost px-5 py-2.5">
            Cancelar
          </button>
          <button type="button" onClick={save} className="btn-brand px-5 py-2.5">
            Listo
          </button>
        </div>
      </div>
    </div>,
    host,
  );
}
