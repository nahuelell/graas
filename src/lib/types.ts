export type MediaAsset = {
  public_id: string;
  url: string;
  width?: number;
  height?: number;
  resource_type?: "image" | "video";
  alt?: string;
  /** Punto que no se corta al recortar la foto (0–100 %). */
  focus?: { x: number; y: number };
  /** Textos propios de esta foto en la portada (si faltan, se usan los generales). */
  caption?: HeroCaption;
};

export type HeroCaption = {
  kicker?: string;
  title?: string;
  subtitle?: string;
  link_label?: string;
  link_href?: string;
};

export type Spec = { label: string; value: string };

export type Product = {
  id: string;
  slug: string;
  title: string;
  category: string;
  summary: string | null;
  description: string | null;
  specs: Spec[];
  images: MediaAsset[];
  featured: boolean;
  published: boolean;
  sort: number;
  seo_title: string | null;
  seo_description: string | null;
  created_at: string;
  updated_at: string;
};

export type UsadoStatus = "disponible" | "reservado" | "vendido";

export type Usado = {
  id: string;
  slug: string;
  title: string;
  category: string;
  status: UsadoStatus;
  year: number | null;
  price: number | null;
  show_price: boolean;
  summary: string | null;
  description: string | null;
  specs: Spec[];
  images: MediaAsset[];
  featured: boolean;
  published: boolean;
  sort: number;
  created_at: string;
  updated_at: string;
};

export type Trabajo = {
  id: string;
  title: string;
  client: string | null;
  category: string;
  description: string | null;
  images: MediaAsset[];
  delivered_at: string | null;
  published: boolean;
  sort: number;
  created_at: string;
  updated_at: string;
};

export type TeamMember = { id: string; name: string; role: string | null; photo: MediaAsset | null };

export type Settings = {
  id: number;
  company_name: string;
  legal_name: string | null;
  phone: string | null;
  whatsapp: string | null;
  email: string | null;
  address: string | null;
  city: string | null;
  hours: string | null;
  instagram: string | null;
  facebook: string | null;
  maps_query: string | null;
  hero_kicker: string | null;
  hero_subtitle: string | null;
  hero_title: string | null;
  /** Segundos entre foto y foto en la portada. */
  hero_interval: number;
  /** Página /carrocerias-termicas: título (un renglón por línea), texto de presentación y foto principal. */
  thermal_title: string | null;
  thermal_intro: string | null;
  thermal_image: MediaAsset | null;
  /** Todo el contenido editable de /carrocerias-termicas (Panel → Térmicos). */
  thermal_page: ThermalPage | null;
  /** Títulos y textos de las páginas Usados, Carrocerías y Trabajos. */
  page_texts: PageTexts | null;
  hero_images: MediaAsset[];
  about: string | null;
  notify_email: string | null;
  jobs_email: string | null;
  about_images: MediaAsset[];
  team: TeamMember[];
  /** Logo subido desde el panel. Si está vacío se usa el logo oficial en vectores. */
  logo: MediaAsset | null;
  /** Opciones de "Qué necesitás" en el formulario de consulta. */
  contact_options: string[];
  updated_at: string;
};

export type Application = {
  id: string;
  name: string;
  phone: string | null;
  email: string | null;
  city: string | null;
  position: string | null;
  message: string | null;
  cv_path: string | null;
  cv_name: string | null;
  cv_size: number | null;
  cv_type: string | null;
  is_read: boolean;
  created_at: string;
};

export type Lead = {
  id: string;
  name: string;
  phone: string | null;
  email: string | null;
  interest: string | null;
  message: string | null;
  source: string | null;
  is_read: boolean;
  created_at: string;
};

export type TextItem = { title: string; text: string };
export type FaqItem = { q: string; a: string };
export type GuideItem = { h: string; p: string };

/** Contenido editable de la página de carrocerías térmicas. Lo que falte usa los textos de fábrica. */
export type ThermalPage = {
  title?: string;
  intro?: string;
  image?: MediaAsset | null;
  features_title?: string;
  features?: TextItem[];
  uses_title?: string;
  uses?: TextItem[];
  models_title?: string;
  guide_title?: string;
  guide?: GuideItem[];
  process_title?: string;
  process?: TextItem[];
  faq_title?: string;
  faq?: FaqItem[];
  zones_title?: string;
  zones_text?: string;
  form_title?: string;
  form_text?: string;
  cta_title?: string;
  cta_text?: string;
};

export type PageKey = "usados" | "carrocerias" | "trabajos";
export type PageTexts = Partial<Record<PageKey, { title?: string; text?: string; empty?: string }>>;
