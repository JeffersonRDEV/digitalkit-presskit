-- =====================================================================
--  PRESSKIT — configuração do Supabase (rodar UMA vez por cliente)
--  Supabase > SQL Editor > New query > cole tudo > Run
--
--  ANTES DE RODAR: troque o e-mail na última linha deste arquivo pelo
--  e-mail que o cliente vai usar para entrar no painel.
-- =====================================================================

-- 1) Tabela com o conteúdo do site (uma linha só, id = 1)
create table if not exists public.presskit (
  id          int primary key default 1 check (id = 1),
  dados       jsonb not null default '{}'::jsonb,
  atualizado  timestamptz not null default now()
);
insert into public.presskit (id) values (1) on conflict (id) do nothing;

-- 2) Quem pode editar (e-mails autorizados a usar o painel)
create table if not exists public.admins (
  email text primary key
);

-- Função auxiliar: o usuário logado é admin?
create or replace function public.eh_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.admins
    where lower(email) = lower(coalesce(auth.jwt() ->> 'email', ''))
  );
$$;

-- 3) Segurança (RLS): todo mundo LÊ o site; só admin ALTERA
alter table public.presskit enable row level security;
alter table public.admins   enable row level security;

drop policy if exists "presskit leitura publica" on public.presskit;
create policy "presskit leitura publica" on public.presskit
  for select using (true);

drop policy if exists "presskit admin altera" on public.presskit;
create policy "presskit admin altera" on public.presskit
  for update using (public.eh_admin()) with check (public.eh_admin());

drop policy if exists "admins se veem" on public.admins;
create policy "admins se veem" on public.admins
  for select using (public.eh_admin());

-- 3b) Permissões de acesso pela API (projetos novos do Supabase não liberam sozinhos)
grant usage on schema public to anon, authenticated;
grant select on public.presskit to anon, authenticated;
grant update on public.presskit to authenticated;
grant select on public.admins to authenticated;
grant execute on function public.eh_admin() to anon, authenticated;

-- 4) Armazenamento de fotos, logo e vídeo (bucket público "midia")
insert into storage.buckets (id, name, public)
values ('midia', 'midia', true)
on conflict (id) do update set public = true;

drop policy if exists "midia leitura publica" on storage.objects;
create policy "midia leitura publica" on storage.objects
  for select using (bucket_id = 'midia');

drop policy if exists "midia admin envia" on storage.objects;
create policy "midia admin envia" on storage.objects
  for insert with check (bucket_id = 'midia' and public.eh_admin());

drop policy if exists "midia admin altera" on storage.objects;
create policy "midia admin altera" on storage.objects
  for update using (bucket_id = 'midia' and public.eh_admin());

drop policy if exists "midia admin apaga" on storage.objects;
create policy "midia admin apaga" on storage.objects
  for delete using (bucket_id = 'midia' and public.eh_admin());

-- 5) E-MAIL DO CLIENTE (troque antes de rodar; pode repetir a linha para mais pessoas)
insert into public.admins (email) values ('cliente@email.com') on conflict do nothing;
