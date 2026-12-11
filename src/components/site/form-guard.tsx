"use client";

import Script from "next/script";
import { useEffect, useRef, useState } from "react";
import { getFormToken } from "@/app/(site)/actions";

const SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;

/**
 * Va dentro de cada formulario público. Pide la ficha firmada al servidor, marca cuando hay
 * interacción real (teclado, mouse o dedo) y, si está configurado, muestra Cloudflare Turnstile.
 * Ver src/lib/antibot.ts.
 */
export function FormGuard() {
  const ref = useRef<HTMLSpanElement>(null);
  const [token, setToken] = useState("");
  const [human, setHuman] = useState(false);

  useEffect(() => {
    let alive = true;
    getFormToken()
      .then((t) => alive && setToken(t))
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    const form = ref.current?.closest("form");
    if (!form || human) return;
    const mark = () => setHuman(true);
    const events = ["keydown", "pointerdown", "touchstart", "input"] as const;
    events.forEach((e) => form.addEventListener(e, mark, { once: true, passive: true }));
    return () => events.forEach((e) => form.removeEventListener(e, mark));
  }, [human]);

  return (
    <span ref={ref} className="contents">
      <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden className="absolute -left-[9999px] h-0 w-0 opacity-0" />
      <input type="hidden" name="ft" value={token} />
      <input type="hidden" name="hx" value={human ? "1" : ""} />
      {SITE_KEY && (
        <>
          <Script src="https://challenges.cloudflare.com/turnstile/v0/api.js" strategy="lazyOnload" />
          <span className="block">
            <span className="cf-turnstile" data-sitekey={SITE_KEY} data-theme="dark" data-language="es" data-size="flexible" />
          </span>
        </>
      )}
    </span>
  );
}
