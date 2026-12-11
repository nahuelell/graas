import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ThermalLanding } from "@/components/site/thermal-landing";
import { getProducts, getSettings } from "@/lib/data";
import { ogImage } from "@/lib/seo";
import { getZona, kmText, ZONAS } from "@/lib/zonas";

type Params = { params: Promise<{ ciudad: string }> };

export function generateStaticParams() {
  return ZONAS.map((z) => ({ ciudad: z.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { ciudad } = await params;
  const z = getZona(ciudad);
  if (!z) return { title: "Zona no encontrada" };
  const title = `Carrocerías térmicas en ${z.ciudad} | Graas`;
  const description =
    z.km === 0
      ? `Fábrica de carrocerías térmicas en ${z.ciudad}, Entre Ríos, desde 1985. A medida de tu chasis, con certificado para homologar y service propio.`
      : `Carrocerías térmicas a medida para ${z.ciudad}, ${z.provincia}. Fabricamos en Crespo, Entre Ríos, ${kmText(z)}. Lácteos, carnes y reparto refrigerado.`;
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: `/carrocerias-termicas/${z.slug}` },
    openGraph: { title, description, url: `/carrocerias-termicas/${z.slug}`, images: [ogImage(`Carrocerías térmicas en ${z.ciudad}`, `Fábrica en Crespo, ${kmText(z)}`)] },
  };
}

async function CiudadContent({ params }: Params) {
  const { ciudad } = await params;
  const zona = getZona(ciudad);
  if (!zona) notFound();
  const [settings, products] = await Promise.all([getSettings(), getProducts()]);
  return <ThermalLanding zona={zona} settings={settings} products={products} />;
}

export default function Page(props: Params) {
  return (
    <Suspense fallback={<div className="container-x min-h-screen pt-40 text-steel">Cargando…</div>}>
      <CiudadContent {...props} />
    </Suspense>
  );
}
