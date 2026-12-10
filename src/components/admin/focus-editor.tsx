"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import type { MediaAsset } from "@/lib/types";
import { mediaUrl } from "@/lib/cloudinary";

export type Crop = { label: string; aspect: string };
type Point = { x: number; y: number };

export const focusStyle = (focus?: Point) => (focus ? { objectPosition: `${focus.x}% ${focus.y}%` } : undefined);

const clamp = (n: number) => Math.min(100, Math.max(0, Math.round(n)));

/**
 * Editor de encuadre: tocás la parte importante de la foto (el camión, una cara)
 * y la web la mantiene visible en todos los recortes (computadora, celular, tarjetas).
 */
export function FocusEditor({
  asset,
  crops,
  onSave,
  onClose,
}: {
  asset: MediaAsset;
  crops: Crop[];
  onSave: (p: Point) => void;
  onClose: () => void;
}) {
  const [point, setPoint] = useState<Point>(asset.focus ?? { x: 50, y: 50 });
  const imgRef = useRef<HTMLImageElement>(null);
  const dragging = useRef(false);
  const src = mediaUrl(asset, 1400);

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

  const pick = (clientX: number, clientY: number) => {
    const r = imgRef.current?.getBoundingClientRect();
    if (!r) return;
    setPoint({ x: clamp(((clientX - r.left) / r.width) * 100), y: clamp(((clientY - r.top) / r.height) * 100) });
  };

  const host = typeof document !== "undefined" ? document.getElementById("admin-root") ?? document.body : null;
  if (!host) return null;

  return createPortal(
    <div className="fixed inset-0 z-[80] grid place-items-center bg-black/70 p-3 sm:p-6" role="dialog" aria-modal aria-label="Encuadrar foto" onClick={onClose}>
      <div className="card flex max-h-full w-full max-w-5xl flex-col overflow-hidden" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between gap-4 border-b border-line px-5 py-4">
          <div>
            <h2 className="font-bold">Encuadrar foto</h2>
            <p className="text-sm text-dim">Tocá o arrastrá sobre lo más importante de la foto. Eso queda siempre a la vista.</p>
          </div>
          <button type="button" onClick={onClose} className="grid size-9 shrink-0 place-items-center rounded-lg border border-line text-muted hover:text-white" aria-label="Cerrar">
            <X className="size-4" />
          </button>
        </div>

        <div className="grid gap-6 overflow-y-auto p-5 lg:grid-cols-[1.4fr_1fr]">
          <div className="grid place-items-center rounded-xl bg-ink p-2">
            <div
              className="relative cursor-crosshair touch-none select-none"
              onPointerDown={(e) => {
                dragging.current = true;
                (e.target as Element).setPointerCapture?.(e.pointerId);
                pick(e.clientX, e.clientY);
              }}
              onPointerMove={(e) => dragging.current && pick(e.clientX, e.clientY)}
              onPointerUp={() => (dragging.current = false)}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img ref={imgRef} src={src} alt="" draggable={false} className="block max-h-[55vh] w-auto max-w-full rounded-lg" />
              <span
                className="pointer-events-none absolute size-9 -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] border-brand shadow-[0_0_0_2px_rgba(0,0,0,0.55)]"
                style={{ left: `${point.x}%`, top: `${point.y}%` }}
              >
                <span className="absolute left-1/2 top-1/2 size-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-brand" />
              </span>
            </div>
          </div>

          <div className="space-y-4">
            <p className="text-xs font-bold tracking-[0.15em] text-muted uppercase">Vista previa</p>
            {crops.map((c) => (
              <figure key={c.label + c.aspect}>
                <div className="overflow-hidden rounded-lg border border-line bg-ink" style={{ aspectRatio: c.aspect }}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={mediaUrl(asset, 800)} alt="" className="h-full w-full object-cover" style={focusStyle(point)} />
                </div>
                <figcaption className="mt-1.5 text-xs text-dim">{c.label}</figcaption>
              </figure>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-end gap-3 border-t border-line px-5 py-4">
          <button type="button" onClick={() => setPoint({ x: 50, y: 50 })} className="mr-auto text-sm font-semibold text-muted hover:text-white">
            Volver al centro
          </button>
          <button type="button" onClick={onClose} className="btn-ghost px-5 py-2.5">
            Cancelar
          </button>
          <button type="button" onClick={() => onSave(point)} className="btn-brand px-5 py-2.5">
            Usar este encuadre
          </button>
        </div>
      </div>
    </div>,
    host,
  );
}
