"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useFormStatus } from "react-dom";
import { AnimatePresence, motion } from "motion/react";
import { ArrowLeft, CircleAlert, ExternalLink, LoaderCircle, LogOut, Save } from "lucide-react";
import type { FormState } from "@/app/admin/actions";
import { cn } from "@/lib/utils";
import { FormMessage } from "./ui";

/** Foto del formulario (sin archivos) para saber si hay cambios sin guardar. */
function snapshot(form: HTMLFormElement | null) {
  if (!form) return "";
  const out: string[] = [];
  new FormData(form).forEach((v, k) => {
    if (typeof v === "string" && !k.startsWith("$") && k !== "_exit") out.push(`${k}=${v}`);
  });
  return out.join("&");
}

/**
 * Barra de abajo de cada formulario del panel:
 * Guardar · Guardar y salir · Cancelar (avisa si hay cambios sin guardar) · Ver en la web.
 * También avisa si se intenta salir por el menú o cerrando la pestaña con cambios pendientes.
 */
export function FormFooter({ state, backHref, backLabel = "Volver", viewHref }: { state: FormState; backHref: string; backLabel?: string; viewHref?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const base = useRef("");
  const router = useRouter();
  const [dirty, setDirty] = useState(false);
  const [leaveTo, setLeaveTo] = useState<string | null>(null);

  const form = () => ref.current?.closest("form") ?? null;
  const check = useCallback(() => setDirty(snapshot(ref.current?.closest("form") ?? null) !== base.current), []);

  // Toma la foto inicial (y de nuevo después de guardar bien).
  useEffect(() => {
    const t = setTimeout(() => {
      base.current = snapshot(ref.current?.closest("form") ?? null);
      setDirty(false);
    }, 400);
    return () => clearTimeout(t);
  }, [state]);

  // Revisa cambios al escribir y también cuando cambian fotos/listas (inputs ocultos).
  useEffect(() => {
    const f = ref.current?.closest("form");
    if (!f) return;
    const obs = new MutationObserver(check);
    obs.observe(f, { subtree: true, attributes: true, attributeFilter: ["value"], childList: true });
    // al tocar botones (subir/borrar fotos, ordenar) el cambio llega un instante después
    const later = () => setTimeout(check, 60);
    f.addEventListener("input", check);
    f.addEventListener("change", check);
    f.addEventListener("click", later);
    return () => {
      obs.disconnect();
      f.removeEventListener("input", check);
      f.removeEventListener("change", check);
      f.removeEventListener("click", later);
    };
  }, [check]);

  // Avisos al salir con cambios: cerrar pestaña o tocar otro lugar del panel.
  useEffect(() => {
    if (!dirty) return;
    const onUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
    };
    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element | null)?.closest?.("a");
      if (!a || a.target === "_blank" || e.metaKey || e.ctrlKey) return;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin || url.pathname === location.pathname) return;
      e.preventDefault();
      e.stopPropagation();
      setLeaveTo(url.pathname + url.search);
    };
    window.addEventListener("beforeunload", onUnload);
    document.addEventListener("click", onClick, true);
    return () => {
      window.removeEventListener("beforeunload", onUnload);
      document.removeEventListener("click", onClick, true);
    };
  }, [dirty]);

  const cancel = () => (dirty ? setLeaveTo(backHref) : router.push(backHref));
  const leave = () => {
    const to = leaveTo ?? backHref;
    setDirty(false);
    setLeaveTo(null);
    base.current = snapshot(form());
    router.push(to);
  };

  return (
    <div ref={ref} className="sticky bottom-0 z-20 -mx-1 border-t border-line bg-ink/92 px-1 py-4 backdrop-blur">
      <div className="flex flex-wrap items-center gap-3">
        <SaveButtons />
        <button type="button" onClick={cancel} className="flex items-center gap-2 rounded-full px-4 py-3 text-sm font-semibold text-muted transition hover:bg-panel-2 hover:text-white">
          <ArrowLeft className="size-4" /> {dirty ? "Cancelar" : backLabel}
        </button>
        {viewHref && (
          <Link href={viewHref} target="_blank" className="flex items-center gap-1.5 text-sm font-semibold text-muted hover:text-white">
            Ver en la web <ExternalLink className="size-3.5" />
          </Link>
        )}
        <span className={cn("ml-auto hidden items-center gap-2 text-xs font-semibold sm:flex", dirty ? "text-brand" : "text-dim")}>
          <span className={cn("size-2 rounded-full", dirty ? "bg-brand" : "bg-wa")} />
          {dirty ? "Hay cambios sin guardar" : "Todo guardado"}
        </span>
      </div>
      <div className="mt-3 empty:hidden">
        <FormMessage state={state} />
      </div>

      {leaveTo &&
        createPortal(
          <AnimatePresence>
            {leaveTo && (
              <motion.div
                className="fixed inset-0 z-[85] grid place-items-center bg-black/60 p-4"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setLeaveTo(null)}
              >
                <motion.div
                  role="alertdialog"
                  aria-modal
                  aria-labelledby="leave-title"
                  className="card w-full max-w-lg p-6"
                  initial={{ y: 12, scale: 0.98 }}
                  animate={{ y: 0, scale: 1 }}
                  exit={{ y: 12, scale: 0.98 }}
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="flex items-start gap-3">
                    <CircleAlert className="mt-0.5 size-5 shrink-0 text-brand" />
                    <div>
                      <h2 id="leave-title" className="font-bold">Tenés cambios sin guardar</h2>
                      <p className="mt-1 text-sm text-muted">Si salís ahora, se pierden. ¿Qué querés hacer?</p>
                    </div>
                  </div>
                  <div className="mt-6 flex flex-col gap-2 sm:flex-row-reverse">
                    <button
                      type="button"
                      onClick={() => {
                        setLeaveTo(null);
                        const f = form();
                        const exit = f?.querySelector<HTMLButtonElement>('button[name="_exit"]');
                        if (exit) f?.requestSubmit(exit);
                      }}
                      className="btn-brand whitespace-nowrap py-3"
                    >
                      <Save className="size-4" /> Guardar y salir
                    </button>
                    <button type="button" onClick={() => setLeaveTo(null)} className="btn-ghost whitespace-nowrap py-3">
                      Seguir editando
                    </button>
                    <button type="button" onClick={leave} className="whitespace-nowrap rounded-full px-4 py-3 text-sm font-semibold text-red-300 hover:bg-red-500/10 sm:mr-auto">
                      Salir sin guardar
                    </button>
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.getElementById("admin-root") ?? document.body,
        )}
    </div>
  );
}

function SaveButtons() {
  const { pending, data } = useFormStatus();
  const exiting = pending && data?.get("_exit");
  return (
    <>
      <button type="submit" disabled={pending} className="btn-brand py-3.5 disabled:opacity-60">
        {pending && !exiting ? <LoaderCircle className="size-4 animate-spin" /> : <Save className="size-4" />}
        {pending && !exiting ? "Guardando…" : "Guardar"}
      </button>
      <button type="submit" name="_exit" value="1" disabled={pending} className="btn-ghost py-3.5 disabled:opacity-60">
        {exiting ? <LoaderCircle className="size-4 animate-spin" /> : <LogOut className="size-4" />}
        {exiting ? "Guardando…" : "Guardar y salir"}
      </button>
    </>
  );
}
