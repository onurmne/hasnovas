-- Lock down direct client writes while preserving narrowly scoped admin UI updates.
-- Financial balance mutations remain inside SECURITY DEFINER RPCs.

drop policy if exists profiles_update on public.profiles;
create policy profiles_update on public.profiles
  for update to authenticated
  using ((select auth.uid()) = id or public.is_admin())
  with check ((select auth.uid()) = id or public.is_admin());
revoke update on public.profiles from anon, authenticated;
grant update (full_name, updated_at) on public.profiles to authenticated;

-- Users cannot create or alter contracts directly. Admins retain status-only
-- updates through the existing admin UI and the explicit admin-only RLS policy.
drop policy if exists contracts_insert on public.contracts;
drop policy if exists contracts_update on public.contracts;
create policy contracts_update on public.contracts
  for update to authenticated
  using (public.is_admin())
  with check (public.is_admin());
revoke insert, update, delete on public.contracts from anon, authenticated;
grant update (status) on public.contracts to authenticated;

-- The UI supports paused contracts; align the database constraint with it.
alter table public.contracts drop constraint if exists contracts_status_check;
alter table public.contracts add constraint contracts_status_check
  check (status = any (array['pending','active','paused','completed','cancelled']));

-- Withdrawals are created and processed only through the validated RPCs.
drop policy if exists withdrawals_insert on public.withdrawals;
revoke insert, update, delete on public.withdrawals from anon, authenticated;

-- Users may submit pending deposits, but only admins may reject/update them.
drop policy if exists deposits_insert on public.deposits;
drop policy if exists deposits_update on public.deposits;
create policy deposits_insert on public.deposits
  for insert to authenticated
  with check ((select auth.uid()) = user_id and status = 'pending'
    and processed_at is null and admin_note is null);
create policy deposits_update on public.deposits
  for update to authenticated
  using (public.is_admin())
  with check (public.is_admin());
revoke insert, update, delete on public.deposits from anon, authenticated;
grant insert (user_id, package_id, amount_usdt, network, deposit_address, tx_hash, status)
  on public.deposits to authenticated;
grant update (status, processed_at, admin_note) on public.deposits to authenticated;

-- Support tickets can be created by their owner; status updates are admin-only.
drop policy if exists tickets_insert on public.support_tickets;
drop policy if exists tickets_update on public.support_tickets;
create policy tickets_insert on public.support_tickets
  for insert to authenticated
  with check ((select auth.uid()) = user_id and status = 'open');
create policy tickets_update on public.support_tickets
  for update to authenticated
  using (public.is_admin())
  with check (public.is_admin());
revoke insert, update, delete on public.support_tickets from anon, authenticated;
grant insert (user_id, email, subject, message, status) on public.support_tickets to authenticated;
grant update (status) on public.support_tickets to authenticated;

-- Public clients must not read personal or financial records.
revoke all on public.profiles, public.contracts, public.deposits,
  public.withdrawals, public.ledger_entries, public.audit_logs,
  public.support_tickets from anon;
revoke insert, update, delete on public.ledger_entries, public.audit_logs from anon, authenticated;

-- Package edits are restricted to admins and a safe set of columns.
drop policy if exists packages_admin_update on public.packages;
create policy packages_admin_update on public.packages
  for update to authenticated
  using (public.is_admin())
  with check (public.is_admin());
revoke update on public.packages from anon, authenticated;
grant update (name, tier_order, featured, price_usdt, hashrate_mh,
  duration_days, daily_rate_percent, is_active)
  on public.packages to authenticated;
