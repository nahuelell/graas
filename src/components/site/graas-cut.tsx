"use client";

import { useEffect, useId, useRef, useState } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import type { MediaAsset } from "@/lib/types";
import { mediaUrl } from "@/lib/cloudinary";
import { GRAAS_PATH } from "../brand-paths";

const EASE = [0.22, 1, 0.36, 1] as const;
const VB = { x: 117, y: 85, w: 712, h: 156 };
const DURATION = 10_000; // ms que tarda el "corte"
const HOT = 46; // largo (en unidades) del tramo recién cortado, al rojo
// Contornos de cada letra, ordenados de izquierda a derecha (así corta G, R, A, A, S).
const minX = (d: string) => Math.min(...(d.match(/-?\d+(\.\d+)?/g) ?? []).map(Number).filter((_, i) => i % 2 === 0));
const SUBPATHS = GRAAS_PATH.split(/(?=M)/)
  .filter(Boolean)
  .sort((a, b) => minX(a) - minX(b));

/**
 * GRAAS cortado por CNC en el borde de la portada.
 * Un cabezal recorre el contorno de las letras (~10 s) con los rieles de la máquina y la lectura X/Y;
 * la línea queda al rojo y se enfría a amarillo. Al terminar, las letras se rellenan:
 * arriba del corte quedan "talladas" en la foto, abajo la foto sigue dentro del nombre.
 */
