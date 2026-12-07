-- ============================================================================
--  Fotos de "Una empresa familiar" y tarjetas del equipo
--  Corré este archivo en Supabase → SQL Editor (se puede repetir sin problema).
-- ============================================================================
alter table public.settings add column if not exists about_images jsonb not null default '[]'::jsonb; -- fotos de Nosotros (pasan solas)
alter table public.settings add column if not exists team jsonb not null default '[]'::jsonb;         -- [{ id, name, role, photo }]
