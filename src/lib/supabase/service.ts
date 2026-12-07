import "server-only";
import { createClient } from "@supabase/supabase-js";
import { config } from "../config";

/**
 * Cliente con la clave secreta (SUPABASE_SERVICE_ROLE_KEY: "Secret key" sb_secret_... o la service_role anterior).
 * Solo se usa en el servidor para adjuntar el CV al email. Nunca se expone al navegador.
 * Si la variable no está cargada devuelve null y el email sale igual, con el link al panel.
 */
export function createServiceClient() {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!key || !config.supabaseUrl) return null;
  return createClient(config.supabaseUrl, key, { auth: { persistSession: false, autoRefreshToken: false } });
}
