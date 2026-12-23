"use client";

import { ChevronDown, LoaderCircle, Pencil, Save } from "lucide-react";
import { useActionState, useState } from "react";
import { useFormStatus } from "react-dom";
import { savePageTexts } from "@/app/admin/actions";
import type { PageKey } from "@/lib/types";
import { Field, FormMessage, inputCls } from "./ui";

/**
 * Bloque desplegable arriba de Usados / Catálogo / Trabajos para cambiar
 * el título y la descripción de esa página de la web.
 */
export function PageTextsForm({
  page,
  url,
  values,
}: {
  page: PageKey;
  url: string;
  values: { title: string; text: string; empty: string };
}) {
  const [open, setOpen] = useState(false);
  const [state, action] = useActionState(savePageTexts, null);
  return (
    <div className="card mb-6 overflow-hidden">
      <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} className="flex w-full items-center gap-3 px-5 py-4 text-left">
        <Pencil className="size-4 text-brand" />
        <span className="flex-1">
          <span className="block text-sm font-bold">Textos de la página {url}</span>
          <span className="block truncate text-xs text-dim">{values.text}</span>
        </span>
        <ChevronDown className={"size-4 text-muted transition-transform " + (open ? "rotate-180" : "")} />
      </button>
      {open && (
        <form action={action} className="space-y-5 border-t border-line p-5">
          <input type="hidden" name="page" value={page} />
          <div className="grid gap-5 lg:grid-cols-2">
            <Field label="Título grande" hint="Cada renglón en una línea nueva.">
              <textarea name="title" rows={2} defaultValue={values.title} className={inputCls + " font-semibold"} />
            </Field>
            <Field label="Descripción" help="Es el texto que va debajo del título. Una o dos frases.">
              <textarea name="text" rows={3} defaultValue={values.text} className={inputCls} />
            </Field>
          </div>
          <Field label="Texto cuando no hay nada publicado" help="Se ve si la lista está vacía (por ejemplo, cuando no hay usados en venta).">
            <input name="empty" defaultValue={values.empty} className={inputCls} />
          </Field>
          <div className="flex flex-wrap items-center gap-4">
            <SaveBtn />
            <a href={url} target="_blank" className="text-sm font-semibold text-muted hover:text-white">
              Ver la página
            </a>
          </div>
          <FormMessage state={state} />
        </form>
      )}
    </div>
  );
}

function SaveBtn() {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className="btn-brand py-3 disabled:opacity-60">
      {pending ? <LoaderCircle className="size-4 animate-spin" /> : <Save className="size-4" />}
      {pending ? "Guardando…" : "Guardar textos"}
    </button>
  );
}
