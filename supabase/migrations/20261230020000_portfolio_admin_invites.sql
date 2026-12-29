create table if not exists public.portfolio_admin_invites (
  email text primary key check (email = lower(email)),
  role text not null default 'owner' check (role in ('owner', 'editor')),
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

alter table public.portfolio_admin_invites enable row level security;
revoke all on table public.portfolio_admin_invites from anon, authenticated;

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
  )
  or exists (
    select 1
    from public.portfolio_admin_invites as invite
    join auth.users as auth_user
      on lower(auth_user.email) = invite.email
    where auth_user.id = (select auth.uid())
      and auth_user.email_confirmed_at is not null
      and invite.is_active
  );
$$;

revoke all on function public.is_portfolio_admin() from public, anon;
grant execute on function public.is_portfolio_admin() to authenticated;
