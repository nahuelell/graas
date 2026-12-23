"use server";

import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin, usernameToEmail } from "@/lib/auth";
import { destroyAssets } from "@/lib/cloudinary-server";
import { isSupabaseConfigured } from "@/lib/config";
import { TAGS } from "@/lib/data";
import { createSessionClient } from "@/lib/supabase/server";
import type { FaqItem, GuideItem, PageKey, PageTexts, TextItem, ThermalPage, MediaAsset, Spec, TeamMember } from "@/lib/types";
import { slugify } from "@/lib/utils";

export type FormState = { ok: boolean; message: string } | null;

// ── helpers ──────────────────────────────────────────────────────────────────
const str = (f: FormData, k: string) => String(f.get(k) ?? "").trim();
const strOrNull = (f: FormData, k: string) => str(f, k) || null;
const bool = (f: FormData, k: string) => f.get(k) === "on" || f.get(k) === "true";
const int = (f: FormData, k: string) => {
  const n = parseInt(str(f, k), 10);
  return Number.isFinite(n) ? n : null;
};
const num = (f: FormData, k: string) => {
  const raw = str(f, k).replace(/\./g, "").replace(",", ".");
  const n = parseFloat(raw);
  return Number.isFinite(n) ? n : null;
};
function json<T>(f: FormData, k: string, fallback: T): T {
  try {
    return JSON.parse(str(f, k) || "null") ?? fallback;
  } catch {
    return fallback;
  }
}
const cleanSpecs = (specs: Spec[]) => specs.filter((s) => s.label?.trim() && s.value?.trim()).map((s) => ({ label: s.label.trim(), value: s.value.trim() }));
const clampPct = (n: unknown) => Math.min(100, Math.max(0, Math.round(Number(n) || 0)));
const cleanMedia = (items: MediaAsset[]) =>
  (Array.isArray(items) ? items : [])
    .filter((m) => m?.url && m?.public_id)
    .map((m) => {
      const out: MediaAsset = { ...m };
      if (m.focus) out.focus = { x: clampPct(m.focus.x), y: clampPct(m.focus.y) };
      else delete out.focus;
      const c = m.caption;
      const txt = (v: unknown, n: number) => String(v ?? "").trim().slice(0, n);
      if (c && typeof c === "object") {
        const href = txt(c.link_href, 200);
        const caption = {
          kicker: txt(c.kicker, 80),
          title: txt(c.title, 120),
          subtitle: txt(c.subtitle, 240),
          link_label: txt(c.link_label, 40),
          link_href: /^(\/|https:\/\/)/.test(href) ? href : "",
        };
        if (Object.values(caption).some(Boolean)) out.caption = caption;
        else delete out.caption;
      } else delete out.caption;
      return out;
    });

function removedAssets(before: MediaAsset[] = [], after: MediaAsset[] = []) {
  const keep = new Set(after.map((a) => a.public_id));
  return before.filter((a) => !keep.has(a.public_id));
}

type Table = "usados" | "products" | "trabajos";
const TABLE_TAG: Record<Table, string> = { usados: TAGS.usados, products: TAGS.products, trabajos: TAGS.trabajos };
const TABLE_PATH: Record<Table, string> = { usados: "/admin/usados", products: "/admin/catalogo", trabajos: "/admin/trabajos" };

/** Inserta o actualiza. Si el slug ya existe, le agrega un sufijo. */
async function upsert(table: Table, id: string | null, payload: Record<string, unknown>) {
  const supabase = await createSessionClient();
  let before: MediaAsset[] = [];
  if (id) {
    const { data } = await supabase.from(table).select("images").eq("id", id).maybeSingle();
    before = (data?.images as MediaAsset[]) ?? [];
  }
  for (let attempt = 0; attempt < 4; attempt++) {
    const query = id
      ? supabase.from(table).update(payload).eq("id", id).select("id").single()
      : supabase.from(table).insert(payload).select("id").single();
    const { data, error } = await query;
    if (!error) {
      await destroyAssets(removedAssets(before, payload.images as MediaAsset[]));
      updateTag(TABLE_TAG[table]);
      return { id: data.id as string, error: null };
    }
    if (error.code === "23505" && "slug" in payload) {
      payload.slug = `${payload.slug}-${Math.random().toString(36).slice(2, 6)}`;
      continue;
    }
    return { id: null, error: error.message };
  }
  return { id: null, error: "No se pudo generar una URL única." };
}

