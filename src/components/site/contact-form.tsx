"use client";

import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { useActionState } from "react";
import { LoaderCircle } from "lucide-react";
import { sendContact, type ContactState } from "@/app/(site)/actions";
import { DEFAULT_CONTACT_OPTIONS } from "@/lib/catalog";
import { FormGuard } from "./form-guard";

// Tarjeta oscura redondeada con borde y franja amarilla: se destaca sin encandilar.
const field =
  "mt-2 w-full rounded-xl border border-rule bg-paper px-4 py-3.5 text-base text-char placeholder:text-steel/50 outline-none transition-[border-color,box-shadow] duration-200 focus:border-brand focus:ring-4 focus:ring-brand/15 [&>option]:bg-paper [&>option]:text-char";
const lbl = "text-sm font-medium text-steel";

const norm = (t: string) =>
  t
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();

/** Busca la opción que corresponde a lo que viene de la página (ej. "Carrocería Térmicas" → "Carrocería térmica"). */
function matchOption(options: string[], wanted: string) {
  if (!wanted) return "";
  const w = norm(wanted);
  const exact = options.find((o) => norm(o) === w);
  if (exact) return exact;
  const stem = w.replace(/(es|s)$/, "").slice(0, -1);
  return options.find((o) => stem.length > 3 && norm(o).includes(stem)) ?? "";
}

export function ContactForm({
  defaultInterest = "",
  source = "home",
  options = DEFAULT_CONTACT_OPTIONS,
}: {
  defaultInterest?: string;
  source?: string;
  options?: string[];
}) {
  const [state, action, pending] = useActionState<ContactState, FormData>(
    sendContact,
    null,
  );
  const list = options.length ? options : DEFAULT_CONTACT_OPTIONS;
  const matched = matchOption(list, defaultInterest);
  const extra = defaultInterest && !matched ? defaultInterest : "";

  return (
    <div className="relative overflow-hidden rounded-[1.75rem] border border-brand/30 bg-surface shadow-[0_40px_80px_-40px_rgba(255,194,26,0.35)]">
      {/* Franja de seguridad amarilla y negra, como en los camiones */}
      <div
        aria-hidden
        className="h-2.5 bg-[repeating-linear-gradient(-45deg,#ffc21a_0_14px,#0d0d0f_14px_28px)]"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -right-24 -top-24 size-64 rounded-full bg-brand/10 blur-3xl"
      />
      <div className="relative p-5 sm:p-10">
        <div className="mb-7 flex flex-wrap items-center gap-x-3 gap-y-1">
          <span className="relative flex size-2.5">
            <span className="absolute inline-flex size-full animate-ping rounded-full bg-brand/60" />
            <span className="relative inline-flex size-2.5 rounded-full bg-brand" />
          </span>
          <p className="text-sm font-semibold text-char">Pedí tu presupuesto</p>
          <p className="ml-auto text-xs text-steel">
            Te respondemos por WhatsApp o email
          </p>
        </div>
        <AnimatePresence>
          {state?.ok && (
            <motion.div
              className="absolute inset-0 z-10 flex flex-col justify-center bg-surface p-6 sm:p-10"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5 }}
            >
              <p className="h-display text-3xl">Consulta enviada</p>
              <p className="mt-3 max-w-sm text-steel">{state.message}</p>
            </motion.div>
          )}
        </AnimatePresence>

        <form action={action} className="space-y-5">
          <input type="hidden" name="source" value={source} />
          <FormGuard />

          <div className="grid gap-6 sm:grid-cols-2">
            <label className="block">
              <span className={lbl}>Nombre</span>
              <input
                name="name"
                required
                className={field}
                autoComplete="name"
              />
            </label>
            <label className="block">
              <span className={lbl}>Teléfono o WhatsApp</span>
              <input
                name="phone"
                type="tel"
                className={field}
                autoComplete="tel"
              />
            </label>
          </div>
          <label className="block">
            <span className={lbl}>Email</span>
            <input
              name="email"
              type="email"
              className={field}
              autoComplete="email"
            />
          </label>
          <label className="block">
            <span className={lbl}>Qué necesitás</span>
            <select
              name="interest"
              defaultValue={matched || extra}
              className={field}
            >
              <option value="">Elegí una opción</option>
              {extra && <option value={extra}>{extra}</option>}
              {list.map((o) => (
                <option key={o} value={o}>
                  {o}
                </option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className={lbl}>Mensaje</span>
            <textarea
              name="message"
              rows={3}
              className={field + " resize-none"}
              placeholder="Marca y modelo del chasis, medidas, uso"
            />
          </label>

          {state && !state.ok && (
            <p className="rounded-xl border border-red-400/30 bg-red-400/10 px-4 py-3 text-sm font-medium text-red-300">
              {state.message}
            </p>
          )}

          <p className="text-xs leading-relaxed text-steel">
            Al enviar aceptás que usemos tus datos solo para responder tu
            consulta, según nuestra{" "}
            <Link
              href="/privacidad"
              className="underline underline-offset-2 hover:text-brand"
            >
              política de privacidad
            </Link>
            .
          </p>

          <button
            type="submit"
            disabled={pending}
            className="btn-yellow w-full py-4 text-base disabled:opacity-60 sm:w-auto sm:px-10"
          >
            {pending && <LoaderCircle className="size-4 animate-spin" />}
            {pending ? "Enviando" : "Enviar consulta"}
          </button>
        </form>
      </div>
    </div>
  );
}
