-- HASHNOVA financial transaction hardening
-- Apply only after reviewing the schema and testing on a staging project.
-- This migration uses the columns present in the supplied schema export.

create or replace function public.purchase_contract_from_balance(p_package_id text)
returns uuid
language plpgsql
security definer
set search_path = pg_catalog, public
as $$
declare
  v_user_id uuid := auth.uid();
  v_balance numeric(20,6);
  v_pkg public.packages%rowtype;
  v_contract_id uuid;
  v_now timestamptz := now();
  v_start date := current_date;
  v_end date;
  v_daily_reward numeric(20,8);
begin
  if v_user_id is null then
    raise exception 'Authentication required';
  end if;

  select available_balance_usdt
    into v_balance
    from public.profiles
   where id = v_user_id
   for update;

  if not found then raise exception 'Profile not found'; end if;

  select * into v_pkg
    from public.packages
   where id = p_package_id and is_active = true
   for share;

  if not found then raise exception 'Package unavailable'; end if;
  if v_pkg.price_usdt is null or v_pkg.price_usdt <= 0 then
    raise exception 'Invalid package price';
  end if;
  if v_balance < v_pkg.price_usdt then
    raise exception 'Insufficient balance';
  end if;

  v_end := v_start + v_pkg.duration_days;
  v_daily_reward := round(v_pkg.price_usdt * v_pkg.daily_rate_percent / 100, 8);

  update public.profiles
     set available_balance_usdt = available_balance_usdt - v_pkg.price_usdt,
         updated_at = v_now
   where id = v_user_id;

  insert into public.contracts (
    user_id, package_id, package_name, principal_usdt, hashrate_mh,
    daily_rate_percent, daily_reward_usdt, duration_days,
    start_date, end_date, status
  ) values (
    v_user_id, v_pkg.id, v_pkg.name, v_pkg.price_usdt, v_pkg.hashrate_mh,
    v_pkg.daily_rate_percent, v_daily_reward, v_pkg.duration_days,
    v_start, v_end, 'active'
  ) returning id into v_contract_id;

  insert into public.ledger_entries (
    user_id, contract_id, entry_type, amount_usdt, reference, status
  ) values (
    v_user_id, v_contract_id, 'contract_allocation', v_pkg.price_usdt,
    v_pkg.name || ' (' || v_pkg.duration_days || 'd)', 'completed'
  );

  return v_contract_id;
end;
$$;

create or replace function public.submit_withdrawal_request(
  p_amount_usdt numeric,
  p_wallet_address text
)
returns uuid
language plpgsql
security definer
set search_path = pg_catalog, public
as $$
declare
  v_user_id uuid := auth.uid();
  v_balance numeric(20,6);
  v_fee constant numeric(20,6) := 1.00;
  v_minimum constant numeric(20,6) := 25.00;
  v_withdrawal_id uuid;
  v_amount numeric(20,2) := round(p_amount_usdt, 2);
  v_wallet text := btrim(p_wallet_address);
begin
  if v_user_id is null then raise exception 'Authentication required'; end if;
  if v_amount is null or v_amount < v_minimum then
    raise exception 'Minimum withdrawal is 25 USDT';
  end if;
  if v_wallet is null or length(v_wallet) < 20 or length(v_wallet) > 128 then
    raise exception 'Invalid wallet address';
  end if;

  select available_balance_usdt into v_balance
    from public.profiles
   where id = v_user_id
   for update;

  if not found then raise exception 'Profile not found'; end if;
  if v_balance < v_amount then raise exception 'Insufficient balance'; end if;

  update public.profiles
     set available_balance_usdt = available_balance_usdt - v_amount,
         updated_at = now()
   where id = v_user_id;

  insert into public.withdrawals (
    user_id, amount_usdt, network_fee_usdt, net_amount_usdt,
    wallet_address, network, status
  ) values (
    v_user_id, v_amount, v_fee, v_amount - v_fee,
    v_wallet, 'TRC20', 'pending'
  ) returning id into v_withdrawal_id;

  insert into public.ledger_entries (
    user_id, entry_type, amount_usdt, reference, status
  ) values (
    v_user_id, 'withdrawal', v_amount,
    'Withdrawal request ' || v_withdrawal_id::text, 'pending'
  );

  return v_withdrawal_id;
end;
$$;

create or replace function public.admin_reject_withdrawal(
  p_withdrawal_id uuid,
  p_admin_note text default null
)
returns void
language plpgsql
security definer
set search_path = pg_catalog, public
as $$
declare
  v_admin_id uuid := auth.uid();
  v_withdrawal public.withdrawals%rowtype;
begin
  if v_admin_id is null or not exists (
    select 1 from public.profiles where id = v_admin_id and role = 'admin'
  ) then
    raise exception 'Admin permission required';
  end if;

  select * into v_withdrawal
    from public.withdrawals
   where id = p_withdrawal_id
   for update;

  if not found then raise exception 'Withdrawal not found'; end if;
  if v_withdrawal.status <> 'pending' then
    raise exception 'Withdrawal is not pending';
  end if;

  update public.profiles
     set available_balance_usdt = available_balance_usdt + v_withdrawal.amount_usdt,
         updated_at = now()
   where id = v_withdrawal.user_id;

  update public.withdrawals
     set status = 'rejected',
         admin_note = p_admin_note,
         processed_at = now()
   where id = p_withdrawal_id;

  update public.ledger_entries
     set status = 'rejected'
   where user_id = v_withdrawal.user_id
     and entry_type = 'withdrawal'
     and reference = 'Withdrawal request ' || p_withdrawal_id::text
     and status = 'pending';

  insert into public.ledger_entries (
    user_id, entry_type, amount_usdt, reference, status
  ) values (
    v_withdrawal.user_id, 'adjustment', v_withdrawal.amount_usdt,
    'Refund for rejected withdrawal ' || p_withdrawal_id::text, 'completed'
  );
end;
$$;

revoke all on function public.purchase_contract_from_balance(text) from public, anon;
revoke all on function public.submit_withdrawal_request(numeric, text) from public, anon;
revoke all on function public.admin_reject_withdrawal(uuid, text) from public, anon;

grant execute on function public.purchase_contract_from_balance(text) to authenticated;
grant execute on function public.submit_withdrawal_request(numeric, text) to authenticated;
grant execute on function public.admin_reject_withdrawal(uuid, text) to authenticated;