// ── Sesión ───────────────────────────────────────────────────────────────────
export async function login(_prev: FormState, formData: FormData): Promise<FormState> {
  if (!isSupabaseConfigured) return { ok: false, message: "Falta configurar Supabase (ver README)." };
  const username = str(formData, "username");
  const password = str(formData, "password");
  if (!username || !password) return { ok: false, message: "Completá usuario y contraseña." };

  const supabase = await createSessionClient();
  const { data, error } = await supabase.auth.signInWithPassword({ email: usernameToEmail(username), password });
  if (error || !data.user) return { ok: false, message: "Usuario o contraseña incorrectos." };

  const { data: admin } = await supabase.from("admins").select("user_id").eq("user_id", data.user.id).maybeSingle();
  if (!admin) {
    await supabase.auth.signOut();
    return { ok: false, message: "Este usuario no tiene permisos de administrador." };
  }
  redirect("/admin");
}

export async function logout() {
  const supabase = await createSessionClient();
  await supabase.auth.signOut();
  redirect("/admin/login");
}

// ── Usados ───────────────────────────────────────────────────────────────────
export async function saveUsado(_prev: FormState, f: FormData): Promise<FormState> {
  await requireAdmin();
  const id = strOrNull(f, "id");
  const title = str(f, "title");
  if (!title) return { ok: false, message: "El título es obligatorio." };
  const payload = {
    title,
    slug: slugify(str(f, "slug") || title),
    category: str(f, "category") || "otras",
    status: str(f, "status") || "disponible",
    year: int(f, "year"),
    price: num(f, "price"),
    show_price: bool(f, "show_price"),
    summary: strOrNull(f, "summary"),
    description: strOrNull(f, "description"),
    specs: cleanSpecs(json<Spec[]>(f, "specs", [])),
    images: cleanMedia(json<MediaAsset[]>(f, "images", [])),
    featured: bool(f, "featured"),
    published: bool(f, "published"),
    sort: int(f, "sort") ?? 0,
  };
  const res = await upsert("usados", id, payload);
  if (res.error) return { ok: false, message: res.error };
  if (!id || f.get("_exit")) redirect(`${TABLE_PATH.usados}?ok=1`);
  return { ok: true, message: "Cambios guardados. Ya se ven en la web." };
}

// ── Catálogo ─────────────────────────────────────────────────────────────────
export async function saveProduct(_prev: FormState, f: FormData): Promise<FormState> {
  await requireAdmin();
  const id = strOrNull(f, "id");
  const title = str(f, "title");
  if (!title) return { ok: false, message: "El título es obligatorio." };
  const payload = {
    title,
    slug: slugify(str(f, "slug") || title),
    category: str(f, "category") || "otras",
    summary: strOrNull(f, "summary"),
    description: strOrNull(f, "description"),
    specs: cleanSpecs(json<Spec[]>(f, "specs", [])),
    images: cleanMedia(json<MediaAsset[]>(f, "images", [])).slice(0, 5),
    featured: bool(f, "featured"),
    published: bool(f, "published"),
    sort: int(f, "sort") ?? 0,
    seo_title: strOrNull(f, "seo_title"),
    seo_description: strOrNull(f, "seo_description"),
  };
  const res = await upsert("products", id, payload);
  if (res.error) return { ok: false, message: res.error };
  if (!id || f.get("_exit")) redirect(`${TABLE_PATH.products}?ok=1`);
  return { ok: true, message: "Cambios guardados. Ya se ven en la web." };
}

