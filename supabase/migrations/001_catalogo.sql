-- Ibiza Beauty: catálogo (categorias, eventos, produtos), admins e fotos.
-- Leitura pública; escrita só para e-mails cadastrados em public.admins.

create table if not exists public.admins (
  email text primary key
);

create table if not exists public.categorias (
  slug text primary key,
  nome text not null,
  imagem text,
  descricao text,
  ordem int not null default 0
);

create table if not exists public.eventos (
  slug text primary key,
  nome text not null,
  titulo text,
  texto text,
  inicio timestamptz,
  fim timestamptz,
  ativo boolean not null default true,
  ordem int not null default 0
);

create table if not exists public.produtos (
  id text primary key default gen_random_uuid()::text,
  nome text not null,
  marca text,
  categoria text references public.categorias(slug) on update cascade on delete set null,
  preco numeric(10,2) not null check (preco >= 0),
  imagem text,
  tamanho text,
  selo text,
  descricao text,
  eventos text[] not null default '{}',
  ativo boolean not null default true,
  ordem int not null default 0,
  atualizado_em timestamptz not null default now()
);

create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = ''
as $$ select exists (select 1 from public.admins a where a.email = (auth.jwt() ->> 'email')) $$;

create or replace function public.toca_atualizado()
returns trigger language plpgsql set search_path = ''
as $$ begin new.atualizado_em = now(); return new; end $$;

drop trigger if exists produtos_atualizado on public.produtos;
create trigger produtos_atualizado before update on public.produtos
for each row execute function public.toca_atualizado();

alter table public.admins enable row level security;
alter table public.categorias enable row level security;
alter table public.eventos enable row level security;
alter table public.produtos enable row level security;

-- admins: cada admin só se enxerga
create policy "admin ve a si" on public.admins for select to authenticated
  using (email = (select auth.jwt() ->> 'email'));

-- leitura pública
create policy "le categorias" on public.categorias for select using (true);
create policy "le eventos" on public.eventos for select using (true);
create policy "le produtos ativos" on public.produtos for select
  using (ativo or (select public.is_admin()));

-- escrita só admin
create policy "admin categorias" on public.categorias for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "admin eventos" on public.eventos for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "admin produtos" on public.produtos for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

-- fotos dos produtos (bucket público para leitura)
insert into storage.buckets (id, name, public) values ('produtos', 'produtos', true)
on conflict (id) do nothing;

create policy "admin envia fotos" on storage.objects for insert to authenticated
  with check (bucket_id = 'produtos' and (select public.is_admin()));
create policy "admin altera fotos" on storage.objects for update to authenticated
  using (bucket_id = 'produtos' and (select public.is_admin()));
create policy "admin apaga fotos" on storage.objects for delete to authenticated
  using (bucket_id = 'produtos' and (select public.is_admin()));

-- 002: is_admin movida para esquema interno (não exposto na API)
create schema if not exists privado;
grant usage on schema privado to anon, authenticated;
create or replace function privado.is_admin()
returns boolean language sql stable security definer set search_path = ''
as $$ select exists (select 1 from public.admins a where a.email = (auth.jwt() ->> 'email')) $$;
revoke all on function privado.is_admin() from public;
grant execute on function privado.is_admin() to anon, authenticated;
-- (as políticas acima foram recriadas apontando para privado.is_admin() e public.is_admin() foi removida)
