import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";

/**
 * Defensa contra bots en los formularios públicos (consultas y postulaciones).
 * Capas, de la más barata a la más fuerte:
 *  1. Campo trampa ("website") invisible para personas.
 *  2. Ficha firmada que el navegador pide al abrir la página: sin JavaScript no hay ficha.
 *  3. Tiempo mínimo: nadie completa el formulario en menos de 4 segundos.
 *  4. Señal de interacción real (teclado, mouse o dedo) dentro del formulario.
 *  5. Filtro de contenido típico de spam (links, alfabetos ajenos, etc.).
 *  6. Límite de envíos por el mismo teléfono o email.
 *  7. Opcional: Cloudflare Turnstile (gratis), si se cargan sus claves.
 * Ante bots se responde "enviado" sin guardar nada, así no aprenden a esquivarlo.
 */

const MIN_MS = 4_000;
const MAX_MS = 12 * 60 * 60 * 1000;

const secret = () =>
  process.env.FORM_SECRET || process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.CLOUDINARY_API_SECRET || "graas-formularios";

const sign = (ts: string) => createHmac("sha256", secret()).update(`form:${ts}`).digest("base64url").slice(0, 32);

export function issueToken() {
  const ts = String(Date.now());
  return `${ts}.${sign(ts)}`;
}

export type Verdict = { ok: true } | { ok: false; silent: true } | { ok: false; silent: false; message: string };

const BOT: Verdict = { ok: false, silent: true };

export async function checkSubmission(f: FormData, fields: { name: string; email: string; phone: string; message: string }): Promise<Verdict> {
  // 1. Campo trampa
  if (String(f.get("website") ?? "").length > 0) return BOT;

  // 2. Ficha firmada
  const token = String(f.get("ft") ?? "");
  const [ts, sig] = token.split(".");
  if (!ts || !sig) return { ok: false, silent: false, message: "No pudimos verificar el envío. Recargá la página y probá de nuevo." };
  const good = Buffer.from(sign(ts));
  const got = Buffer.from(sig);
  if (good.length !== got.length || !timingSafeEqual(good, got)) return BOT;

  // 3. Tiempo
  const elapsed = Date.now() - Number(ts);
  if (!Number.isFinite(elapsed) || elapsed < MIN_MS) return BOT;
  if (elapsed > MAX_MS) return { ok: false, silent: false, message: "La página estuvo abierta mucho tiempo. Recargala y enviá de nuevo." };

  // 4. Interacción real
  if (String(f.get("hx") ?? "") !== "1") return BOT;

  // 5. Contenido
  if (looksLikeSpam(fields)) return BOT;

  // 6. Datos de contacto con forma real
  const digits = fields.phone.replace(/\D/g, "");
  if (fields.phone && (digits.length < 8 || digits.length > 15)) return { ok: false, silent: false, message: "Revisá el teléfono: poné el número con característica." };
  if (fields.email && !/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(fields.email)) return { ok: false, silent: false, message: "Revisá el email." };

  // 7. Turnstile (solo si está configurado)
  const tsSecret = process.env.TURNSTILE_SECRET_KEY;
  if (tsSecret && process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY) {
    const response = String(f.get("cf-turnstile-response") ?? "");
    if (!response) return { ok: false, silent: false, message: "Confirmá que no sos un robot y enviá de nuevo." };
    try {
      const r = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({ secret: tsSecret, response }),
      });
      const data = (await r.json()) as { success?: boolean };
      if (!data.success) return { ok: false, silent: false, message: "No pudimos verificar que no seas un robot. Probá de nuevo." };
    } catch {
      // Si Cloudflare no responde, no bloqueamos a la persona: quedan las otras capas.
    }
  }
  return { ok: true };
}

const URL_RE = /(https?:\/\/|www\.|\b[a-z0-9-]+\.(com|net|org|ru|xyz|top|info|biz|io|co|online|site|shop)\b)/gi;
const FOREIGN_RE = /[Ѐ-ӿ֐-׿؀-ۿ฀-๿぀-ヿ一-鿿가-힯]/;
const SPAM_WORDS =
  /\b(seo|backlinks?|crypto|bitcoin|casino|viagra|cialis|loan|forex|porn|sex|dating|investment opportunity|web ?design services|rank your website|guest post)\b/i;

export function looksLikeSpam({ name, email, message }: { name: string; email: string; message: string }) {
  const all = `${name} ${message}`;
  if (URL_RE.test(name)) return true;
  URL_RE.lastIndex = 0;
  const links = message.match(URL_RE)?.length ?? 0;
  if (links >= 2) return true;
  if (FOREIGN_RE.test(all)) return true;
  if (SPAM_WORDS.test(all)) return true;
  if (/<[a-z][\s\S]*>|\[url=|\[link=/i.test(message)) return true;
  if (name.length > 60 || /\d{4,}/.test(name)) return true;
  // nombres al azar tipo "XkQwErTyLmP" (una sola palabra larga con mayúsculas mezcladas)
  if (!/\s/.test(name) && name.length >= 12 && /[a-z][A-Z]/.test(name)) return true;
  if (email && /\.(ru|cn|top|xyz|click|work|loan)$/i.test(email)) return true;
  return false;
}
