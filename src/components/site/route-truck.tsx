"use client";

import { motion, type MotionValue, useMotionValueEvent, useReducedMotion, useScroll, useSpring, useTransform } from "motion/react";
import Link from "next/link";
import { useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { GRAAS_PATH } from "../brand-paths";

const STOPS = [
  { slug: "crespo", city: "Crespo", km: "Fábrica" },
  { slug: "parana", city: "Paraná", km: "45 km" },
  { slug: "santa-fe", city: "Santa Fe", km: "70 km" },
  { slug: "rosario", city: "Rosario", km: "180 km" },
  { slug: "buenos-aires", city: "Buenos Aires", km: "480 km" },
];

/**
 * Franja "ruta": al bajar, un furgón térmico Graas recorre la línea de Crespo a Buenos Aires
 * y va encendiendo las ciudades. Ligado al scroll, breve y sin bloquear la lectura.
 */
export function RouteTruck() {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 92%", "end 38%"] });
  const spring = useSpring(scrollYProgress, { stiffness: 90, damping: 24, mass: 0.6 });
  const p = reduce ? scrollYProgress : spring;

  const left = useTransform(p, (v) => `${Math.min(1, Math.max(0, v)) * 100}%`);
  const trail = useTransform(p, (v) => Math.min(1, Math.max(0, v)));
  const wheel = useTransform(p, [0, 1], [0, 1440]);
  const bob = useTransform(p, (v) => Math.sin(v * 90) * 0.6);

  const [reached, setReached] = useState(reduce ? STOPS.length - 1 : 0);
  useMotionValueEvent(p, "change", (v) => {
    if (reduce) return;
    const i = Math.max(0, Math.min(STOPS.length - 1, Math.floor(v * (STOPS.length - 1) + 0.04)));
    setReached((cur) => (cur === i ? cur : i));
  });

  return (
    <section aria-label="Zona de entrega" className="border-b border-rule bg-paper pb-14 pt-8 sm:pb-20 sm:pt-12">
      <div className="container-x">
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
          <p className="label">Fabricamos en Crespo, entregamos en toda la región</p>
          <p className="text-sm text-steel">Retirás listo para trabajar, o te lo llevamos.</p>
        </div>

        <div ref={ref} className="relative mt-10 pt-[clamp(3.6rem,9vw,5.4rem)]">
          {/* Ruta */}
          <div className="relative z-10 h-[2px]">
            <div className="absolute inset-0 bg-[repeating-linear-gradient(90deg,var(--color-rule)_0_14px,transparent_14px_24px)]" />
            <motion.div className="absolute inset-0 origin-left bg-brand" style={{ scaleX: reduce ? 1 : trail }} />
            {/* Furgón: recorre el ancho menos su propio largo */}
            <div className="pointer-events-none absolute bottom-0 left-0 right-[clamp(6.5rem,16vw,10rem)]">
              <motion.div className="absolute bottom-0 w-[clamp(6.5rem,16vw,10rem)]" style={{ left: reduce ? "100%" : left, y: bob }}>
                <Truck wheel={wheel} still={!!reduce} />
              </motion.div>
            </div>

          </div>

          {/* Paradas */}
          <ol className="relative mt-4 flex justify-between">
            {STOPS.map((s, i) => {
              const on = i <= reached;
              return (
                <li key={s.slug} className={cn("relative flex w-0 flex-col", i === 0 ? "items-start" : i === STOPS.length - 1 ? "items-end" : "items-center")}>
                  <span
                    className={cn(
                      "absolute -top-[1.32rem] size-2.5 rounded-full border-2 transition-colors duration-500",
                      i === 0 ? "left-0" : i === STOPS.length - 1 ? "right-0" : "left-1/2 -translate-x-1/2",
                      on ? "border-brand bg-brand" : "border-rule bg-paper",
                    )}
                  />
                  <Link
                    href={`/carrocerias-termicas/${s.slug}`}
                    className={cn(
                      "whitespace-nowrap text-[0.78rem] font-semibold transition-colors duration-500 sm:text-sm",
                      on ? "text-char" : "text-steel/60",
                      i % 2 === 1 && "max-sm:mt-6",
                    )}
                  >
                    {s.city}
                  </Link>
                  <span className={cn("whitespace-nowrap text-[0.7rem] transition-colors duration-500 sm:text-xs", on ? "text-brand" : "text-steel/40")}>{s.km}</span>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}

function Wheel({ cx, wheel, still }: { cx: number; wheel: MotionValue<number>; still: boolean }) {
  return (
    <g>
      <circle cx={cx} cy={84} r={12} fill="#141416" />
      <circle cx={cx} cy={84} r={12} fill="none" stroke="#34343a" strokeWidth={3} />
      <motion.g style={still ? undefined : { rotate: wheel, transformBox: "fill-box", originX: 0.5, originY: 0.5 }}>
        <circle cx={cx} cy={84} r={5.5} fill="#8b8b93" />
        <rect x={cx - 1} y={77} width={2} height={14} rx={1} fill="#141416" />
        <rect x={cx - 7} y={83} width={14} height={2} rx={1} fill="#141416" />
      </motion.g>
    </g>
  );
}

/** Furgón térmico de perfil: caja blanca con la marca, cabina amarilla. */
function Truck({ wheel, still }: { wheel: MotionValue<number>; still: boolean }) {
  return (
    <svg viewBox="0 0 240 100" className="block h-auto w-full overflow-visible" aria-hidden>
      <ellipse cx={120} cy={97} rx={112} ry={3} fill="#000" opacity={0.45} />
      {/* chasis */}
      <rect x={8} y={72} width={222} height={7} rx={2} fill="#26262b" />
      {/* caja térmica */}
      <rect x={6} y={8} width={152} height={64} rx={4} fill="#f1f1f3" />
      {[31, 56, 81, 106, 131].map((x) => (
        <line key={x} x1={x} y1={12} x2={x} y2={64} stroke="#dcdce1" strokeWidth={1} />
      ))}
      <rect x={6} y={62} width={152} height={4} fill="#ffc21a" />
      <svg x={44} y={27} width={76} height={17} viewBox="117 85 712 156">
        <path d={GRAAS_PATH} fill="#141416" />
      </svg>
      {/* equipo de frío */}
      <rect x={156} y={14} width={9} height={26} rx={2.5} fill="#9a9aa3" />
      <rect x={158.5} y={18} width={4} height={18} rx={1} fill="#7a7a83" />
      {/* cabina */}
      <path d="M166 24h34c6 0 9.5 2.6 12.6 7.4l13.4 21.2c2.6 4.2 4 7.2 4 11.4V73h-64z" fill="#ffc21a" />
      <path d="M176 30h22c3.6 0 5.6 1.4 7.6 4.6l10.6 17.4H176z" fill="#141416" opacity={0.88} />
      <path d="M179 33h17" stroke="#fff" strokeOpacity={0.18} strokeWidth={2} strokeLinecap="round" />
      <line x1={174} y1={56} x2={174} y2={72} stroke="#d9a400" strokeWidth={1.2} />
      <rect x={186} y={58} width={7} height={2} rx={1} fill="#d9a400" />
      <rect x={225} y={60} width={5} height={5} rx={1.2} fill="#fff6d6" />
      <rect x={166} y={72} width={66} height={6} rx={2} fill="#26262b" />
      <Wheel cx={36} wheel={wheel} still={still} />
      <Wheel cx={64} wheel={wheel} still={still} />
      <Wheel cx={204} wheel={wheel} still={still} />
    </svg>
  );
}
