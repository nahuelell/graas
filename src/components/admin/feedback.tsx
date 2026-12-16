"use client";

import { AnimatePresence, motion } from "motion/react";
import { CircleAlert, CircleCheck, Trash2, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

/*
 * Avisos del panel: carteles abajo ("Usado borrado") y ventana de confirmación propia
 * (en lugar del cartel gris del navegador). Se usan con toast(...) y confirmDialog(...).
 */

type Toast = { id: number; text: string; tone: "ok" | "error" };
type Ask = { title: string; body?: string; confirm?: string; resolve: (v: boolean) => void };

const TOAST = "graas:toast";
const ASK = "graas:confirm";

export function toast(text: string, tone: Toast["tone"] = "ok") {
  window.dispatchEvent(new CustomEvent(TOAST, { detail: { text, tone } }));
}

export function confirmDialog(opts: { title: string; body?: string; confirm?: string }) {
  return new Promise<boolean>((resolve) => window.dispatchEvent(new CustomEvent(ASK, { detail: { ...opts, resolve } })));
}

/**
 * Saca una fila de la lista al instante (con animación) y la borra en el servidor.
 * Si el servidor falla, la fila vuelve a aparecer y se avisa.
 */
export async function removeOptimistic(el: HTMLElement | null, run: () => Promise<{ ok: boolean } | void>, doneText: string) {
  const row = el?.closest<HTMLElement>("[data-row]") ?? el;
  if (row) {
    row.style.height = `${row.offsetHeight}px`;
    row.style.overflow = "hidden";
    row.style.transition = "opacity .25s ease, transform .25s ease, height .35s .15s ease, padding .35s .15s ease, margin .35s .15s ease";
    requestAnimationFrame(() => {
      row.style.opacity = "0";
      row.style.transform = "translateX(24px)";
      row.style.height = "0px";
      row.style.paddingTop = row.style.paddingBottom = "0px";
      row.style.marginTop = row.style.marginBottom = "0px";
      row.style.borderWidth = "0px";
      row.style.pointerEvents = "none";
    });
  }
  let ok = false;
  try {
    const r = await run();
    ok = !r || r.ok;
  } catch {
    ok = false;
  }
  if (ok) {
    toast(doneText);
  } else {
    if (row) row.removeAttribute("style");
    toast("No se pudo borrar. Probá de nuevo.", "error");
  }
  return ok;
}

export function Feedback() {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [ask, setAsk] = useState<Ask | null>(null);
  const seq = useRef(0);
  const confirmBtn = useRef<HTMLButtonElement>(null);

  const answer = (v: boolean) => {
    ask?.resolve(v);
    setAsk(null);
  };

  useEffect(() => {
    const onToast = (e: Event) => {
      const { text, tone } = (e as CustomEvent).detail as Omit<Toast, "id">;
      const id = ++seq.current;
      setToasts((t) => [...t.slice(-2), { id, text, tone }]);
      setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3800);
    };
    const onAsk = (e: Event) => setAsk((e as CustomEvent).detail as Ask);
    window.addEventListener(TOAST, onToast);
    window.addEventListener(ASK, onAsk);
    return () => {
      window.removeEventListener(TOAST, onToast);
      window.removeEventListener(ASK, onAsk);
    };
  }, []);

  useEffect(() => {
    if (!ask) return;
    confirmBtn.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") answer(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  });

  return (
    <>
      <AnimatePresence>
        {ask && (
          <motion.div
            className="fixed inset-0 z-[88] grid place-items-center bg-black/60 p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => answer(false)}
          >
            <motion.div
              role="alertdialog"
              aria-modal
              aria-labelledby="confirm-title"
              className="card w-full max-w-md p-6"
              initial={{ y: 12, scale: 0.98 }}
              animate={{ y: 0, scale: 1 }}
              exit={{ y: 12, scale: 0.98 }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-start gap-3">
                <span className="grid size-10 shrink-0 place-items-center rounded-full bg-red-500/15 text-red-300">
                  <Trash2 className="size-5" />
                </span>
                <div>
                  <h2 id="confirm-title" className="font-bold">
                    {ask.title}
                  </h2>
                  {ask.body && <p className="mt-1 text-sm text-muted">{ask.body}</p>}
                </div>
              </div>
              <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                <button type="button" onClick={() => answer(false)} className="btn-ghost whitespace-nowrap py-3">
                  Cancelar
                </button>
                <button
                  ref={confirmBtn}
                  type="button"
                  onClick={() => answer(true)}
                  className="btn whitespace-nowrap bg-red-500 py-3 text-white hover:bg-red-600"
                >
                  <Trash2 className="size-4" /> {ask.confirm ?? "Borrar"}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="pointer-events-none fixed inset-x-0 bottom-5 z-[89] flex flex-col items-center gap-2 px-4" aria-live="polite">
        <AnimatePresence>
          {toasts.map((t) => (
            <motion.div
              key={t.id}
              layout
              initial={{ opacity: 0, y: 16, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.96 }}
              className={cn(
                "pointer-events-auto flex items-center gap-3 rounded-full border px-5 py-3 text-sm font-semibold shadow-2xl backdrop-blur",
                t.tone === "ok" ? "border-wa/40 bg-panel/95 text-white" : "border-red-400/50 bg-panel/95 text-red-300",
              )}
            >
              {t.tone === "ok" ? <CircleCheck className="size-4 text-wa" /> : <CircleAlert className="size-4" />}
              {t.text}
              <button type="button" aria-label="Cerrar" onClick={() => setToasts((x) => x.filter((y) => y.id !== t.id))} className="text-dim hover:text-white">
                <X className="size-3.5" />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </>
  );
}
