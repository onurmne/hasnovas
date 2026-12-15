-- Complete a withdrawal only after the operator supplies the real on-chain tx hash.
create or replace function public.admin_complete_withdrawal(
  p_withdrawal_id uuid,
  p_tx_hash text
)
returns void
language plpgsql
security definer
set search_path = pg_catalog, public
as $$
declare
  v_admin_id uuid := auth.uid();
  v_withdrawal public.withdrawals%rowtype;
  v_hash text := btrim(p_tx_hash);
begin
  if v_admin_id is null or not public.is_admin() then
    raise exception 'Admin permission required';
  end if;

  if v_hash is null or length(v_hash) < 20 or length(v_hash) > 160
     or v_hash !~ '^[A-Fa-f0-9]+$' then
    raise exception 'Invalid transaction hash';
  end if;

  perform pg_advisory_xact_lock(hashtext(v_hash));

  select * into v_withdrawal
    from public.withdrawals
   where id = p_withdrawal_id
   for update;

  if not found then raise exception 'Withdrawal not found'; end if;
  if v_withdrawal.status <> 'pending' then
    raise exception 'Withdrawal is not pending';
  end if;

  if exists (select 1 from public.withdrawals where tx_hash = v_hash) then
    raise exception 'Transaction hash already used';
  end if;

  update public.withdrawals
     set status = 'completed',
         tx_hash = v_hash,
         processed_at = now()
   where id = p_withdrawal_id;

  update public.ledger_entries
     set status = 'completed'
   where user_id = v_withdrawal.user_id
     and entry_type = 'withdrawal'
     and reference = 'Withdrawal request ' || p_withdrawal_id::text
     and status = 'pending';
end;
$$;

revoke all on function public.admin_complete_withdrawal(uuid, text) from public, anon;
grant execute on function public.admin_complete_withdrawal(uuid, text) to authenticated;
