"use client";

import { useState } from "react";
import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import type { MediaAsset, TeamMember } from "@/lib/types";
import { ImageUploader } from "./image-uploader";
import { inputCls } from "./ui";

const newId = () => Math.random().toString(36).slice(2, 10);

/** Tarjetas del equipo: foto, nombre y puesto. Se guardan como JSON en un input oculto. */
export function TeamEditor({ name, initial = [] }: { name: string; initial?: TeamMember[] }) {
  const [members, setMembers] = useState<TeamMember[]>(initial);

  const update = (id: string, patch: Partial<TeamMember>) => setMembers((list) => list.map((m) => (m.id === id ? { ...m, ...patch } : m)));
  const move = (i: number, d: number) =>
    setMembers((list) => {
      const j = i + d;
      if (j < 0 || j >= list.length) return list;
      const next = [...list];
      [next[i], next[j]] = [next[j], next[i]];
      return next;
    });

  return (
    <div className="space-y-4">
      <input type="hidden" name={name} value={JSON.stringify(members)} />
      <p className="text-xs text-dim">Fotos verticales (4:5), unos 800 × 1000 px. Con el botón de encuadre elegís que no se corte la cara.</p>
      {members.map((m, i) => (
        <div key={m.id} className="grid gap-4 rounded-xl border border-line bg-ink p-4 sm:grid-cols-[8rem_1fr]">
          <ImageUploader
            folder="sitio"
            multiple={false}
            label="Foto"
            aspect="4/5"
            crops={[{ label: "Tarjeta del equipo (4:5)", aspect: "4/5" }]}
            initial={m.photo ? [m.photo] : []}
            onChange={(items: MediaAsset[]) => update(m.id, { photo: items[0] ?? null })}
          />
          <div className="space-y-3">
            <input value={m.name} onChange={(e) => update(m.id, { name: e.target.value })} placeholder="Nombre (ej: Javier Graas)" className={inputCls} />
            <input value={m.role ?? ""} onChange={(e) => update(m.id, { role: e.target.value })} placeholder="Puesto (ej: Jefe de taller)" className={inputCls} />
            <div className="flex gap-2">
              <button type="button" onClick={() => move(i, -1)} className="grid size-9 place-items-center rounded-lg border border-line text-muted hover:text-white" aria-label="Subir">
                <ArrowUp className="size-4" />
              </button>
              <button type="button" onClick={() => move(i, 1)} className="grid size-9 place-items-center rounded-lg border border-line text-muted hover:text-white" aria-label="Bajar">
                <ArrowDown className="size-4" />
              </button>
              <button
                type="button"
                onClick={() => setMembers((list) => list.filter((x) => x.id !== m.id))}
                className="ml-auto flex items-center gap-2 rounded-lg border border-line px-3 text-xs font-semibold text-muted hover:border-red-400 hover:text-red-300"
              >
                <Trash2 className="size-4" /> Quitar
              </button>
            </div>
          </div>
        </div>
      ))}
      <button
        type="button"
        onClick={() => setMembers((list) => [...list, { id: newId(), name: "", role: "", photo: null }])}
        className="flex items-center gap-2 text-sm font-semibold text-brand hover:underline"
      >
        <Plus className="size-4" /> Agregar persona
      </button>
      {members.length === 0 && <p className="text-xs text-dim">Si no cargás a nadie, la sección “Nuestro equipo” no aparece en la web.</p>}
    </div>
  );
}
