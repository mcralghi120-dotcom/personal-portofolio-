create table if not exists public.portfolio_admins (
  user_id uuid primary key references auth.users (id) on delete cascade,
  display_name text not null default '',
  role text not null default 'owner' check (role in ('owner', 'editor')),
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

alter table public.portfolio_admins enable row level security;
revoke all on table public.portfolio_admins from anon, authenticated;
grant select on table public.portfolio_admins to authenticated;

create or replace function public.is_portfolio_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.portfolio_admins as admin
    where admin.user_id = (select auth.uid())
      and admin.is_active
  );
$$;

revoke all on function public.is_portfolio_admin() from public, anon;
grant execute on function public.is_portfolio_admin() to authenticated;

drop policy if exists "portfolio admins read own or admins" on public.portfolio_admins;
create policy "portfolio admins read own or admins"
  on public.portfolio_admins
  for select
  to authenticated
  using (user_id = (select auth.uid()) or (select public.is_portfolio_admin()));

grant select on table public.portfolio_state to anon, authenticated;
grant insert, update, delete on table public.portfolio_state to authenticated;

drop policy if exists "portfolio state admin insert" on public.portfolio_state;
create policy "portfolio state admin insert"
  on public.portfolio_state
  for insert
  to authenticated
  with check ((select public.is_portfolio_admin()));

drop policy if exists "portfolio state admin update" on public.portfolio_state;
create policy "portfolio state admin update"
  on public.portfolio_state
  for update
  to authenticated
  using ((select public.is_portfolio_admin()))
  with check ((select public.is_portfolio_admin()));

drop policy if exists "portfolio state admin delete" on public.portfolio_state;
create policy "portfolio state admin delete"
  on public.portfolio_state
  for delete
  to authenticated
  using ((select public.is_portfolio_admin()));

update storage.buckets
set
  public = true,
  file_size_limit = 15728640,
  allowed_mime_types = array[
    'image/jpeg',
    'image/png',
    'image/webp',
    'image/gif',
    'image/avif',
    'application/pdf'
  ]::text[]
where id = 'Portofolio-media';

drop policy if exists "portfolio media public read" on storage.objects;
create policy "portfolio media public read"
  on storage.objects
  for select
  to anon, authenticated
  using (bucket_id = 'Portofolio-media');

drop policy if exists "portfolio media admin insert" on storage.objects;
create policy "portfolio media admin insert"
  on storage.objects
  for insert
  to authenticated
  with check (
    bucket_id = 'Portofolio-media'
    and (select public.is_portfolio_admin())
  );

drop policy if exists "portfolio media admin update" on storage.objects;
create policy "portfolio media admin update"
  on storage.objects
  for update
  to authenticated
  using (
    bucket_id = 'Portofolio-media'
    and (select public.is_portfolio_admin())
  )
  with check (
    bucket_id = 'Portofolio-media'
    and (select public.is_portfolio_admin())
  );

drop policy if exists "portfolio media admin delete" on storage.objects;
create policy "portfolio media admin delete"
  on storage.objects
  for delete
  to authenticated
  using (
    bucket_id = 'Portofolio-media'
    and (select public.is_portfolio_admin())
  );
