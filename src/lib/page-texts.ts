import type { PageKey, Settings } from "./types";

/** Textos de fábrica de las páginas de listados (se editan desde cada sección del panel). */
export const PAGE_DEFAULTS: Record<PageKey, { title: string; text: string; empty: string }> = {
  usados: {
    title: "Usados",
    text: "Carrocerías usadas y tomadas en parte de pago, revisadas en nuestro taller y listas para trabajar.",
    empty: "Por ahora no hay unidades usadas publicadas. Escribinos y te avisamos cuando ingrese una.",
  },
  carrocerias: {
    title: "Carrocerías\na medida",
    text: "Diseñamos y fabricamos cada carrocería según el chasis y el trabajo de tu camión. Todas se entregan con certificado para homologar.",
    empty: "Estamos cargando el catálogo. Escribinos y te contamos qué carrocería te conviene.",
  },
  trabajos: {
    title: "Unidades\nentregadas",
    text: "Carrocerías que salieron de nuestro taller, listas para trabajar.",
    empty: "Pronto vas a ver acá las últimas unidades entregadas.",
  },
};

export function pageTexts(settings: Settings, key: PageKey) {
  const saved = settings.page_texts?.[key] ?? {};
  const d = PAGE_DEFAULTS[key];
  const pick = (v: string | undefined, def: string) => (v && v.trim() ? v : def);
  const title = pick(saved.title, d.title);
  return {
    title,
    titleLines: title.split(/\n+/).map((l) => l.trim()).filter(Boolean),
    text: pick(saved.text, d.text),
    empty: pick(saved.empty, d.empty),
  };
}
