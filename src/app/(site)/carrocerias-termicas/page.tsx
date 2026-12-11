import type { Metadata } from "next";
import { ThermalLanding } from "@/components/site/thermal-landing";
import { getProducts, getSettings } from "@/lib/data";
import { ogImage } from "@/lib/seo";

const TITLE = "Carrocerías térmicas en Entre Ríos | Fábrica Graas en Crespo";
const DESCRIPTION =
  "Fabricamos carrocerías térmicas e isotérmicas a medida en Crespo, Entre Ríos, desde 1985. Para lácteos, carnes y reparto refrigerado. Con certificado para homologar. Atendemos Paraná, Santa Fe y toda la región.";

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: [
    "carrocería térmica",
    "carrocerías térmicas",
    "carrocería térmica Entre Ríos",
    "furgón térmico",
    "carrocería isotérmica",
    "furgón isotérmico",
    "carrocería refrigerada",
    "carrocería térmica Paraná",
    "carrocería térmica Santa Fe",
  ],
  alternates: { canonical: "/carrocerias-termicas" },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: "/carrocerias-termicas",
    images: [ogImage("Carrocerías térmicas en Entre Ríos", "Fábrica en Crespo desde 1985")],
  },
};

export default async function CarroceriasTermicasPage() {
  const [settings, products] = await Promise.all([getSettings(), getProducts()]);
  return <ThermalLanding settings={settings} products={products} />;
}
