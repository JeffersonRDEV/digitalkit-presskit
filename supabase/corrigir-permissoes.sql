-- =====================================================================
--  CORREÇÃO: rode isto se você já rodou o setup.sql antes de 02/12/2026
--  e o site mostra "permission denied for table presskit".
--  Supabase > SQL Editor > New query > cole > Run
-- =====================================================================
grant usage on schema public to anon, authenticated;
grant select on public.presskit to anon, authenticated;
grant update on public.presskit to authenticated;
grant select on public.admins to authenticated;
grant execute on function public.eh_admin() to anon, authenticated;
