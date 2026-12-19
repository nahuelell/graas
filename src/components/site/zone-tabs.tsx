"use client";

import Link from "next/link";
import { useId, useState } from "react";
import { cn } from "@/lib/utils";

type Group = { provincia: string; zonas: { slug: string; ciudad: string; km: number }[] };

/**
 * Ciudades donde trabajamos, con una pestaña por provincia.
 * Todos los links quedan en la página (las pestañas solo esconden), así Google los sigue igual.
 */
export function ZoneTabs({ groups, initial }: { groups: Group[]; initial?: string }) {
  const base = useId();
  const visible = groups.filter((g) => g.zonas.length);
  const [active, setActive] = useState(() => Math.max(0, visible.findIndex((g) => g.provincia === initial)));

  return (
    <div>
      <div role="tablist" aria-label="Provincias" className="-mx-1 flex gap-1 overflow-x-auto border-b border-rule px-1 [scrollbar-width:none]">
        {visible.map((g, i) => {
          const on = i === active;
          return (
            <button
              key={g.provincia}
              role="tab"
              id={`${base}-t${i}`}
              aria-selected={on}
              aria-controls={`${base}-p${i}`}
              onClick={() => setActive(i)}
              className={cn(
                "relative shrink-0 whitespace-nowrap px-4 py-3 text-sm font-semibold transition-colors",
                on ? "text-char" : "text-steel hover:text-char",
              )}
            >
              {g.provincia}
              <span className="ml-2 text-xs font-normal text-steel">{g.zonas.length}</span>
              <span className={cn("absolute inset-x-3 -bottom-px h-0.5 bg-brand transition-transform duration-300", on ? "scale-x-100" : "scale-x-0")} />
            </button>
          );
        })}
      </div>

      {visible.map((g, i) => (
        <div key={g.provincia} role="tabpanel" id={`${base}-p${i}`} aria-labelledby={`${base}-t${i}`} hidden={i !== active} className="pt-6">
          <ul className="flex flex-wrap gap-2.5">
            {g.zonas.map((z) => (
              <li key={z.slug}>
                <Link
                  href={`/carrocerias-termicas/${z.slug}`}
                  className="group flex items-baseline gap-2 rounded-full border border-rule px-4 py-2.5 transition-colors hover:border-brand"
                >
                  <span className="sr-only">Carrocerías térmicas en </span>
                  <span className="font-medium group-hover:text-brand">{z.ciudad}</span>
                  <span className="text-xs text-steel">{z.km === 0 ? "fábrica" : `${z.km} km`}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ))}
      <p className="mt-6 text-xs text-steel">Distancias aproximadas por ruta desde nuestra fábrica en Crespo.</p>
    </div>
  );
}
