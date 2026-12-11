"use client";

import { ArrowDown, ArrowUp, Plus, RotateCcw, Trash2 } from "lucide-react";
import { useState } from "react";
import { DEFAULT_CONTACT_OPTIONS } from "@/lib/catalog";
import { inputCls } from "./ui";

/** Lista editable de opciones de "Qué necesitás" (formulario de consulta). */
export function OptionsEditor({ name, initial }: { name: string; initial: string[] }) {
  const [items, setItems] = useState<{ id: number; text: string }[]>(() =>
    (initial.length ? initial : DEFAULT_CONTACT_OPTIONS).map((text, id) => ({ id, text })),
  );
  const [nextId, setNextId] = useState(1000);
  const clean = items.map((i) => i.text.trim()).filter(Boolean);

  const update = (id: number, text: string) => setItems((cur) => cur.map((i) => (i.id === id ? { ...i, text } : i)));
  const move = (from: number, to: number) =>
    setItems((cur) => {
      if (to < 0 || to >= cur.length) return cur;
      const next = [...cur];
      const [it] = next.splice(from, 1);
      next.splice(to, 0, it);
      return next;
    });
  const add = () => {
    setItems((cur) => [...cur, { id: nextId, text: "" }]);
    setNextId((n) => n + 1);
  };

  return (
    <div>
      <input type="hidden" name={name} value={JSON.stringify(clean)} />
      <ul className="space-y-2">
        {items.map((it, i) => (
          <li key={it.id} className="flex items-center gap-2">
            <span className="w-6 shrink-0 text-right text-xs tabular-nums text-dim">{i + 1}</span>
            <input
              value={it.text}
              onChange={(e) => update(it.id, e.target.value)}
              maxLength={80}
              placeholder="Ej: Carrocería térmica"
              className={inputCls}
              autoFocus={it.id >= 1000 && it.text === ""}
            />
            <button type="button" onClick={() => move(i, i - 1)} disabled={i === 0} className="grid size-9 shrink-0 place-items-center rounded-lg border border-line text-muted hover:text-white disabled:opacity-30" aria-label="Subir">
              <ArrowUp className="size-4" />
            </button>
            <button type="button" onClick={() => move(i, i + 1)} disabled={i === items.length - 1} className="grid size-9 shrink-0 place-items-center rounded-lg border border-line text-muted hover:text-white disabled:opacity-30" aria-label="Bajar">
              <ArrowDown className="size-4" />
            </button>
            <button type="button" onClick={() => setItems((cur) => cur.filter((x) => x.id !== it.id))} className="grid size-9 shrink-0 place-items-center rounded-lg border border-line text-muted hover:border-red-400 hover:text-red-300" aria-label="Borrar opción">
              <Trash2 className="size-4" />
            </button>
          </li>
        ))}
      </ul>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <button type="button" onClick={add} className="btn-ghost px-4 py-2 text-sm">
          <Plus className="size-4" /> Agregar opción
        </button>
        <button
          type="button"
          onClick={() => setItems(DEFAULT_CONTACT_OPTIONS.map((text, id) => ({ id: id + nextId, text })))}
          className="flex items-center gap-1.5 text-sm font-semibold text-muted hover:text-white"
        >
          <RotateCcw className="size-3.5" /> Volver a las de fábrica
        </button>
        <span className="text-xs text-dim">{clean.length} opciones · se ven en todos los formularios de consulta</span>
      </div>
    </div>
  );
}
