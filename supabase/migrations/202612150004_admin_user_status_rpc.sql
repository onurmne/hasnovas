create or replace function public.admin_set_user_status(
  p_user_id uuid,
  p_status text
)
returns void
language plpgsql
security definer
set search_path = pg_catalog, public
as $$
begin
  if auth.uid() is null or not public.is_admin() then
    raise exception 'Admin permission required';
  end if;
  if p_status not in ('active', 'suspended', 'pending_verification') then
    raise exception 'Invalid account status';
  end if;
  if exists (select 1 from public.profiles where id = p_user_id and role = 'admin') then
    raise exception 'Admin accounts cannot be changed through this action';
  end if;
  update public.profiles
     set status = p_status, updated_at = now()
   where id = p_user_id;
  if not found then raise exception 'User not found'; end if;
end;
$$;

revoke all on function public.admin_set_user_status(uuid, text) from public, anon;
grant execute on function public.admin_set_user_status(uuid, text) to authenticated;
