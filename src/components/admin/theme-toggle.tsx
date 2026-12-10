"use client";

import { Moon, Sun } from "lucide-react";
import { useSyncExternalStore } from "react";
import { cn } from "@/lib/utils";

export const ADMIN_THEME_KEY = "graas-admin-theme";
const EVENT = "graas:admin-theme";
type Theme = "light" | "dark";

function root() {
  return document.getElementById("admin-root");
}
function subscribe(cb: () => void) {
  window.addEventListener(EVENT, cb);
  return () => window.removeEventListener(EVENT, cb);
}
function current(): Theme {
  return root()?.dataset.adminTheme === "light" ? "light" : "dark";
}
function setTheme(t: Theme) {
  const el = root();
  if (el) el.dataset.adminTheme = t;
  try {
    localStorage.setItem(ADMIN_THEME_KEY, t);
  } catch {}
  window.dispatchEvent(new Event(EVENT));
}

/** Botón día / noche del panel. Recuerda la elección en este navegador. */
export function ThemeToggle({ className }: { className?: string }) {
  const theme = useSyncExternalStore(subscribe, current, () => "dark" as Theme);
  const opts = [
    { value: "light" as const, label: "Día", icon: Sun },
    { value: "dark" as const, label: "Noche", icon: Moon },
  ];
  return (
    <div role="radiogroup" aria-label="Modo de color del panel" className={cn("inline-flex rounded-full border border-line bg-ink p-1", className)}>
      {opts.map(({ value, label, icon: Icon }) => {
        const on = theme === value;
        return (
          <button
            key={value}
            type="button"
            role="radio"
            aria-checked={on}
            title={`Modo ${label.toLowerCase()}`}
            onClick={() => setTheme(value)}
            className={cn(
              "flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition",
              on ? "bg-brand text-on-brand" : "text-muted hover:text-white",
            )}
          >
            <Icon className="size-3.5" />
            <span className="max-[400px]:sr-only">{label}</span>
          </button>
        );
      })}
    </div>
  );
}

/** Script previo al pintado: aplica el modo guardado (o el del sistema) sin parpadeo. */
export function ThemeScript() {
  return (
    <script
      dangerouslySetInnerHTML={{
        __html: `try{var t=localStorage.getItem('${ADMIN_THEME_KEY}');if(!t)t=matchMedia('(prefers-color-scheme: light)').matches?'light':'dark';document.getElementById('admin-root').dataset.adminTheme=t}catch(e){}`,
      }}
    />
  );
}
