-- ============================================================================
--  Logo subible desde el panel (Ajustes → Logo)
--  Corré este archivo en Supabase → SQL Editor (se puede repetir sin problema).
--  Si queda vacío, la web usa el logo oficial en vectores.
-- ============================================================================
alter table public.settings add column if not exists logo jsonb; -- { public_id, url, width, height }
