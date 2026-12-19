"use client";

import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { inputCls } from "./ui";

export type ItemField = { key: string; label: string; placeholder?: string; rows?: number; hint?: string };

/**
 * Lista editable de tarjetas (características, rubros, pasos, preguntas...).
 * Cada tarjeta tiene sus campos; se pueden agregar, borrar y ordenar.
 */
export function ItemsEditor({
  name,
  initial,
  fields,
  addLabel = "Agregar",
  max = 30,
  numbered = false,
}: {
  name: string;
  initial: Record<string, string>[];
  fields: ItemField[];
  addLabel?: string;
  max?: number;
  numbered?: boolean;
}) {
  const [items, setItems] = useState(() => initial.map((it, i) => ({ _id: i, ...it })));
  const [next, setNext] = useState(initial.length + 1);
  const value = items.map(({ _id, ...rest }) => (void _id, rest));

  const set = (id: number, key: string, v: string) => setItems((cur) => cur.map((it) => (it._id === id ? { ...it, [key]: v } : it)));
  const move = (from: number, to: number) =>
    setItems((cur) => {
      if (to < 0 || to >= cur.length) return cur;
      const n = [...cur];
      const [it] = n.splice(from, 1);
      n.splice(to, 0, it);
      return n;
    });

  return (
    <div>
      <input type="hidden" name={name} value={JSON.stringify(value)} />
      <ol className="space-y-3">
        {items.map((it, i) => (
          <li key={it._id} className="rounded-2xl border border-line bg-ink p-4">
            <div className="mb-3 flex items-center gap-2">
              <span className="text-xs font-bold text-dim">{numbered ? `Paso ${i + 1}` : `#${i + 1}`}</span>
              <div className="ml-auto flex gap-1">
                <Btn label="Subir" disabled={i === 0} onClick={() => move(i, i - 1)}>
                  <ArrowUp className="size-4" />
                </Btn>
                <Btn label="Bajar" disabled={i === items.length - 1} onClick={() => move(i, i + 1)}>
                  <ArrowDown className="size-4" />
                </Btn>
                <Btn label="Borrar" danger onClick={() => setItems((cur) => cur.filter((x) => x._id !== it._id))}>
                  <Trash2 className="size-4" />
                </Btn>
              </div>
            </div>
            <div className="space-y-3">
              {fields.map((f) => (
                <label key={f.key} className="block">
                  <span className="mb-1 block text-xs font-semibold text-muted">{f.label}</span>
                  {f.rows && f.rows > 1 ? (
                    <textarea
                      value={(it as Record<string, string | number>)[f.key] as string ?? ""}
                      onChange={(e) => set(it._id, f.key, e.target.value)}
                      rows={f.rows}
                      placeholder={f.placeholder}
                      className={inputCls}
                    />
                  ) : (
                    <input
                      value={(it as Record<string, string | number>)[f.key] as string ?? ""}
                      onChange={(e) => set(it._id, f.key, e.target.value)}
                      placeholder={f.placeholder}
                      className={inputCls + " font-semibold"}
                    />
                  )}
                  {f.hint && <span className="mt-1 block text-xs text-dim">{f.hint}</span>}
                </label>
              ))}
            </div>
          </li>
        ))}
      </ol>
      {items.length < max && (
        <button
          type="button"
          onClick={() => {
            setItems((cur) => [...cur, { _id: next, ...Object.fromEntries(fields.map((f) => [f.key, ""])) }]);
            setNext((n) => n + 1);
          }}
          className="mt-3 flex w-full items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-line px-4 py-4 text-sm font-semibold text-muted transition hover:border-brand hover:text-brand"
        >
          <Plus className="size-4" /> {addLabel}
        </button>
      )}
    </div>
  );
}

function Btn({ children, label, onClick, danger, disabled }: { children: React.ReactNode; label: string; onClick: () => void; danger?: boolean; disabled?: boolean }) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      onClick={onClick}
      disabled={disabled}
      className={
        "grid size-8 place-items-center rounded-lg border border-line text-muted transition disabled:opacity-30 " +
        (danger ? "hover:border-red-400 hover:text-red-300" : "hover:border-brand hover:text-brand")
      }
    >
      {children}
    </button>
  );
}
