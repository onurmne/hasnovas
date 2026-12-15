-- Serialize deposit approval so concurrent admin clicks cannot credit the same deposit twice.
create or replace function public.admin_approve_deposit(
  p_deposit_id uuid,
  p_activate_package boolean default false
)
returns void
language plpgsql
security definer
set search_path = pg_catalog, public
as $$
declare
  d public.deposits%rowtype;
  pkg public.packages%rowtype;
  v_daily_reward numeric(18,6);
begin
  if auth.uid() is null or not public.is_admin() then
    raise exception 'Unauthorized';
  end if;

  select * into d
    from public.deposits
   where id = p_deposit_id and status = 'pending'
   for update;

  if not found then
    raise exception 'Deposit not found or already processed';
  end if;

  update public.deposits
     set status = 'completed', processed_at = now()
   where id = p_deposit_id;

  update public.profiles
     set available_balance_usdt = available_balance_usdt + d.amount_usdt,
         updated_at = now()
   where id = d.user_id;

  insert into public.ledger_entries (user_id, entry_type, amount_usdt, reference, status)
  values (d.user_id, 'deposit', d.amount_usdt, d.tx_hash, 'completed');

  if p_activate_package and d.package_id is not null then
    select * into pkg
      from public.packages
     where id = d.package_id and price_usdt <= d.amount_usdt
     for share;

    if found then
      v_daily_reward := round((pkg.price_usdt * (pkg.daily_rate_percent / 100.0))::numeric, 6);

      update public.profiles
         set available_balance_usdt = available_balance_usdt - pkg.price_usdt,
             updated_at = now()
       where id = d.user_id;

      insert into public.contracts (
        user_id, package_id, package_name, principal_usdt, hashrate_mh,
        daily_rate_percent, daily_reward_usdt, duration_days, start_date, end_date, status
      ) values (
        d.user_id, pkg.id, pkg.name, pkg.price_usdt, pkg.hashrate_mh,
        pkg.daily_rate_percent, v_daily_reward, pkg.duration_days,
        (timezone('utc', now()))::date,
        ((timezone('utc', now()))::date + pkg.duration_days),
        'active'
      );

      insert into public.ledger_entries (user_id, entry_type, amount_usdt, reference, status)
      values (d.user_id, 'contract_allocation', pkg.price_usdt,
        pkg.name || ' (' || pkg.duration_days || 'd)', 'completed');
    end if;
  end if;

  insert into public.audit_logs (actor, action, target, severity)
  values ('admin', 'Approved deposit', d.tx_hash, 'info');
end;
$$;

revoke all on function public.admin_approve_deposit(uuid, boolean) from public, anon;
grant execute on function public.admin_approve_deposit(uuid, boolean) to authenticated;
