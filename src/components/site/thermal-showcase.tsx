import Link from "next/link";
import { lines, THERMAL_DEFAULTS } from "@/lib/thermal-page";
import { zonasPorProvincia } from "@/lib/zonas";
import type { FaqItem, GuideItem, MediaAsset, TextItem } from "@/lib/types";
import { ZoneTabs } from "./zone-tabs";
import { SectionHeading } from "./blocks";
import { MediaImage } from "./media-image";
import { Reveal, RevealImage, RevealLines } from "./reveal";

/** Bloque del inicio: foto + texto que lleva a /carrocerias-termicas. */
export function ThermalSplit({ image, whatsapp, features = THERMAL_DEFAULTS.features }: { image: MediaAsset | null; whatsapp: string; features?: TextItem[] }) {
  return (
    <section className="bg-surface py-24 sm:py-32">
      <div className="container-x grid items-center gap-12 lg:grid-cols-2 lg:gap-20">
        {image ? (
          <RevealImage className="relative aspect-[5/4] overflow-hidden rounded-[4px] bg-paper-2">
            <MediaImage asset={image} alt={image.alt || "Furgón térmico Graas"} fill sizes="(min-width:1024px) 45vw, 100vw" className="object-cover" />
          </RevealImage>
        ) : (
          <div className="aspect-[5/4] rounded-[4px] bg-paper-2" />
        )}
        <div>
          <h2 className="h-display text-3xl sm:text-4xl lg:text-[2.9rem]">
            <RevealLines lines={["Carrocerías térmicas", "a medida"]} />
          </h2>
          <Reveal delay={0.15}>
            <p className="mt-6 max-w-md text-[1.05rem] leading-relaxed text-steel">
              Carrocerías isotérmicas para lácteos, carnes, alimentos y reparto refrigerado. Las diseñamos según tu chasis y lo que vas a transportar.
            </p>
            <ul className="mt-8 max-w-md border-t border-rule">
              {features.slice(0, 3).map((f) => (
                <li key={f.title} className="border-b border-rule py-3.5">{f.title}</li>
              ))}
            </ul>
            <div className="mt-9 flex flex-wrap items-center gap-6">
              <Link href="/carrocerias-termicas" className="btn-dark">Ver carrocerías térmicas</Link>
              <a href={whatsapp} target="_blank" rel="noopener" className="link-line text-sm">Cotizar por WhatsApp</a>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

/** Características: lista en dos columnas. */
export function ThermalFeatures({ title = THERMAL_DEFAULTS.features_title, items = THERMAL_DEFAULTS.features }: { title?: string; items?: TextItem[] }) {
  return (
    <section className="py-24 sm:py-28">
      <div className="container-x grid gap-12 lg:grid-cols-[1fr_1.6fr] lg:gap-20">
        <SectionHeading title={lines(title)} />
        <dl className="grid gap-x-10 sm:grid-cols-2">
          {items.map((f, i) => (
            <Reveal key={f.title} delay={(i % 2) * 0.08} className="border-t border-rule py-6">
              <dt className="text-lg font-semibold">{f.title}</dt>
              <dd className="mt-1.5 leading-relaxed text-steel">{f.text}</dd>
            </Reveal>
          ))}
        </dl>
      </div>
    </section>
  );
}

/** Rubros. */
export function ThermalUses({ title = THERMAL_DEFAULTS.uses_title, items = THERMAL_DEFAULTS.uses }: { title?: string; items?: TextItem[] }) {
  return (
    <section className="bg-surface py-24 sm:py-28">
      <div className="container-x">
        <SectionHeading title={lines(title)} />
        <div className="mt-12 grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
          {items.map((u, i) => (
            <Reveal key={u.title} delay={i * 0.06}>
              <h3 className="wide text-xl font-bold">{u.title}</h3>
              <p className="mt-2 leading-relaxed text-steel">{u.text}</p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/** Proceso de trabajo (es una secuencia, por eso va numerado). */
export function ThermalProcess({ title = THERMAL_DEFAULTS.process_title, items = THERMAL_DEFAULTS.process }: { title?: string; items?: TextItem[] }) {
  return (
    <section className="py-24 sm:py-28">
      <div className="container-x">
        <SectionHeading title={lines(title)} />
        <ol className="mt-12 grid gap-x-8 gap-y-10 border-t border-rule pt-10 md:grid-cols-2 lg:grid-cols-4">
          {items.map((p, i) => (
            <Reveal key={p.title} as="li" delay={i * 0.08}>
              <span className="text-sm tabular-nums text-steel">Paso {i + 1}</span>
              <h3 className="mt-2 text-lg font-semibold">{p.title}</h3>
              <p className="mt-1.5 leading-relaxed text-steel">{p.text}</p>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
}

/** Preguntas frecuentes (también van como datos estructurados para Google). */
export function ThermalFaq({ title = THERMAL_DEFAULTS.faq_title, items = THERMAL_DEFAULTS.faq }: { title?: string; items?: readonly FaqItem[] }) {
  return (
    <section className="bg-surface py-24 sm:py-28">
      <div className="container-x grid gap-12 lg:grid-cols-[1fr_1.6fr] lg:gap-20">
        <SectionHeading title={lines(title)} />
        <div className="border-t border-rule">
          {items.map((f) => (
            <details key={f.q} className="group border-b border-rule">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-5 text-lg font-semibold [&::-webkit-details-marker]:hidden">
                {f.q}
                <span className="relative size-4 shrink-0" aria-hidden>
                  <span className="absolute left-0 top-1/2 h-[2px] w-4 -translate-y-1/2 bg-brand" />
                  <span className="absolute left-1/2 top-0 h-4 w-[2px] -translate-x-1/2 bg-brand transition-transform duration-300 group-open:scale-y-0" />
                </span>
              </summary>
              <p className="max-w-2xl whitespace-pre-line pb-6 leading-relaxed text-steel">{f.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

/** Cierre con llamado a la acción (banda amarilla, como en la primera versión). */
export function ThermalCta({ whatsapp, title = THERMAL_DEFAULTS.cta_title, text = THERMAL_DEFAULTS.cta_text }: { whatsapp: string; title?: string; text?: string }) {
  return (
    <section className="bg-brand py-24 text-ink">
      <div className="container-x flex flex-wrap items-end justify-between gap-10">
        <div className="max-w-2xl">
          <h2 className="h-display text-3xl sm:text-5xl">
            <RevealLines lines={lines(title)} />
          </h2>
          <Reveal delay={0.15}>
            <p className="mt-5 max-w-md font-medium text-ink/70">{text}</p>
          </Reveal>
        </div>
        <Reveal delay={0.2}>
          <a href={whatsapp} target="_blank" rel="noopener" className="btn bg-ink text-brand hover:bg-white hover:text-ink">Cotizar por WhatsApp</a>
        </Reveal>
      </div>
    </section>
  );
}

/** Guía explicativa: qué es, diferencias y cómo elegir (contenido útil para la persona y para Google). */
export function ThermalGuide({ title = THERMAL_DEFAULTS.guide_title, items = THERMAL_DEFAULTS.guide }: { title?: string; items?: GuideItem[] }) {
  return (
    <section className="py-24 sm:py-28">
      <div className="container-x grid gap-12 lg:grid-cols-[1fr_1.6fr] lg:gap-20">
        <SectionHeading title={lines(title)} />
        <div className="max-w-[68ch] space-y-12">
          {items.map((g) => (
            <Reveal key={g.h} as="article">
              <h2 className="wide text-xl font-bold uppercase sm:text-2xl">{g.h}</h2>
              {g.p.split(/\n\s*\n/).filter((t) => t.trim()).map((t, i) => (
                <p key={i} className="mt-4 leading-relaxed text-white/80">{t}</p>
              ))}
            </Reveal>
          ))}
          <Reveal>
            <Link href="/guias" className="link-line">Más guías sobre carrocerías térmicas</Link>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

/** Enlaces a las páginas por ciudad: una pestaña por provincia (más compacto que la lista completa). */
export function ThermalZones({
  current,
  title = THERMAL_DEFAULTS.zones_title,
  text = THERMAL_DEFAULTS.zones_text,
}: {
  current?: string;
  title?: string;
  text?: string;
}) {
  const all = zonasPorProvincia();
  const initial = all.find((g) => g.zonas.some((z) => z.slug === current))?.provincia;
  const groups = all.map(({ provincia, zonas }) => ({
    provincia,
    zonas: zonas.filter((z) => z.slug !== current).map((z) => ({ slug: z.slug, ciudad: z.ciudad, km: z.km })),
  }));
  return (
    <section className="bg-surface py-24 sm:py-28">
      <div className="container-x grid gap-10 lg:grid-cols-[1fr_1.6fr] lg:gap-20">
        <SectionHeading title={lines(title)} text={text} />
        <Reveal className="min-w-0">
          <ZoneTabs groups={groups} initial={initial} />
        </Reveal>
      </div>
    </section>
  );
}