// ── Trabajos entregados ──────────────────────────────────────────────────────
export async function saveTrabajo(_prev: FormState, f: FormData): Promise<FormState> {
  await requireAdmin();
  const id = strOrNull(f, "id");
  const title = str(f, "title");
  if (!title) return { ok: false, message: "El título es obligatorio." };
  const payload = {
    title,
    client: strOrNull(f, "client"),
    category: str(f, "category") || "otras",
    description: strOrNull(f, "description"),
    images: cleanMedia(json<MediaAsset[]>(f, "images", [])),
    delivered_at: strOrNull(f, "delivered_at"),
    published: bool(f, "published"),
    sort: int(f, "sort") ?? 0,
  };
  const res = await upsert("trabajos", id, payload);
  if (res.error) return { ok: false, message: res.error };
  if (!id || f.get("_exit")) redirect(`${TABLE_PATH.trabajos}?ok=1`);
  return { ok: true, message: "Cambios guardados. Ya se ven en la web." };
}

// ── Acciones de lista ────────────────────────────────────────────────────────
export async function deleteItem(table: Table, id: string) {
  await requireAdmin();
  const supabase = await createSessionClient();
  const { data } = await supabase.from(table).select("images").eq("id", id).maybeSingle();
  const { error } = await supabase.from(table).delete().eq("id", id);
  if (error) return { ok: false };
  await destroyAssets((data?.images as MediaAsset[]) ?? []);
  updateTag(TABLE_TAG[table]);
  return { ok: true };
}

export async function togglePublished(table: Table, id: string, published: boolean) {
  await requireAdmin();
  const supabase = await createSessionClient();
  await supabase.from(table).update({ published }).eq("id", id);
  updateTag(TABLE_TAG[table]);
}

export async function setUsadoStatus(id: string, status: string) {
  await requireAdmin();
  if (!["disponible", "reservado", "vendido"].includes(status)) return;
  const supabase = await createSessionClient();
  await supabase.from("usados").update({ status }).eq("id", id);
  updateTag(TAGS.usados);
}

