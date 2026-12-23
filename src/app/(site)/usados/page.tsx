import type { Metadata } from "next";
import { PageBanner } from "@/components/site/blocks";
import { FilterGrid } from "@/components/site/filter-grid";
import { JsonLd } from "@/components/site/json-ld";
import { getSettings, getUsados } from "@/lib/data";
import { pageTexts } from "@/lib/page-texts";
import { breadcrumbJsonLd, itemListJsonLd, ogImage } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Carrocerías usadas en Entre Ríos",
  description:
    "Carrocerías usadas y tomadas en parte de pago, revisadas por Carrocerías Graas en Crespo, Entre Ríos. Sider, baranda volcable, térmicas y más.",
  alternates: { canonical: "/usados" },
  openGraph: { title: "Carrocerías usadas | Carrocerías Graas", url: "/usados", images: [ogImage("Carrocerías usadas", "Revisadas en nuestro taller de Crespo")] },
};

export default async function UsadosPage() {
  const [usados, settings] = await Promise.all([getUsados(), getSettings()]);
  const t = pageTexts(settings, "usados");
  return (
    <>
      <JsonLd data={breadcrumbJsonLd([{ name: "Usados", path: "/usados" }])} />
      <JsonLd data={itemListJsonLd("Carrocerías usadas", usados.map((u) => ({ name: u.title, path: `/usados/${u.slug}` })))} />
      <PageBanner title={t.titleLines} text={t.text} />
      <section className="container-x pb-28">
        {usados.length ? (
          <FilterGrid kind="usados" items={usados} />
        ) : (
          <p className="text-steel">{t.empty}</p>
        )}
      </section>
    </>
  );
}
