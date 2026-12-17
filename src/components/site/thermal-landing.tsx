import Link from "next/link";
import { config } from "@/lib/config";
import { AREAS, breadcrumbJsonLd } from "@/lib/seo";
import { TERMICOS_FAQ } from "@/lib/termicos";
import type { MediaAsset, Product, Settings } from "@/lib/types";
import { whatsappLink } from "@/lib/utils";
import { kmText, type Zona } from "@/lib/zonas";
import { ProductCard } from "./blocks";
import { ContactForm } from "./contact-form";
import { JsonLd } from "./json-ld";
import { MediaImage } from "./media-image";
import { Reveal, RevealImage, RevealLines } from "./reveal";
import { ThermalCta, ThermalFaq, ThermalFeatures, ThermalGuide, ThermalProcess, ThermalUses, ThermalZones } from "./thermal-showcase";

type Faq = { q: string; a: string };

/** FAQ propias de cada ciudad (texto distinto en cada página). */
function faqZona(z: Zona): Faq[] {
  const lejos = z.km > 150;
  return [
    {
      q: `¿Dónde fabrican las carrocerías térmicas para ${z.ciudad}?`,
      a: `En nuestra fábrica del Parque Industrial de Crespo, Entre Ríos, ${kmText(z)} de ${z.ciudad}. ${z.ruta}`,
    },
    {
      q: `¿Cómo pido un presupuesto desde ${z.ciudad}?`,
      a: `Escribinos por WhatsApp con la marca y modelo del chasis, las medidas que buscás y qué vas a transportar. ${
        lejos ? "Te asesoramos a distancia y coordinamos el día para que traigas el camión a la fábrica." : "Si te queda cómodo, podés venir a ver unidades terminadas en el taller."
      }`,
    },
    {
      q: `¿También reparan carrocerías térmicas de ${z.ciudad}${z.cercanas.length ? ` y ${z.cercanas[0]}` : ""}?`,
      a: "Sí. Hacemos reparaciones, cambio de paneles y puertas, y reacondicionamiento de furgones térmicos de cualquier marca en nuestro taller de Crespo.",
    },
  ];
}

