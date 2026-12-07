import type { Metadata } from "next";
import Link from "next/link";
import { PageBanner } from "@/components/site/blocks";
import { JsonLd } from "@/components/site/json-ld";
import { Reveal } from "@/components/site/reveal";
import { GUIAS } from "@/lib/guias";
import { breadcrumbJsonLd, ogImage } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Guías sobre carrocerías térmicas",
  description: "Guías para elegir tu carrocería térmica: qué es, diferencias entre isotérmica y refrigerada, y qué tener en cuenta al encargarla.",
  alternates: { canonical: "/guias" },
  openGraph: { title: "Guías sobre carrocerías térmicas | Carrocerías Graas", url: "/guias", images: [ogImage("Guías sobre carrocerías térmicas")] },
};

export default function GuiasPage() {
  return (
    <>
      <JsonLd data={breadcrumbJsonLd([{ name: "Guías", path: "/guias" }])} />
      <PageBanner title={["Guías"]} text="Lo que conviene saber antes de encargar una carrocería térmica." />
      <section className="container-x pb-28">
        <ul className="border-t border-rule">
          {GUIAS.map((g, i) => (
            <Reveal key={g.slug} as="li" delay={i * 0.06} className="border-b border-rule">
              <Link href={`/guias/${g.slug}`} className="group grid gap-2 py-8 md:grid-cols-[1.2fr_1fr] md:gap-10">
                <h2 className="wide text-xl font-bold uppercase group-hover:text-brand sm:text-2xl">{g.title}</h2>
                <p className="leading-relaxed text-steel">{g.description}</p>
              </Link>
            </Reveal>
          ))}
        </ul>
      </section>
    </>
  );
}