export function GraasCut({ image }: { image?: MediaAsset | null }) {
  const reduce = useReducedMotion();
  const uid = useId().replace(/:/g, "");
  const wrap = useRef<HTMLDivElement>(null);
  const svg = useRef<SVGSVGElement>(null);
  const cut = useRef<(SVGPathElement | null)[]>([]);
  const hot = useRef<(SVGPathElement | null)[]>([]);
  const head = useRef<SVGGElement>(null);
  const railX = useRef<SVGLineElement>(null);
  const railY = useRef<SVGLineElement>(null);
  const readout = useRef<HTMLSpanElement>(null);
  const [phase, setPhase] = useState<"idle" | "cutting" | "done">("idle");
  const [scale, setScale] = useState(1);

  const { scrollYProgress } = useScroll({ target: wrap, offset: ["start end", "end start"] });
  const imgY = useTransform(scrollYProgress, [0, 1], [-14, 14]);

  const src = image?.url ? mediaUrl(image, 1800) : null;
  const fx = image?.focus?.x ?? 50;
  const fy = image?.focus?.y ?? 50;
  const align = `x${fx < 34 ? "Min" : fx > 66 ? "Max" : "Mid"}Y${fy < 34 ? "Min" : fy > 66 ? "Max" : "Mid"}`;

  // Grosor de línea constante en pantalla (1.5 px) aunque cambie el tamaño.
  useEffect(() => {
    const el = svg.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setScale(el.clientWidth / VB.w || 1));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Arranca el corte cuando el nombre está a la vista.
  useEffect(() => {
    if (reduce || phase !== "idle" || !wrap.current) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          io.disconnect();
          setTimeout(() => setPhase("cutting"), 500);
        }
      },
      { threshold: 0.6 },
    );
    io.observe(wrap.current);
    return () => io.disconnect();
  }, [reduce, phase]);

  // Animación del cabezal (directo al DOM, sin re-render por cuadro).
  useEffect(() => {
    if (phase !== "cutting") return;
    const paths = cut.current.filter(Boolean) as SVGPathElement[];
    const lens = paths.map((p) => p.getTotalLength());
    const total = lens.reduce((a, b) => a + b, 0);
    let raf = 0;
    const t0 = performance.now();

    const frame = (now: number) => {
      const t = Math.min(1, (now - t0) / DURATION);
      let left = t * total;
      paths.forEach((p, i) => {
        const len = lens[i];
        const r = Math.max(0, Math.min(len, left));
        left -= len;
        p.style.strokeDasharray = `${r} ${len + 1}`;
        const h = hot.current[i];
        if (h) {
          const seg = Math.min(HOT, r);
          const active = r > 0 && r < len;
          h.style.visibility = active ? "visible" : "hidden";
          if (active) h.style.strokeDasharray = `0 ${r - seg} ${seg} ${len + 1}`;
        }
      });
      // posición del cabezal en el tramo que se está cortando
      let acc = t * total;
      let i = 0;
      while (i < paths.length - 1 && acc > lens[i]) acc -= lens[i++];
      const pt = paths[i].getPointAtLength(Math.min(acc, lens[i]));
      const hx = pt.x;
      const hy = pt.y;
      head.current?.setAttribute("transform", `translate(${hx} ${hy})`);
      railX.current?.setAttribute("y1", String(hy));
      railX.current?.setAttribute("y2", String(hy));
      railY.current?.setAttribute("x1", String(hx));
      railY.current?.setAttribute("x2", String(hx));
      if (readout.current) {
        readout.current.textContent = `X ${(hx - VB.x).toFixed(1).padStart(5, "0")}   Y ${(hy - VB.y).toFixed(1).padStart(5, "0")}`;
      }
      if (t < 1) raf = requestAnimationFrame(frame);
      else setPhase("done");
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [phase]);

  const sw = 1.5 / scale;
  const done = phase === "done" || !!reduce;
  const cutting = phase === "cutting";

  return (
    <div
      ref={wrap}
      aria-hidden
      className="pointer-events-none relative z-20 -mt-[calc(var(--graas-h)/2)] h-[var(--graas-h)] select-none"
    >
      <div className="absolute left-1/2 top-0 h-full w-[var(--graas-w)] -translate-x-1/2">
        <svg
          ref={svg}
          viewBox={`${VB.x} ${VB.y} ${VB.w} ${VB.h}`}
          preserveAspectRatio="xMidYMid meet"
          className="absolute inset-0 h-full w-full overflow-visible"
        >
          <defs>
            <clipPath id={`l-${uid}`}>
              <path d={GRAAS_PATH} />
            </clipPath>
            <clipPath id={`top-${uid}`}>
              <rect x={VB.x - 20} y={VB.y - 20} width={VB.w + 40} height={VB.h / 2 + 20} />
            </clipPath>
            <clipPath id={`bot-${uid}`}>
              <rect x={VB.x - 20} y={VB.y + VB.h / 2} width={VB.w + 40} height={VB.h / 2 + 20} />
            </clipPath>
            <linearGradient id={`fade-${uid}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0.5" stopColor="#0d0d0f" stopOpacity="0" />
              <stop offset="1" stopColor="#0d0d0f" stopOpacity="0.55" />
            </linearGradient>
            <radialGradient id={`glow-${uid}`}>
              <stop offset="0" stopColor="#fffbe8" />
              <stop offset="0.25" stopColor="#ffd34d" stopOpacity="0.9" />
              <stop offset="1" stopColor="#ff8a00" stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* Relleno: aparece cuando termina el corte */}
          <motion.g initial={false} animate={{ opacity: done ? 1 : 0 }} transition={{ duration: 1.2, ease: EASE }}>
            <g clipPath={`url(#top-${uid})`}>
              <path d={GRAAS_PATH} fill="#0d0d0f" fillOpacity={0.5} />
            </g>
            <g clipPath={`url(#bot-${uid})`}>
              <g clipPath={`url(#l-${uid})`}>
                {src ? (
                  <motion.image
                    href={src}
                    x={VB.x}
                    y={VB.y - 10}
                    width={VB.w}
                    height={VB.h + 20}
                    preserveAspectRatio={`${align} slice`}
                    style={reduce ? undefined : { y: imgY }}
                  />
                ) : (
                  <rect x={VB.x} y={VB.y} width={VB.w} height={VB.h} fill="#2a2a2f" />
                )}
                <rect x={VB.x} y={VB.y} width={VB.w} height={VB.h} fill={`url(#fade-${uid})`} />
              </g>
            </g>
          </motion.g>

          {/* Rieles de la máquina */}
          <g opacity={cutting ? 1 : 0} style={{ transition: "opacity 0.8s" }}>
            <line ref={railX} x1={VB.x - 40} x2={VB.x + VB.w + 40} y1={VB.y} y2={VB.y} stroke="#fff" strokeOpacity={0.14} strokeWidth={sw} />
            <line ref={railY} x1={VB.x} x2={VB.x} y1={VB.y - 30} y2={VB.y + VB.h + 30} stroke="#fff" strokeOpacity={0.14} strokeWidth={sw} />
          </g>

          {/* Contorno: lo que ya se cortó (amarillo) y el tramo recién cortado (al rojo) */}
          {SUBPATHS.map((d, i) => (
            <path
              key={`c${i}`}
              ref={(el) => {
                cut.current[i] = el;
              }}
              d={d}
              fill="none"
              stroke="#ffc21a"
              strokeWidth={sw}
              strokeLinejoin="round"
              style={{ strokeDasharray: done || reduce ? "none" : "0 99999" }}
            />
          ))}
          {SUBPATHS.map((d, i) => (
            <path
              key={`h${i}`}
              ref={(el) => {
                hot.current[i] = el;
              }}
              d={d}
              fill="none"
              stroke="#ffb02e"
              strokeWidth={sw * 2.2}
              strokeLinecap="round"
              style={{ strokeDasharray: "0 99999", visibility: "hidden", filter: "drop-shadow(0 0 3px #ff7a00)", opacity: cutting ? 1 : 0 }}
            />
          ))}

          {/* Cabezal */}
          <g ref={head} opacity={cutting ? 1 : 0} style={{ transition: "opacity 0.6s" }} transform={`translate(${VB.x} ${VB.y})`}>
            <circle r={14 / scale} fill={`url(#glow-${uid})`} className="graas-torch" />
            <circle r={2.4 / scale} fill="#fffdf2" />
            <circle r={9 / scale} fill="none" stroke="#ffc21a" strokeOpacity={0.5} strokeWidth={sw * 0.8} />
          </g>
        </svg>

        {/* Línea del corte de la portada */}
        <motion.span
          className="absolute inset-x-0 top-1/2 h-px origin-left bg-brand/60"
          initial={false}
          animate={{ scaleX: done ? 1 : 0 }}
          transition={{ duration: 1.2, ease: EASE }}
        />

        {/* Lectura de coordenadas, como en el tablero de la CNC */}
        <span
          className="absolute -bottom-6 right-0 whitespace-pre text-[0.65rem] font-semibold tracking-[0.18em] text-brand/70 tabular-nums transition-opacity duration-700 sm:-bottom-7 sm:text-xs"
          style={{ opacity: cutting ? 1 : 0 }}
        >
          CNC <span ref={readout}>X 000.0   Y 000.0</span>
        </span>
      </div>
    </div>
  );
}