export function ThermalLanding({
  zona,
  settings,
  products,
}: {
  zona?: Zona | null;
  settings: Settings;
  products: Product[];
}) {
  const thermal = products.filter((p) => p.category === "termicas");
  const cover: MediaAsset | null = settings.thermal_image ?? thermal.find((p) => p.images.length)?.images[0] ?? settings.hero_images[0] ?? null;
  // Textos de la página principal de térmicos: se editan en el panel (Ajustes → Página de térmicos).
  const mainTitle = (settings.thermal_title || "Carrocerías térmicas\nen Entre Ríos").split(/\n+/).map((l) => l.trim()).filter(Boolean);
  const mainIntro = settings.thermal_intro || "Fabricamos carrocerías térmicas e isotérmicas a medida en Crespo, Entre Ríos, desde 1980. Para lácteos, carnes, alimentos y reparto refrigerado, con certificado para homologar y listas para el equipo de frío.";
  const lugar = zona ? ` en ${zona.ciudad}` : " en Entre Ríos";
  const wa = whatsappLink(settings.whatsapp, `Hola Graas, quiero cotizar una carrocería térmica${zona ? ` (soy de ${zona.ciudad})` : ""}.`);
  const path = zona ? `/carrocerias-termicas/${zona.slug}` : "/carrocerias-termicas";
  const faqs: Faq[] = zona ? [...faqZona(zona), ...TERMICOS_FAQ.slice(1, 4)] : [...TERMICOS_FAQ];
  const mapsFrom = zona && zona.km > 0
    ? `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(`${zona.ciudad}, ${zona.provincia}`)}&destination=${encodeURIComponent(settings.maps_query || "Carrocerías Graas, Crespo, Entre Ríos")}`
    : null;

  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd(
          zona
            ? [{ name: "Carrocerías térmicas", path: "/carrocerias-termicas" }, { name: zona.ciudad, path }]
            : [{ name: "Carrocerías térmicas", path }],
        )}
      />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
        }}
      />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Service",
          name: `Carrocerías térmicas${lugar}`,
          alternateName: ["Furgones térmicos", "Carrocerías isotérmicas", "Furgones isotérmicos", "Carrocerías refrigeradas"],
          serviceType: "Fabricación de carrocerías térmicas para camiones",
          description: `Fabricación a medida de carrocerías térmicas e isotérmicas${lugar}, en la fábrica de Carrocerías Graas en Crespo, Entre Ríos.`,
          provider: { "@id": `${config.siteUrl}/#business` },
          areaServed: zona
            ? [{ "@type": "City", name: zona.ciudad, containedInPlace: { "@type": "State", name: zona.provincia } }]
            : [...AREAS.map((name) => ({ "@type": "City", name })), ...["Entre Ríos", "Santa Fe", "Corrientes", "Buenos Aires"].map((name) => ({ "@type": "State", name }))],
          url: `${config.siteUrl}${path}`,
        }}
      />

      {/* Encabezado */}
      <section className="pb-20 pt-36 sm:pt-44">
        <div className="container-x">
          {zona && (
            <nav aria-label="Ubicación" className="mb-6 text-sm text-steel">
              <Link href="/carrocerias-termicas" className="hover:text-white">Carrocerías térmicas</Link>
              <span className="mx-2">/</span>
              <span className="text-white">{zona.ciudad}</span>
            </nav>
          )}
          <h1 className="h-display text-4xl sm:text-6xl lg:text-[4.4rem]">
            <RevealLines lines={zona ? ["Carrocerías térmicas", `en ${zona.ciudad}`] : mainTitle} />
          </h1>
          <div className="mt-8 grid gap-8 md:grid-cols-[1fr_auto] md:items-end">
            <Reveal delay={0.2}>
              <p className="max-w-2xl text-lg leading-relaxed text-white/80">
                {zona
                  ? zona.perfil
                  : mainIntro}
              </p>
              {zona && (
                <p className="mt-4 max-w-2xl leading-relaxed text-steel">
                  {zona.ruta}
                  {zona.cercanas.length > 0 && ` También trabajamos con clientes de ${zona.cercanas.slice(0, -1).join(", ")} y ${zona.cercanas.at(-1)}.`}
                </p>
              )}
            </Reveal>
            <Reveal delay={0.3} className="flex flex-wrap items-center gap-6">
              <a href={wa} target="_blank" rel="noopener" className="btn-yellow">Cotizar por WhatsApp</a>
              {mapsFrom ? (
                <a href={mapsFrom} target="_blank" rel="noopener" className="link-line text-sm">Cómo llegar desde {zona!.ciudad}</a>
              ) : (
                <a href="#consulta" className="link-line text-sm">Dejar una consulta</a>
              )}
            </Reveal>
          </div>
        </div>
        {cover && (
          <div className="container-x mt-14">
            <RevealImage className="relative aspect-[4/3] overflow-hidden sm:aspect-[2/1] rounded-[4px] bg-paper-2">
              <MediaImage asset={cover} alt={cover.alt || `Carrocería térmica fabricada por Graas${lugar}`} fill priority sizes="100vw" className="object-cover" />
            </RevealImage>
          </div>
        )}
      </section>

      <ThermalFeatures />
      {!zona && <ThermalUses />}

      {thermal.length > 0 && (
        <section className="py-24 sm:py-28">
          <div className="container-x">
            <h2 className="h-display text-3xl sm:text-4xl">
              <RevealLines lines={["Modelos de", "carrocerías térmicas"]} />
            </h2>
            <div className="mt-12 grid gap-x-6 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
              {thermal.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </div>
        </section>
      )}

      {!zona && <ThermalGuide />}
      <ThermalProcess />
      <ThermalFaq items={faqs} />
      <ThermalZones current={zona?.slug} />

      <section id="consulta" className="py-24 sm:py-32">
        <div className="container-x grid gap-12 lg:grid-cols-[1fr_1.3fr] lg:gap-24">
          <div>
            <h2 className="h-display text-3xl sm:text-4xl">
              <RevealLines lines={["Pedí un presupuesto", zona ? `desde ${zona.ciudad}` : "sin compromiso"]} />
            </h2>
            <Reveal delay={0.15}>
              <p className="mt-5 max-w-sm text-steel">Contanos la marca y modelo del chasis y qué vas a transportar.</p>
            </Reveal>
          </div>
          <ContactForm options={settings.contact_options} defaultInterest="Carrocería térmica" source={zona ? `termicas:${zona.slug}` : "termicas"} />
        </div>
      </section>

      <ThermalCta whatsapp={wa} />
    </>
  );
}
