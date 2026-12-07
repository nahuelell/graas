import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { JsonLd } from "@/components/site/json-ld";
import { Reveal, RevealLines } from "@/components/site/reveal";
import { ThermalCta } from "@/components/site/thermal-showcase";
import { config } from "@/lib/config";
import { getSettings } from "@/lib/data";
import { getGuia, GUIAS } from "@/lib/guias";
import { breadcrumbJsonLd, ogImage } from "@/lib/seo";
import { formatDate, whatsappLink } from "@/lib/utils";

type Params = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return GUIAS.map((g) => ({ slug: g.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const g = getGuia(slug);
  if (!g) return { title: "Guía no encontrada" };
  return {
    title: g.title,
    description: g.description,
    alternates: { canonical: `/guias/${g.slug}` },
    openGraph: { type: "article", title: g.title, description: g.description, url: `/guias/${g.slug}`, images: [ogImage(g.title)] },
  };
}

async function GuiaContent({ params }: Params) {
  const { slug } = await params;
  const g = getGuia(slug);
  if (!g) notFound();
  const settings = await getSettings();
  const others = GUIAS.filter((x) => x.slug !== g.slug);
  return (
    <>
      <JsonLd data={breadcrumbJsonLd([{ name: "Guías", path: "/guias" }, { name: g.title, path: `/guias/${g.slug}` }])} />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Article",
          headline: g.title,
          description: g.description,
          datePublished: g.date,
          dateModified: g.date,
          inLanguage: "es-AR",
          image: `${config.siteUrl}${ogImage(g.title).url}`,
          author: { "@id": `${config.siteUrl}/#business` },
          publisher: { "@id": `${config.siteUrl}/#business` },
          mainEntityOfPage: `${config.siteUrl}/guias/${g.slug}`,
          about: { "@type": "Thing", name: "Carrocería térmica" },
        }}
      />
      <article className="container-x pb-24 pt-36 sm:pt-44">
        <nav aria-label="Ubicación" className="text-sm text-steel">
          <Link href="/guias" className="hover:text-white">Guías</Link>
        </nav>
        <h1 className="h-display mt-6 max-w-4xl text-3xl sm:text-5xl">
          <RevealLines lines={[g.title]} />
        </h1>
        <p className="mt-5 text-sm text-steel">Carrocerías Graas · {formatDate(g.date)}</p>
        <div className="mt-12 max-w-[68ch] space-y-12">
          {g.sections.map((s) => (
            <Reveal key={s.h} as="section">
              <h2 className="wide text-xl font-bold uppercase sm:text-2xl">{s.h}</h2>
              {s.p.map((t, i) => (
                <p key={i} className="mt-4 text-[1.05rem] leading-relaxed text-white/80">{t}</p>
              ))}
            </Reveal>
          ))}
          <Reveal className="border-t border-rule pt-8">
            <p className="text-steel">
              ¿Necesitás una carrocería térmica? Mirá nuestras{" "}
              <Link href="/carrocerias-termicas" className="font-semibold text-white underline underline-offset-4 hover:text-brand">carrocerías térmicas a medida</Link>{" "}
              o escribinos por WhatsApp.
            </p>
            {others.length > 0 && (
              <ul className="mt-6 space-y-2">
                {others.map((o) => (
                  <li key={o.slug}>
                    <Link href={`/guias/${o.slug}`} className="link-line text-sm">{o.title}</Link>
                  </li>
                ))}
              </ul>
            )}
          </Reveal>
        </div>
      </article>
      <ThermalCta whatsapp={whatsappLink(settings.whatsapp, "Hola Graas, quiero cotizar una carrocería térmica.")} />
    </>
  );
}

export default function Page(props: Params) {
  return (
    <Suspense fallback={<div className="container-x min-h-screen pt-40 text-steel">Cargando…</div>}>
      <GuiaContent {...props} />
    </Suspense>
  );
}
