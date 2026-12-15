-- Restrict deposit approval to authenticated administrators.
revoke all on function public.admin_approve_deposit(uuid, boolean) from public, anon;
grant execute on function public.admin_approve_deposit(uuid, boolean) to authenticated;

-- These helpers must not be callable by anonymous clients.
revoke all on function public.is_admin() from public, anon;
grant execute on function public.is_admin() to authenticated;

-- Authenticated clients must not be able to create arbitrary audit records.
revoke insert, update, delete on public.audit_logs from anon, authenticated;
