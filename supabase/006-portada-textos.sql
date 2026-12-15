-- ============================================================================
--  Portada: tiempo entre fotos (Ajustes → Portada → "Cambia cada").
--  Los textos de cada foto se guardan junto a la foto (no necesitan columna nueva).
--  Corré este archivo en Supabase → SQL Editor. Se puede repetir sin problema.
-- ============================================================================
alter table public.settings add column if not exists hero_interval int default 7;
