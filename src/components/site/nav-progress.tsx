"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

/**
 * Barra amarilla arriba de todo mientras se abre otra sección del sitio.
 * Arranca al tocar un link interno y termina cuando la nueva página ya está.
 */
export function NavProgress() {
  const pathname = usePathname();
  const [state, setState] = useState<"idle" | "loading" | "done">("idle");
  const from = useRef(pathname);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.("a");
      if (!a || a.target === "_blank" || a.hasAttribute("download")) return;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin || url.pathname.startsWith("/admin")) return;
      if (url.pathname === location.pathname) return; // mismo lugar (anclas, el logo en el inicio)
      from.current = location.pathname;
      setState("loading");
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);

  useEffect(() => {
    if (pathname === from.current) return;
    from.current = pathname;
     
    setState((s) => (s === "loading" ? "done" : s));
  }, [pathname]);

  useEffect(() => {
    if (state !== "done") return;
    const t = setTimeout(() => setState("idle"), 450);
    return () => clearTimeout(t);
  }, [state]);

  if (state === "idle") return null;
  return (
    <div aria-hidden className="pointer-events-none fixed inset-x-0 top-0 z-[95] h-[3px]">
      <div
        className="h-full origin-left bg-brand shadow-[0_0_10px_rgba(255,194,26,0.7)]"
        style={
          state === "loading"
            ? { animation: "nav-progress-in 2.4s cubic-bezier(0.1,0.7,0.2,1) forwards" }
            : { transform: "scaleX(1)", opacity: 0, transition: "opacity 0.35s 0.1s" }
        }
      />
    </div>
  );
}
