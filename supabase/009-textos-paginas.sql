-- ============================================================================
--  Títulos y descripciones editables de las páginas Usados, Carrocerías y Trabajos
--  (se editan arriba de cada sección del panel). Corré en Supabase → SQL Editor.
-- ============================================================================
alter table public.settings add column if not exists page_texts jsonb;
