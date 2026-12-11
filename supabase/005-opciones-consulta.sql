-- ============================================================================
--  Opciones editables de "Qué necesitás" en el formulario de consulta
--  (Ajustes → Formulario de consulta). Corré este archivo en Supabase → SQL Editor.
--  Se puede repetir sin problema. Si queda vacío, la web usa las opciones de fábrica.
-- ============================================================================
alter table public.settings add column if not exists contact_options jsonb; -- ["Carrocería térmica", ...]
