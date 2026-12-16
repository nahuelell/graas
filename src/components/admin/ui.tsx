"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { useFormStatus } from "react-dom";
import { CircleAlert, CircleCheck, CircleHelp, LoaderCircle, Save } from "lucide-react";
import { cn } from "@/lib/utils";

export const inputCls =
  "w-full rounded-xl border border-line bg-ink px-4 py-3 text-sm text-white placeholder:text-dim outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/20";

/**
 * Signo "?" que explica qué hacer en ese lugar. Se abre al tocarlo (celular) o al pasar el mouse.
 */
export function Help({ children, className }: { children: ReactNode; className?: string }) {
  const [hover, setHover] = useState(false);
  const [pinned, setPinned] = useState(false);
  const open = hover || pinned;
  const setOpen = (v: boolean) => {
    setHover(v);
    if (!v) setPinned(false);
  };
  const id = useId();
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    if (!open) return;
    const close = (e: Event) => !ref.current?.contains(e.target as Node) && setOpen(false);
    document.addEventListener("pointerdown", close);
    return () => document.removeEventListener("pointerdown", close);
  }, [open]);
  return (
    <span ref={ref} className={cn("relative inline-flex align-middle normal-case", className)} onMouseLeave={() => setHover(false)}>
      <button
        type="button"
        aria-label="Ayuda"
        aria-expanded={open}
        aria-describedby={open ? id : undefined}
        onMouseEnter={() => setHover(true)}
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setPinned((p) => !p);
        }}
        className="grid size-5 place-items-center rounded-full text-dim transition hover:text-brand focus-visible:text-brand"
      >
        <CircleHelp className="size-4" />
      </button>
      <AnimatePresence>
        {open && (
          <motion.span
            id={id}
            role="tooltip"
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 4 }}
            transition={{ duration: 0.15 }}
            className="absolute left-1/2 top-full z-50 mt-2 block w-64 -translate-x-1/2 rounded-xl border border-line bg-panel p-3 text-xs leading-relaxed font-normal tracking-normal text-white shadow-2xl max-sm:left-auto max-sm:right-[-0.5rem] max-sm:translate-x-0"
          >
            {children}
          </motion.span>
        )}
      </AnimatePresence>
    </span>
  );
}

export function Field({
  label,
  hint,
  help,
  children,
  className,
}: {
  label: string;
  hint?: string;
  help?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <label className={cn("block", className)}>
      <span className="mb-1.5 flex items-center gap-1.5 text-xs font-bold tracking-wide text-muted uppercase">
        {label}
        {help && <Help>{help}</Help>}
      </span>
      {children}
      {hint && <span className="mt-1.5 block text-xs text-dim">{hint}</span>}
    </label>
  );
}

export function Toggle({ name, defaultChecked, label, hint, help }: { name: string; defaultChecked?: boolean; label: string; hint?: string; help?: ReactNode }) {
  return (
    <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-line bg-ink p-4 transition hover:border-white/20">
      <input type="checkbox" name={name} defaultChecked={defaultChecked} className="peer sr-only" />
      <span className="relative mt-0.5 h-6 w-11 shrink-0 rounded-full bg-panel-2 transition peer-checked:bg-brand after:absolute after:left-0.5 after:top-0.5 after:size-5 after:rounded-full after:bg-[#fff] after:transition peer-checked:after:translate-x-5" />
      <span>
        <span className="flex items-center gap-1.5 text-sm font-semibold">
          {label}
          {help && <Help>{help}</Help>}
        </span>
        {hint && <span className="block text-xs text-dim">{hint}</span>}
      </span>
    </label>
  );
}

export function Section({ title, description, help, children }: { title: string; description?: string; help?: ReactNode; children: ReactNode }) {
  return (
    <section className="card p-6 sm:p-7">
      <h2 className="flex items-center gap-2 text-base font-bold">
        {title}
        {help && <Help>{help}</Help>}
      </h2>
      {description && <p className="mt-1 text-sm text-dim">{description}</p>}
      <div className="mt-5 space-y-5">{children}</div>
    </section>
  );
}

export function SubmitButton({ children = "Guardar", className }: { children?: ReactNode; className?: string }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className={cn("btn-brand py-3.5 disabled:opacity-60", className)}>
      {pending ? <LoaderCircle className="size-4 animate-spin" /> : <Save className="size-4" />}
      {pending ? "Guardando..." : children}
    </button>
  );
}

export function FormMessage({ state }: { state: { ok: boolean; message: string } | null }) {
  return (
    <AnimatePresence>
      {state && (
        <motion.p
          key={state.message}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          className={cn(
            "flex items-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold",
            state.ok ? "bg-wa/15 text-wa" : "bg-red-500/15 text-red-300",
          )}
        >
          {state.ok ? <CircleCheck className="size-4" /> : <CircleAlert className="size-4" />}
          {state.message}
        </motion.p>
      )}
    </AnimatePresence>
  );
}

export function PageTitle({ title, description, action }: { title: string; description?: string; action?: ReactNode }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="h-display text-4xl sm:text-5xl">{title}</h1>
        {description && <p className="mt-2 text-sm text-muted">{description}</p>}
      </div>
      {action}
    </div>
  );
}
