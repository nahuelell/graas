import "server-only";
import { createClient } from "@supabase/supabase-js";
import { config } from "../config";

/**
 * Cliente con la clave secreta de Supabase ("Secret key" sb_secret_... o la service_role anterior).
 * Solo se usa en el servidor: adjuntar el CV al email y límites antibots. Nunca se expone al navegador.
 * Se acepta con cualquiera de estos nombres de variable en Vercel.
 */
const NAMES = ["SUPABASE_SERVICE_ROLE_KEY", "SUPABASE_SECRET_KEY", "SUPABASE_SERVICE_KEY"] as const;

function rawKey() {
  for (const n of NAMES) {
    const v = process.env[n]?.trim();
    if (v) return v;
  }
  return "";
}

/** "ok" | "missing" (no está cargada) | "wrong" (cargaron la pública por error). */
export function serviceKeyStatus(): "ok" | "missing" | "wrong" {
  const k = rawKey();
  if (!k) return "missing";
  if (k.startsWith("sb_publishable_")) return "wrong";
  if (k.startsWith("eyJ")) {
    try {
      const payload = JSON.parse(Buffer.from(k.split(".")[1], "base64url").toString());
      if (payload.role !== "service_role") return "wrong";
    } catch {
      return "wrong";
    }
  }
  return "ok";
}

export function createServiceClient() {
  if (serviceKeyStatus() !== "ok" || !config.supabaseUrl) return null;
  return createClient(config.supabaseUrl, rawKey(), { auth: { persistSession: false, autoRefreshToken: false } });
}
