"use client";

import { AnimatePresence, motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import type { MediaAsset } from "@/lib/types";
import { useIntroSeen } from "./intro";
import { MediaImage } from "./media-image";
import { GraasWordmark } from "../brand-logo";

const EASE = [0.22, 1, 0.36, 1] as const;
const INTERVAL = 6500;

/**
 * Portada: carrusel de hasta 10 fotos (la primera siempre sale primera) y título editable desde el panel.
 */
export function Hero({
  title,
  kicker,
  subtitle,
  images,
  whatsapp,
}: {
  title: string;
  kicker: string;
  subtitle: string;
  images: MediaAsset[];
  whatsapp: string;
}) {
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
  }, [index, total, paused, show, reduce, go]);

  useEffect(() => {
    const on = () => setPaused(document.hidden);
    document.addEventListener("visibilitychange", on);
    return () => document.removeEventListener("visibilitychange", on);
  }, []);

  const lines = title.split(/\n+/).map((l) => l.trim()).filter(Boolean);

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
          <div className="absolute inset-0 bg-[linear-gradient(to_top,rgba(13,13,15,0.85)_0%,rgba(13,13,15,0)_40%)] md:bg-[linear-gradient(to_top,rgba(10,11,12,0.88)_0%,rgba(10,11,12,0.35)_45%,rgba(10,11,12,0.15)_70%,rgba(10,11,12,0.45)_100%)]" />
        </motion.div>
      </div>

      <div className="container-x pb-10 pt-8 md:pb-8 md:pt-40">
        {kicker && (
          <motion.p
            className="label mb-5 text-[0.8rem]"
            initial={{ opacity: 0, y: 10 }}
            animate={show ? { opacity: 1, y: 0 } : undefined}
            transition={{ duration: 1, delay: 0.5, ease: EASE }}
          >
            {kicker}
          </motion.p>
        )}
        <h1 className="h-display max-w-5xl text-[11vw] sm:text-6xl lg:text-[5.4rem]">
          {lines.map((line, i) => (
            <span key={i} className="-mt-[0.12em] block overflow-hidden pb-[0.04em] pt-[0.12em]">
              <motion.span
                className="block"
                initial={{ y: "105%" }}
                animate={show ? { y: "0%" } : undefined}
                transition={{ duration: 1.2, delay: 0.45 + i * 0.09, ease: EASE }}
              >
                {line}
              </motion.span>
            </span>
          ))}
        </h1>

        <div className="mt-10 border-t border-white/20 pt-8">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={show ? { opacity: 1, y: 0 } : undefined}
            transition={{ duration: 1, delay: 0.85, ease: EASE }}
            className="flex flex-col gap-6 sm:flex-row sm:items-center sm:gap-10"
          >
            {subtitle && <p className="max-w-md text-base leading-relaxed text-white/80">{subtitle}</p>}
            <div className="flex shrink-0 items-center gap-6">
              <a href={whatsapp} target="_blank" rel="noopener" className="btn-yellow">
                Pedir presupuesto
              </a>
              <Link href="/carrocerias" className="link-line text-sm text-white">
                Ver carrocerías
              </Link>
            </div>
          </motion.div>

        </div>
      </div>
      <GraasMarquee show={show} />
    </section>
  );
}

/** "GRAAS" en amarillo, translúcido, pasando lento al pie de la portada (asoma cortado por el borde). */
function GraasMarquee({ show }: { show: boolean }) {
  const row = Array.from({ length: 5 });
  return (
    <motion.div
      aria-hidden
      className="pointer-events-none relative h-[0.62em] select-none overflow-hidden text-[20vw] md:text-[13vh]"
      initial={{ opacity: 0, y: "30%" }}
      animate={show ? { opacity: 1, y: "0%" } : undefined}
      transition={{ duration: 1.6, delay: 1, ease: EASE }}
    >
      <div className="graas-marquee flex w-max text-brand opacity-[0.22]">
        {[0, 1].map((copy) => (
          <div key={copy} className="flex shrink-0">
            {row.map((_, i) => (
              <GraasWordmark key={i} className="mr-[0.45em] h-[1em] w-auto shrink-0" />
            ))}
          </div>
        ))}
      </div>
    </motion.div>
  );
}
