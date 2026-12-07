"use client";

import { AnimatePresence, motion, useInView, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import type { MediaAsset } from "@/lib/types";
import { cn } from "@/lib/utils";
import { MediaImage } from "./media-image";

/**
 * Fotos que pasan solas con un fundido suave, sin números ni indicadores.
 * Solo avanza mientras está en pantalla. Con una sola foto, la muestra fija.
 */
export function AutoFade({
  images,
  alt,
  sizes,
  interval = 4500,
  priority = false,
  className,
  imgClassName = "object-cover",
}: {
  images: MediaAsset[];
  alt: string;
  sizes: string;
  interval?: number;
  priority?: boolean;
  className?: string;
  imgClassName?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { margin: "0px 0px -10% 0px" });
  const reduce = useReducedMotion();
  const [index, setIndex] = useState(0);
  const total = images.length;

  useEffect(() => {
    if (total < 2 || !inView || reduce) return;
    // pequeño desfasaje para que varias tarjetas no cambien todas a la vez
    const t = setTimeout(() => setIndex((i) => (i + 1) % total), interval + Math.random() * 1200);
    return () => clearTimeout(t);
  }, [index, total, inView, reduce, interval]);

  if (!total) return null;
  const current = images[index % total];

  return (
    <div ref={ref} className={cn("absolute inset-0", className)}>
      <AnimatePresence initial={false}>
        <motion.div
          key={current.public_id + index}
          className="absolute inset-0"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 1.2, ease: "easeInOut" }}
        >
          <MediaImage asset={current} alt={current.alt || alt} fill sizes={sizes} priority={priority && index === 0} className={imgClassName} />
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
