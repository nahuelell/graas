import type { Metadata } from "next";
import { PageBanner, TrabajoCard } from "@/components/site/blocks";
import { JsonLd } from "@/components/site/json-ld";
import { getSettings, getTrabajos } from "@/lib/data";
import { pageTexts } from "@/lib/page-texts";
import { breadcrumbJsonLd, ogImage } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Trabajos entregados",
  description: "Carrocerías fabricadas y entregadas por Carrocerías Graas a transportistas y productores de la región.",
  alternates: { canonical: "/trabajos" },
  openGraph: { title: "Trabajos entregados | Carrocerías Graas", url: "/trabajos", images: [ogImage("Unidades entregadas")] },
};

export default async function TrabajosPage() {
  const [trabajos, settings] = await Promise.all([getTrabajos(), getSettings()]);
  const t = pageTexts(settings, "trabajos");
  return (
    <>
      <JsonLd data={breadcrumbJsonLd([{ name: "Trabajos entregados", path: "/trabajos" }])} />
      <PageBanner title={t.titleLines} text={t.text} />
      <section className="container-x pb-28">
        {trabajos.length ? (
          <div className="grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
            {trabajos.map((t) => (
              <TrabajoCard key={t.id} trabajo={t} />
            ))}
          </div>
        ) : (
          <p className="text-steel">{t.empty}</p>
        )}
      </section>
    </>
  );
}
