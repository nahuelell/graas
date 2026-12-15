"use client";

import { AnimatePresence, motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import type { HeroCaption, MediaAsset } from "@/lib/types";
import { useIntroSeen } from "./intro";
import { MediaImage } from "./media-image";
import { CncGraas } from "./cnc-graas";

const EASE = [0.22, 1, 0.36, 1] as const;
const OUT = [0.55, 0, 0.75, 0.2] as const;

/**
 * Portada: carrusel de hasta 10 fotos (la primera siempre sale primera). Cada foto puede tener sus propios
 * textos (etiqueta, título, bajada y link) que cambian junto con la imagen; si no, usa los generales.
 */
export function Hero({
  title,
  kicker,
  subtitle,
  images,
  whatsapp,
  interval = 7,
}: {
  title: string;
  kicker: string;
  subtitle: string;
  images: MediaAsset[];
  whatsapp: string;
  /** Segundos entre foto y foto (se elige en el panel). */
  interval?: number;
}) {
  const INTERVAL = Math.min(20, Math.max(4, interval)) * 1000;
  const reduce = useReducedMotion();
  const ready = useIntroSeen();
  const show = ready || Boolean(reduce);
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const bgY = useTransform(scrollYProgress, [0, 1], ["0%", "14%"]);

  const slides = images.slice(0, 10);
  const total = slides.length;
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const go = useCallback((d: number) => setIndex((i) => (i + d + total) % total), [total]);

  useEffect(() => {
    if (total < 2 || paused || !show || reduce) return;
    const t = setTimeout(() => go(1), INTERVAL);
    return () => clearTimeout(t);
  }, [index, total, paused, show, reduce, go, INTERVAL]);

  useEffect(() => {
    const on = () => setPaused(document.hidden);
    document.addEventListener("visibilitychange", on);
    return () => document.removeEventListener("visibilitychange", on);
  }, []);

  // Textos de la foto actual; lo que falte, de los generales.
  const cap: HeroCaption = slides[index]?.caption ?? {};
  const text = {
    kicker: cap.kicker || kicker,
    title: cap.title || title,
    subtitle: cap.subtitle || subtitle,
    linkLabel: cap.link_label || "Ver carrocerías",
    linkHref: cap.link_href || "/carrocerias",
  };
  const lines = text.title.split(/\n+/).map((l) => l.trim()).filter(Boolean);
  // Si dos fotos seguidas tienen el mismo texto, no se vuelve a animar.
  const textKey = [text.kicker, text.title, text.subtitle, text.linkLabel].join("|");
  // La primera aparición va más lenta (entrada); los cambios de foto, más ágiles.
  const [firstRun, setFirstRun] = useState(true);
  useEffect(() => {
    if (!show) return;
    const t = setTimeout(() => setFirstRun(false), 1600);
    return () => clearTimeout(t);
  }, [show]);

  return (
    <section
      ref={ref}
      className="relative isolate overflow-hidden bg-ink text-white md:flex md:min-h-[100svh] md:flex-col md:justify-end"
    >
      {/* Fotos: en el celular van en un recuadro 4:3 bajo el menú (se ven enteras); en computadora, pantalla completa */}
      <div className="relative mt-[4.75rem] aspect-[4/3] overflow-hidden md:absolute md:inset-0 md:-z-10 md:mt-0 md:aspect-auto">
        <motion.div
          className="absolute inset-0"
          style={reduce ? undefined : { y: bgY }}
          initial={{ clipPath: "inset(6% 4% 6% 4% round 6px)" }}
          animate={show ? { clipPath: "inset(0% 0% 0% 0% round 0px)" } : undefined}
          transition={{ duration: 1.4, ease: EASE }}
        >
          <AnimatePresence initial={false}>
            {total > 0 && (
              <motion.div
                key={slides[index].public_id + index}
                className="absolute inset-0"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 1.4, ease: "easeInOut" }}
              >
                <motion.div
                  className="absolute inset-0"
                  initial={{ scale: 1.06 }}
                  animate={show ? { scale: 1 } : undefined}
                  transition={{ duration: INTERVAL / 1000 + 1.4, ease: "linear" }}
                >
                  <MediaImage asset={slides[index]} alt={slides[index].alt || "Carrocerías Graas"} fill priority={index === 0} sizes="100vw" className="object-cover" />
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
          <div className="absolute inset-0 bg-[linear-gradient(to_top,#0d0d0f_0%,rgba(13,13,15,0.82)_18%,rgba(13,13,15,0.35)_42%,rgba(13,13,15,0)_62%),linear-gradient(to_bottom,rgba(13,13,15,0.55)_0%,rgba(13,13,15,0)_22%)] md:bg-[linear-gradient(to_top,rgba(10,11,12,0.88)_0%,rgba(10,11,12,0.35)_45%,rgba(10,11,12,0.15)_70%,rgba(10,11,12,0.45)_100%)]" />
        </motion.div>
      </div>

      <div className="container-x relative -mt-20 pb-12 pt-0 md:mt-0 md:pb-10 md:pt-40">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={textKey} initial="enter" animate={show ? "show" : "enter"} exit="leave">
            {text.kicker && (
              <motion.p
                className="label mb-5 text-[0.8rem]"
                variants={{
                  enter: { opacity: 0, y: 10 },
                  show: { opacity: 1, y: 0, transition: { duration: 0.8, delay: firstRun ? 0.5 : 0.05, ease: EASE } },
                  leave: { opacity: 0, y: -8, transition: { duration: 0.3, ease: OUT } },
                }}
              >
                {text.kicker}
              </motion.p>
            )}
            <h1 className="h-display max-w-5xl text-[11vw] sm:text-6xl lg:text-[5.4rem]">
              {lines.map((line, i) => (
                <span key={i} className="-mt-[0.12em] block overflow-hidden pb-[0.04em] pt-[0.12em]">
                  <motion.span
                    className="block"
                    variants={{
                      enter: { y: "105%" },
                      show: { y: "0%", transition: { duration: firstRun ? 1.2 : 0.9, delay: (firstRun ? 0.45 : 0.1) + i * 0.08, ease: EASE } },
                      leave: { y: "-105%", transition: { duration: 0.4, delay: i * 0.04, ease: OUT } },
                    }}
                  >
                    {line}
                  </motion.span>
                </span>
              ))}
            </h1>
          </motion.div>
        </AnimatePresence>
        {/* Celular: el GRAAS cortado por CNC, chico, justo debajo del título */}
        <CncGraas className="mt-6 w-[68%] max-w-xs md:hidden" />

        <div className="mt-10 border-t border-white/20 pt-8">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={show ? { opacity: 1, y: 0 } : undefined}
            transition={{ duration: 1, delay: 0.85, ease: EASE }}
            className="flex flex-col gap-6 sm:flex-row sm:items-center sm:gap-10"
          >
            <AnimatePresence mode="wait" initial={false}>
              {text.subtitle && (
                <motion.p
                  key={text.subtitle}
                  className="max-w-md text-base leading-relaxed text-white/80"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0, transition: { duration: 0.6, delay: 0.25, ease: EASE } }}
                  exit={{ opacity: 0, transition: { duration: 0.25 } }}
                >
                  {text.subtitle}
                </motion.p>
              )}
            </AnimatePresence>
            <div className="flex shrink-0 items-center gap-6">
              <a href={whatsapp} target="_blank" rel="noopener" className="btn-yellow">
                Pedir presupuesto
              </a>
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key={text.linkHref + text.linkLabel}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1, transition: { duration: 0.5, delay: 0.3 } }}
                  exit={{ opacity: 0, transition: { duration: 0.2 } }}
                >
                  <Link href={text.linkHref} className="link-line text-sm text-white">
                    {text.linkLabel}
                  </Link>
                </motion.span>
              </AnimatePresence>
            </div>
            {/* Computadora: al costado, a la altura del botón */}
            <CncGraas className="ml-auto hidden w-[clamp(15rem,24vw,22rem)] shrink-0 md:block" />
          </motion.div>

        </div>
      </div>
    </section>
  );
}