// ── Ajustes ──────────────────────────────────────────────────────────────────
export async function saveSettings(_prev: FormState, f: FormData): Promise<FormState> {
  await requireAdmin();
  const supabase = await createSessionClient();
  const { data: before } = await supabase.from("settings").select("*").eq("id", 1).maybeSingle();
  const heroImages = cleanMedia(json<MediaAsset[]>(f, "hero_images", [])).slice(0, 10);
  const aboutImages = cleanMedia(json<MediaAsset[]>(f, "about_images", [])).slice(0, 10);
  const team = json<TeamMember[]>(f, "team", [])
    .filter((m) => m?.name?.trim())
    .slice(0, 40)
    .map((m) => ({
      id: String(m.id || Math.random().toString(36).slice(2, 10)),
      name: m.name.trim().slice(0, 80),
      role: m.role?.trim().slice(0, 80) || null,
      photo: m.photo?.url && m.photo?.public_id ? cleanMedia([m.photo])[0] : null,
    }));
  const logo = cleanMedia(json<MediaAsset[]>(f, "logo", []))[0] ?? null;
  const contactOptions = [...new Set(json<string[]>(f, "contact_options", []).map((o) => String(o).trim().slice(0, 80)).filter(Boolean))].slice(0, 40);
  const payload = {
    id: 1,
    company_name: str(f, "company_name") || "Carrocerías Graas",
    legal_name: strOrNull(f, "legal_name"),
    phone: strOrNull(f, "phone"),
    whatsapp: str(f, "whatsapp").replace(/\D/g, "") || null,
    email: strOrNull(f, "email"),
    address: strOrNull(f, "address"),
    city: strOrNull(f, "city"),
    hours: strOrNull(f, "hours"),
    instagram: strOrNull(f, "instagram"),
    facebook: strOrNull(f, "facebook"),
    maps_query: strOrNull(f, "maps_query"),
    hero_title: strOrNull(f, "hero_title"),
    hero_kicker: strOrNull(f, "hero_kicker"),
    hero_subtitle: strOrNull(f, "hero_subtitle"),
    hero_interval: Math.min(20, Math.max(4, Number(f.get("hero_interval")) || 7)),
    about: strOrNull(f, "about"),
    notify_email: strOrNull(f, "notify_email"),
    jobs_email: strOrNull(f, "jobs_email"),
    hero_images: heroImages,
    about_images: aboutImages,
    team,
    logo,
    contact_options: contactOptions.length ? contactOptions : null,
  };
  let { error } = await supabase.from("settings").upsert(payload);
  // Columnas nuevas que pueden faltar si no se corrieron los SQL 004 / 005: guardamos el resto igual.
  const missing: string[] = [];
  for (const col of ["logo", "contact_options", "hero_interval"] as const) {
    if (error && new RegExp(col).test(error.message)) {
      missing.push(col);
      delete (payload as Record<string, unknown>)[col];
      ({ error } = await supabase.from("settings").upsert(payload));
    }
  }
  const logoMissing = missing.includes("logo");
  if (error) return { ok: false, message: error.message };
  const teamPhotos = (list: TeamMember[] | null | undefined) => (list ?? []).map((m) => m.photo).filter(Boolean) as MediaAsset[];
  await destroyAssets(
    removedAssets(
      [
        ...((before?.hero_images as MediaAsset[]) ?? []),
        ...((before?.about_images as MediaAsset[]) ?? []),
        ...teamPhotos(before?.team as TeamMember[]),
        ...(before?.logo ? [before.logo as MediaAsset] : []),
      ],
      [
        ...heroImages,
        ...aboutImages,
        ...teamPhotos(team),
        ...(logo && !logoMissing ? [logo] : []),
      ],
    ),
  );
  updateTag(TAGS.settings);
  if (missing.length) {
    const NAMES = { logo: ["el logo", "004-logo.sql"], contact_options: ["las opciones del formulario", "005-opciones-consulta.sql"], hero_interval: ["el tiempo entre fotos", "006-portada-textos.sql"] } as const;
    const list = [...new Map(missing.map((m) => NAMES[m as keyof typeof NAMES]).map((x) => [x[1], x])).values()];
    return { ok: false, message: `Se guardó todo menos ${list.map((x) => x[0]).join(" y ")}: falta correr ${list.map((x) => x[1]).join(" y ")} en Supabase.` };
  }
  if (f.get("_exit")) redirect("/admin?ok=1");
  return { ok: true, message: "Ajustes guardados. Ya se ven en la web." };
}

// ── Consultas ────────────────────────────────────────────────────────────────
export async function markLead(id: string, is_read: boolean) {
  await requireAdmin();
  const supabase = await createSessionClient();
  await supabase.from("leads").update({ is_read }).eq("id", id);
}

export async function deleteLead(id: string) {
  await requireAdmin();
  const supabase = await createSessionClient();
  const { error } = await supabase.from("leads").delete().eq("id", id);
  return { ok: !error };
}

// ── Postulaciones ────────────────────────────────────────────────────────────
export async function markApplication(id: string, is_read: boolean) {
  await requireAdmin();
  const supabase = await createSessionClient();
  await supabase.from("applications").update({ is_read }).eq("id", id);
}

export async function deleteApplication(id: string) {
  await requireAdmin();
  const supabase = await createSessionClient();
  const { data } = await supabase.from("applications").select("cv_path").eq("id", id).maybeSingle();
  const { error } = await supabase.from("applications").delete().eq("id", id);
  if (error) return { ok: false };
  if (data?.cv_path) await supabase.storage.from("cvs").remove([data.cv_path]);
  return { ok: true };
}

/** Link temporal (2 minutos) para ver o descargar un CV del bucket privado. */
export async function getCvUrl(path: string, download = false) {
  await requireAdmin();
  const supabase = await createSessionClient();
  const { data, error } = await supabase.storage.from("cvs").createSignedUrl(path, 120, download ? { download: true } : undefined);
  if (error || !data) return null;
  return data.signedUrl;
}

