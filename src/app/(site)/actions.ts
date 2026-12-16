"use server";

import { config, isSupabaseConfigured } from "@/lib/config";
import { getSettings } from "@/lib/data";
import { emailTemplate, sendEmail } from "@/lib/email";
import { createPublicClient } from "@/lib/supabase/public";
import { createServiceClient, serviceKeyStatus } from "@/lib/supabase/service";
import { whatsappLink } from "@/lib/utils";
import { checkSubmission, issueToken } from "@/lib/antibot";

/** Link de WhatsApp para responder a un teléfono argentino escrito de cualquier forma. */
const waReply = (phone: string, text: string) => {
  let n = phone.replace(/\D/g, "").replace(/^0/, "");
  if (!n.startsWith("54")) n = "549" + n;
  return whatsappLink(n, text);
};

export type ContactState = { ok: boolean; message: string } | null;

/** Ficha firmada que pide el navegador al abrir un formulario (ver lib/antibot.ts). */
export async function getFormToken() {
  return issueToken();
}

/** Máximo de envíos por el mismo teléfono o email en la última hora. */
async function tooMany(table: "leads" | "applications", phone: string, email: string, max: number) {
  const db = createServiceClient();
  if (!db || (!phone && !email)) return false;
  const since = new Date(Date.now() - 60 * 60 * 1000).toISOString();
  const or = [phone && `phone.eq.${phone.replace(/[,()]/g, "")}`, email && `email.eq.${email.replace(/[,()]/g, "")}`].filter(Boolean).join(",");
  const { count } = await db.from(table).select("id", { count: "exact", head: true }).gte("created_at", since).or(or);
  return (count ?? 0) >= max;
}

const THANKS = "¡Gracias! Recibimos tu consulta y te respondemos a la brevedad.";

