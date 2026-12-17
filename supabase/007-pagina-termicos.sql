-- ============================================================================
--  Página /carrocerias-termicas editable (Ajustes → Página de carrocerías térmicas):
--  título, texto de presentación y foto principal.
--  Corré este archivo en Supabase → SQL Editor. Se puede repetir sin problema.
-- ============================================================================
alter table public.settings add column if not exists thermal_title text;
alter table public.settings add column if not exists thermal_intro text;
alter table public.settings add column if not exists thermal_image jsonb;
