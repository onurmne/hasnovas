-- Financial and privileged tables are writable only through trusted RPCs.
drop policy if exists profiles_update on public.profiles;
create policy profiles_update on public.profiles
  for update to authenticated
  using (auth.uid() = id or public.is_admin())
  with check (auth.uid() = id or public.is_admin());
revoke update on public.profiles from anon, authenticated;
grant update (full_name, updated_at) on public.profiles to authenticated;

drop policy if exists contracts_insert on public.contracts;
revoke insert, update, delete on public.contracts from anon, authenticated;

drop policy if exists withdrawals_insert on public.withdrawals;
revoke insert, update, delete on public.withdrawals from anon, authenticated;

drop policy if exists deposits_insert on public.deposits;
create policy deposits_insert on public.deposits
  for insert to authenticated
  with check (auth.uid() = user_id and status = 'pending'
    and processed_at is null and admin_note is null);
revoke insert, update, delete on public.deposits from anon, authenticated;
grant insert (user_id, package_id, amount_usdt, network, deposit_address, tx_hash, status)
  on public.deposits to authenticated;

drop policy if exists tickets_insert on public.support_tickets;
create policy tickets_insert on public.support_tickets
  for insert to authenticated
  with check (auth.uid() = user_id and status = 'open');
revoke insert on public.support_tickets from anon, authenticated;
grant insert (user_id, email, subject, message, status) on public.support_tickets to authenticated;

revoke all on public.profiles, public.contracts, public.deposits,
  public.withdrawals, public.ledger_entries, public.audit_logs,
  public.support_tickets from anon;
revoke insert, update, delete on public.ledger_entries, public.audit_logs from authenticated;

drop policy if exists packages_admin_update on public.packages;
create policy packages_admin_update on public.packages
  for update to authenticated
  using (public.is_admin())
  with check (public.is_admin());
revoke update on public.packages from anon, authenticated;
grant update (name, tier_order, featured, price_usdt, hashrate_mh,
  duration_days, daily_rate_percent, is_active)
  on public.packages to authenticated;
