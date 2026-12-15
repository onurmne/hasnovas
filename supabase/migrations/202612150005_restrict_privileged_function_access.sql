-- Restrict privileged RPC access to authenticated users and real admins.
revoke all on function public.admin_approve_deposit(uuid, boolean) from public, anon;
grant execute on function public.admin_approve_deposit(uuid, boolean) to authenticated;

-- Authorization derives only from the protected profiles.role field.
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = pg_catalog, public
as $$
  select auth.uid() is not null
     and exists (
       select 1 from public.profiles
        where id = auth.uid() and role = 'admin'
     );
$$;
revoke all on function public.is_admin() from public, anon;
grant execute on function public.is_admin() to authenticated;

-- Authenticated clients must not be able to forge audit records.
revoke insert, update, delete on public.audit_logs from anon, authenticated;
