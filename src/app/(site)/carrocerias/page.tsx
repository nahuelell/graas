import type { Metadata } from "next";
import { PageBanner } from "@/components/site/blocks";
import { FilterGrid } from "@/components/site/filter-grid";
import { JsonLd } from "@/components/site/json-ld";
import { getProducts, getSettings } from "@/lib/data";
import { pageTexts } from "@/lib/page-texts";
import { breadcrumbJsonLd, itemListJsonLd, ogImage } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Carrocerías para camión: furgones térmicos, baranda volcable y sider",
  description:
    "Catálogo de carrocerías fabricadas a medida en Crespo, Entre Ríos: furgones térmicos, baranda volcable, sider, cerealeras y más. Se entregan con certificado para homologar.",
  alternates: { canonical: "/carrocerias" },
  openGraph: { title: "Carrocerías a medida | Carrocerías Graas", url: "/carrocerias", images: [ogImage("Carrocerías a medida", "Furgones térmicos, baranda volcable, sider y más")] },
};

export default async function CarroceriasPage() {
  const [products, settings] = await Promise.all([getProducts(), getSettings()]);
  const t = pageTexts(settings, "carrocerias");
  return (
    <>
      <JsonLd data={breadcrumbJsonLd([{ name: "Carrocerías", path: "/carrocerias" }])} />
      <JsonLd data={itemListJsonLd("Carrocerías Graas", products.map((p) => ({ name: p.title, path: `/carrocerias/${p.slug}` })))} />
      <PageBanner title={t.titleLines} text={t.text} />
      <section className="container-x pb-28">
        {products.length ? <FilterGrid kind="products" items={products} /> : <p className="text-steel">{t.empty}</p>}
      </section>
    </>
  );
}