// ── Página de carrocerías térmicas ───────────────────────────────────────────
export async function saveThermalPage(_prev: FormState, f: FormData): Promise<FormState> {
  await requireAdmin();
  const supabase = await createSessionClient();
  const { data: before } = await supabase.from("settings").select("*").eq("id", 1).maybeSingle();
  const t = (k: string, n = 400) => str(f, k).slice(0, n);
  const items = <T extends Record<string, string>>(k: string, keys: (keyof T)[], max = 30, len = 2000) =>
    json<T[]>(f, k, [])
      .map((it) => Object.fromEntries(keys.map((key) => [key, String(it?.[key] ?? "").trim().slice(0, len)])) as T)
      .filter((it) => String(it[keys[0]] ?? ""))
      .slice(0, max);
  const image = cleanMedia(json<MediaAsset[]>(f, "image", []))[0] ?? null;
  const page: ThermalPage = {
    title: t("title", 120),
    intro: t("intro", 900),
    image,
    features_title: t("features_title", 120),
    features: items<TextItem>("features", ["title", "text"], 20, 400),
    uses_title: t("uses_title", 120),
    uses: items<TextItem>("uses", ["title", "text"], 20, 400),
    models_title: t("models_title", 120),
    guide_title: t("guide_title", 120),
    guide: items<GuideItem>("guide", ["h", "p"], 12, 4000),
    process_title: t("process_title", 120),
    process: items<TextItem>("process", ["title", "text"], 12, 400),
    faq_title: t("faq_title", 120),
    faq: items<FaqItem>("faq", ["q", "a"], 30, 1500),
    zones_title: t("zones_title", 120),
    zones_text: t("zones_text", 400),
    form_title: t("form_title", 120),
    form_text: t("form_text", 400),
    cta_title: t("cta_title", 120),
    cta_text: t("cta_text", 400),
  };
  const { error } = await supabase.from("settings").upsert({ id: 1, thermal_page: page });
  if (error) {
    if (/thermal_page/.test(error.message)) return { ok: false, message: "Falta correr supabase/008-termicos-panel.sql en Supabase (una sola vez) para poder guardar esta página." };
    return { ok: false, message: error.message };
  }
  // La foto y los textos viejos (de Ajustes) quedan reemplazados por los de acá.
  const old = [
    ...((before?.thermal_page as ThermalPage | null)?.image ? [(before!.thermal_page as ThermalPage).image as MediaAsset] : []),
    ...(before?.thermal_image ? [before.thermal_image as MediaAsset] : []),
  ];
  if (before && "thermal_image" in before) await supabase.from("settings").update({ thermal_title: null, thermal_intro: null, thermal_image: null }).eq("id", 1);
  await destroyAssets(removedAssets(old, image ? [image] : []));
  updateTag(TAGS.settings);
  if (f.get("_exit")) redirect("/admin?ok=1");
  return { ok: true, message: "Página de térmicos guardada. Ya se ve en la web." };
}

// ── Textos de las páginas Usados / Carrocerías / Trabajos ────────────────────
export async function savePageTexts(_prev: FormState, f: FormData): Promise<FormState> {
  await requireAdmin();
  const key = str(f, "page") as PageKey;
  if (!["usados", "carrocerias", "trabajos"].includes(key)) return { ok: false, message: "Página desconocida." };
  const supabase = await createSessionClient();
  const { data: before } = await supabase.from("settings").select("*").eq("id", 1).maybeSingle();
  const current = ((before as { page_texts?: PageTexts } | null)?.page_texts ?? {}) as PageTexts;
  const next: PageTexts = { ...current, [key]: { title: str(f, "title").slice(0, 120), text: str(f, "text").slice(0, 400), empty: str(f, "empty").slice(0, 300) } };
  const { error } = await supabase.from("settings").upsert({ id: 1, page_texts: next });
  if (error) {
    if (/page_texts/.test(error.message)) return { ok: false, message: "Falta correr supabase/009-textos-paginas.sql en Supabase (una sola vez)." };
    return { ok: false, message: error.message };
  }
  updateTag(TAGS.settings);
  return { ok: true, message: "Textos guardados. Ya se ven en la web." };
}
