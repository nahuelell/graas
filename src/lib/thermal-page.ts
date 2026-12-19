import { TERMICOS_FAQ, TERMICOS_FEATURES, TERMICOS_GUIA, TERMICOS_PROCESO, TERMICOS_USOS } from "./termicos";
import type { FaqItem, GuideItem, MediaAsset, Settings, TextItem, ThermalPage } from "./types";

/** Textos de fábrica de la página de térmicos (se usan cuando en el panel queda algo vacío). */
export const THERMAL_DEFAULTS = {
  title: "Carrocerías térmicas\nen Entre Ríos",
  intro:
    "Fabricamos carrocerías térmicas e isotérmicas a medida en Crespo, Entre Ríos, desde 1980. Para lácteos, carnes, alimentos y reparto refrigerado, con certificado para homologar y listas para el equipo de frío.",
  features_title: "Cómo son\nnuestros térmicos",
  features: TERMICOS_FEATURES.map(({ title, text }) => ({ title, text })),
  uses_title: "Para cada rubro",
  uses: TERMICOS_USOS.map(({ title, text }) => ({ title, text })),
  models_title: "Modelos de\ncarrocerías térmicas",
  guide_title: "Todo sobre\ncarrocerías térmicas",
  guide: TERMICOS_GUIA.map((g) => ({ h: g.h, p: g.p.join("\n\n") })),
  process_title: "De tu chasis\na la ruta",
  process: TERMICOS_PROCESO.map(({ title, text }) => ({ title, text })),
  faq_title: "Preguntas\nfrecuentes",
  faq: TERMICOS_FAQ.map(({ q, a }) => ({ q, a })),
  zones_title: "Carrocerías térmicas\nen toda la región",
  zones_text: "Fabricamos en Crespo, Entre Ríos, y trabajamos con clientes de toda la provincia y de Santa Fe, Corrientes y Buenos Aires.",
  form_title: "Pedí un presupuesto\nsin compromiso",
  form_text: "Contanos la marca y modelo del chasis y qué vas a transportar.",
  cta_title: "Contanos qué\ntransportás",
  cta_text: "Con la marca y modelo del chasis y las medidas que buscás, te preparamos una propuesta a medida.",
};

export type ThermalContent = Omit<typeof THERMAL_DEFAULTS, "features" | "uses" | "guide" | "process" | "faq"> & {
  image: MediaAsset | null;
  features: TextItem[];
  uses: TextItem[];
  guide: GuideItem[];
  process: TextItem[];
  faq: FaqItem[];
};

const txt = (v: unknown) => (typeof v === "string" && v.trim() ? v : "");
const list = <T,>(v: T[] | undefined, ok: (x: T) => boolean, fallback: T[]) => {
  const clean = Array.isArray(v) ? v.filter(ok) : [];
  return clean.length ? clean : fallback;
};

/** Junta lo cargado en el panel con los textos de fábrica. */
export function thermalContent(settings: Settings): ThermalContent {
  const p: ThermalPage = settings.thermal_page ?? {};
  const D = THERMAL_DEFAULTS;
  return {
    title: txt(p.title) || txt(settings.thermal_title) || D.title,
    intro: txt(p.intro) || txt(settings.thermal_intro) || D.intro,
    image: (p.image?.url ? p.image : null) ?? settings.thermal_image ?? null,
    features_title: txt(p.features_title) || D.features_title,
    features: list(p.features, (x) => !!txt(x?.title), D.features),
    uses_title: txt(p.uses_title) || D.uses_title,
    uses: list(p.uses, (x) => !!txt(x?.title), D.uses),
    models_title: txt(p.models_title) || D.models_title,
    guide_title: txt(p.guide_title) || D.guide_title,
    guide: list(p.guide, (x) => !!txt(x?.h), D.guide),
    process_title: txt(p.process_title) || D.process_title,
    process: list(p.process, (x) => !!txt(x?.title), D.process),
    faq_title: txt(p.faq_title) || D.faq_title,
    faq: list(p.faq, (x) => !!txt(x?.q) && !!txt(x?.a), D.faq),
    zones_title: txt(p.zones_title) || D.zones_title,
    zones_text: txt(p.zones_text) || D.zones_text,
    form_title: txt(p.form_title) || D.form_title,
    form_text: txt(p.form_text) || D.form_text,
    cta_title: txt(p.cta_title) || D.cta_title,
    cta_text: txt(p.cta_text) || D.cta_text,
  };
}

/** Separa un título en renglones. */
export const lines = (t: string) =>
  t
    .split(/\n+/)
    .map((l) => l.trim())
    .filter(Boolean);
