"use client";

import { motion } from "motion/react";
import { useEffect, useState, useSyncExternalStore } from "react";
import type { MediaAsset } from "@/lib/types";
import { CARROCERIAS_PATH, GRAAS_PATH } from "../brand-paths";
import { mediaUrl } from "@/lib/cloudinary";

const DAY_KEY = "graas-intro-day";
export const INTRO_DONE_EVENT = "graas:intro-done";
const EASE = [0.76, 0, 0.24, 1] as const;
const SOFT = [0.22, 1, 0.36, 1] as const;

declare global {
  interface Window {
    __graasIntroRun?: number;
  }
}

function subscribe(cb: () => void) {
  window.addEventListener(INTRO_DONE_EVENT, cb);
  return () => window.removeEventListener(INTRO_DONE_EVENT, cb);
}

/** true cuando la intro ya terminó. Compartido con la portada (que espera para animarse). */
export function useIntroSeen() {
  return useSyncExternalStore(
    subscribe,
    () => document.documentElement.dataset.intro === "seen",
    () => false,
  );
}

/** Número de pasada (cambia cada vez que se vuelve a mostrar la intro). */
function useIntroRun() {
  return useSyncExternalStore(
    subscribe,
    () => window.__graasIntroRun ?? 0,
    () => 0,
  );
}

const today = () => new Date().toLocaleDateString("en-CA");

function finish() {
  document.documentElement.dataset.intro = "seen";
  try {
    localStorage.setItem(DAY_KEY, today());
  } catch {}
  document.body.style.overflow = "";
  window.dispatchEvent(new Event(INTRO_DONE_EVENT));
}

/** Vuelve a mostrar la intro (versión corta). Se usa al tocar el logo. */
export function replayIntro() {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  window.__graasIntroRun = (window.__graasIntroRun ?? 0) + 1;
  document.documentElement.dataset.intro = "";
  window.dispatchEvent(new Event(INTRO_DONE_EVENT));
}

/**
 * Apertura del sitio con el GRAAS gigante: se dibuja el contorno, se rellena y la pantalla se levanta.
 * Siempre que se entra al inicio. La primera vez del día va completa (~2,8 s); después, corta (~1,5 s).
 */
export function Intro({ logo }: { logo?: MediaAsset | null }) {
  const seen = useIntroSeen();
  const run = useIntroRun();
  if (seen) return null;
  return <IntroPlayer key={run} logo={logo} replay={run > 0} />;
}

function IntroPlayer({ logo, replay }: { logo?: MediaAsset | null; replay: boolean }) {
  // Primera vez del día: completa. Después (o al tocar el logo): corta.
  const [quick] = useState(() => {
    if (replay) return true;
    try {
      return typeof window !== "undefined" && localStorage.getItem(DAY_KEY) === today();
    } catch {
      return false;
    }
  });
  const [leaving, setLeaving] = useState(false);
  const T = quick
    ? { draw: 0.55, fill: 0.3, fillAt: 0.35, sub: 0.45, bar: 0.9, hold: 950, lift: 0.65 }
    : { draw: 1.3, fill: 0.5, fillAt: 1.0, sub: 1.3, bar: 1.9, hold: 2050, lift: 0.85 };

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      finish();
      return;
    }
    document.body.style.overflow = "hidden";
    const t = setTimeout(() => setLeaving(true), T.hold);
    return () => {
      clearTimeout(t);
      document.body.style.overflow = "";
    };
  }, [T.hold]);

  return (
    <motion.div
      id="intro"
      className="fixed inset-0 z-[100] grid place-items-center bg-paper"
      initial={{ clipPath: "inset(0% 0% 0% 0%)" }}
      animate={leaving ? { clipPath: "inset(0% 0% 100% 0%)" } : undefined}
      transition={{ duration: T.lift, ease: EASE }}
      onAnimationComplete={() => leaving && finish()}
      onClick={() => setLeaving(true)}
      aria-hidden
    >
      <motion.div
        className="flex w-[min(84vw,58rem)] flex-col items-center"
        animate={leaving ? { opacity: 0, y: -24 } : { opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: SOFT }}
      >
        {logo?.url ? (
          // Logo subido desde el panel: aparece sin el trazado.
           
          <motion.img
            src={/\.svg($|\?)/i.test(logo.url) ? logo.url : mediaUrl(logo, 1400)}
            alt=""
            className="max-h-[40vh] w-full object-contain"
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: T.draw, ease: SOFT }}
          />
        ) : (
          <svg viewBox="115 83 716 250" className="w-full overflow-visible">
            {/* Contorno del GRAAS que se dibuja */}
            <motion.path
              d={GRAAS_PATH}
              fill="none"
              stroke="#fff"
              strokeWidth={2.2}
              strokeLinejoin="round"
              initial={{ pathLength: 0, opacity: 1 }}
              animate={{ pathLength: 1, opacity: 0 }}
              transition={{ pathLength: { duration: T.draw, ease: [0.65, 0, 0.35, 1] }, opacity: { delay: T.fillAt + T.fill, duration: 0.2 } }}
            />
            {/* Relleno */}
            <motion.path
              d={GRAAS_PATH}
              fill="#fff"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: T.fillAt, duration: T.fill, ease: "easeOut" }}
            />
            {/* CARROCERIAS en amarillo, sube desde abajo */}
            <motion.path
              d={CARROCERIAS_PATH}
              fill="#FFC21A"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: T.sub, duration: 0.5, ease: SOFT }}
            />
          </svg>
        )}

        {/* Barra de carga */}
        <div className="mt-[clamp(1.5rem,5vw,3rem)] h-px w-[min(40vw,14rem)] overflow-hidden bg-rule">
          <motion.div
            className="h-full origin-left bg-brand"
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: T.bar, ease: [0.45, 0, 0.2, 1] }}
          />
        </div>
      </motion.div>
    </motion.div>
  );
}