export async function sendContact(_prev: ContactState, formData: FormData): Promise<ContactState> {
  const name = String(formData.get("name") ?? "").trim();
  const phone = String(formData.get("phone") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim();
  const interest = String(formData.get("interest") ?? "").trim();
  const message = String(formData.get("message") ?? "").trim();
  const source = String(formData.get("source") ?? "web").slice(0, 120);

  if (name.length < 2) return { ok: false, message: "Ingresá tu nombre." };
  if (!phone && !email) return { ok: false, message: "Dejanos un teléfono o un email para responderte." };
  if (message.length > 3000) return { ok: false, message: "El mensaje es demasiado largo." };

  // Antibots: si parece un bot, respondemos "enviado" pero no guardamos ni avisamos.
  const verdict = await checkSubmission(formData, { name, email, phone, message });
  if (!verdict.ok) return verdict.silent ? { ok: true, message: THANKS } : { ok: false, message: verdict.message };

  if (!isSupabaseConfigured) {
    return { ok: true, message: "¡Gracias! (Modo demo: la consulta no se guardó porque falta configurar la base de datos.)" };
  }
  if (await tooMany("leads", phone, email, 3)) {
    return { ok: true, message: "Ya recibimos tus consultas. Te respondemos a la brevedad; si es urgente, escribinos por WhatsApp." };
  }

  const { error } = await createPublicClient()
    .from("leads")
    .insert({ name, phone: phone || null, email: email || null, interest: interest || null, message: message || null, source });

  if (error) return { ok: false, message: "No pudimos enviar la consulta. Probá por WhatsApp." };

  const settings = await getSettings();
  if (settings.notify_email) {
    await sendEmail({
      to: settings.notify_email,
      replyTo: email || null,
      subject: `Nueva consulta web: ${name}${interest ? ` (${interest})` : ""}`,
      html: emailTemplate({
        title: "Nueva consulta desde la web",
        rows: [["Nombre", name], ["Teléfono", phone], ["Email", email], ["Interés", interest], ["Desde", source]],
        message,
        buttons: [
          ...(phone ? [{ label: "Responder por WhatsApp", href: waReply(phone, `Hola ${name}, te escribimos de Carrocerías Graas por tu consulta.`), tone: "green" as const }] : []),
          { label: "Ver en el panel", href: `${config.siteUrl}/admin/consultas`, tone: "dark" as const },
        ],
        note: email ? "Si respondés este correo, la respuesta le llega directo a quien hizo la consulta." : undefined,
      }),
    });
  }
  return { ok: true, message: THANKS };
}

// ── Trabajá con nosotros ─────────────────────────────────────────────────────
export type ApplyState = { ok: boolean; message: string } | null;

const CV_TYPES = ["application/pdf", "image/jpeg", "image/png", "image/webp"];
const CV_MAX = 8 * 1024 * 1024;

/**
 * Recibe la postulación. El CV ya fue subido por el navegador al bucket privado "cvs"
 * (así no pasa por el servidor, que en Vercel limita los envíos a 4,5 MB); acá llega solo su ruta.
 */
export async function sendApplication(_prev: ApplyState, f: FormData): Promise<ApplyState> {

  const name = String(f.get("name") ?? "").trim();
  const phone = String(f.get("phone") ?? "").trim();
  const email = String(f.get("email") ?? "").trim();
  const city = String(f.get("city") ?? "").trim();
  const position = String(f.get("position") ?? "").trim();
  const message = String(f.get("message") ?? "").trim().slice(0, 3000);
  const cvPath = String(f.get("cv_path") ?? "").trim();
  const cvName = String(f.get("cv_name") ?? "").trim().slice(0, 200);
  const cvType = String(f.get("cv_type") ?? "").trim();
  const cvSize = Number(f.get("cv_size") ?? 0);

  if (name.length < 2) return { ok: false, message: "Ingresá tu nombre y apellido." };
  if (!phone && !email) return { ok: false, message: "Dejanos un teléfono o un email para contactarte." };
  const verdict = await checkSubmission(f, { name, email, phone, message });
  if (!verdict.ok) return verdict.silent ? { ok: true, message: "¡Gracias por postularte!" } : { ok: false, message: verdict.message };
  if (!isSupabaseConfigured) {
    return { ok: true, message: "¡Gracias! (Modo demo: la postulación no se guardó porque falta configurar la base de datos.)" };
  }
  if (!cvPath) return { ok: false, message: "Adjuntá tu CV en PDF o foto." };
  if (!/^\d{4}-\d{2}\/[a-z0-9-]+\.(pdf|jpg|jpeg|png|webp)$/i.test(cvPath)) return { ok: false, message: "El archivo del CV no es válido." };
  if (!CV_TYPES.includes(cvType) || cvSize > CV_MAX) return { ok: false, message: "El CV tiene que ser PDF o imagen de hasta 8 MB." };
  if (await tooMany("applications", phone, email, 2)) return { ok: true, message: "Ya recibimos tu postulación. ¡Gracias!" };

  const { error } = await createPublicClient().from("applications").insert({
    name,
    phone: phone || null,
    email: email || null,
    city: city || null,
    position: position || null,
    message: message || null,
    cv_path: cvPath,
    cv_name: cvName || null,
    cv_size: cvSize || null,
    cv_type: cvType,
  });
  if (error) return { ok: false, message: "No pudimos enviar tu postulación. Probá de nuevo en unos minutos." };

  const settings = await getSettings();
  const jobsTo = settings.jobs_email || settings.notify_email;
  if (jobsTo) {
    // Adjunta el CV al email y suma un link de descarga (requiere la clave secreta de Supabase en Vercel).
    const attachments: { filename: string; content: Buffer; contentType: string }[] = [];
    let downloadUrl = "";
    let problem = "";
    const keyStatus = serviceKeyStatus();
    const service = createServiceClient();
    if (!service) {
      problem =
        keyStatus === "wrong"
          ? "No se pudo adjuntar el CV: en Vercel, SUPABASE_SERVICE_ROLE_KEY tiene la clave pública. Tiene que ser la “Secret key” (sb_secret_…)."
          : "No se pudo adjuntar el CV: falta cargar SUPABASE_SERVICE_ROLE_KEY (la “Secret key” de Supabase) en Vercel.";
    } else {
      try {
        const { data: blob, error: dlError } = await service.storage.from("cvs").download(cvPath);
        if (dlError || !blob) throw dlError ?? new Error("archivo vacío");
        const ext = cvPath.split(".").pop();
        const safe = (cvName || `CV ${name}.${ext}`).replace(/[^\w.\- áéíóúñÁÉÍÓÚÑ]/g, "_");
        attachments.push({ filename: safe, content: Buffer.from(await blob.arrayBuffer()), contentType: cvType });
      } catch (e) {
        console.error("[postulación] no se pudo descargar el CV para adjuntarlo:", e);
        problem = "No se pudo adjuntar el CV al correo. Descargalo con el botón o desde el panel.";
      }
      // Link de descarga directo, válido 7 días (por si el adjunto no se ve o se reenvía el mail).
      const { data: signed } = await service.storage.from("cvs").createSignedUrl(cvPath, 60 * 60 * 24 * 7, { download: cvName || true });
      downloadUrl = signed?.signedUrl ?? "";
    }
    if (problem) console.error("[postulación]", problem);

    await sendEmail({
      to: jobsTo,
      replyTo: email || null,
      subject: `Nueva postulación: ${name}${position ? ` (${position})` : ""}`,
      attachments,
      html: emailTemplate({
        title: "Nueva postulación en “Trabajá con nosotros”",
        rows: [["Nombre", name], ["Teléfono", phone], ["Email", email], ["Localidad", city], ["Puesto", position], ["CV", cvName]],
        message,
        buttons: [
          ...(phone ? [{ label: "Responder por WhatsApp", href: waReply(phone, `Hola ${name}, te escribimos de Carrocerías Graas por tu postulación.`), tone: "green" as const }] : []),
          ...(downloadUrl ? [{ label: "Descargar CV", href: downloadUrl, tone: "dark" as const }] : []),
          { label: "Ver en el panel", href: `${config.siteUrl}/admin/postulaciones`, tone: "dark" as const },
        ],
        note: problem || "El CV va adjunto a este correo (abajo de todo). El botón “Descargar CV” funciona durante 7 días.",
      }),
    });
  }
  return { ok: true, message: "Recibimos tu postulación. Si tu perfil coincide con una búsqueda, te vamos a contactar." };
}
