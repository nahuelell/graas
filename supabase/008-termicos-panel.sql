-- ============================================================================
--  Panel → Térmicos: todo el contenido de /carrocerias-termicas
--  (encabezado, características, rubros, guía, proceso, preguntas, ciudades y cierre).
--  Corré este archivo en Supabase → SQL Editor. Se puede repetir sin problema.
-- ============================================================================
alter table public.settings add column if not exists thermal_page jsonb;
