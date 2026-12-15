CREATE UNIQUE INDEX IF NOT EXISTS deposits_tx_hash_unique
  ON public.deposits (lower(tx_hash));
CREATE UNIQUE INDEX IF NOT EXISTS withdrawals_tx_hash_unique
  ON public.withdrawals (lower(tx_hash))
  WHERE tx_hash IS NOT NULL;

CREATE OR REPLACE FUNCTION public.purchase_contract_from_balance(p_package_id text)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'pg_catalog', 'public'
AS $function$
DECLARE
  v_user_id uuid := auth.uid();
  v_balance numeric(20,6);
  v_user_status text;
  v_pkg public.packages%rowtype;
  v_contract_id uuid;
  v_now timestamptz := now();
  v_start date := current_date;
  v_end date;
  v_daily_reward numeric(20,8);
BEGIN
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Authentication required';
  END IF;

  SELECT available_balance_usdt, status
    INTO v_balance, v_user_status
    FROM public.profiles
   WHERE id = v_user_id
   FOR UPDATE;

  IF NOT FOUND THEN RAISE EXCEPTION 'Profile not found'; END IF;
  IF v_user_status <> 'active' THEN
    RAISE EXCEPTION 'Account is not active';
  END IF;

  SELECT * INTO v_pkg
    FROM public.packages
   WHERE id = p_package_id AND is_active = true
   FOR SHARE;

  IF NOT FOUND THEN RAISE EXCEPTION 'Package unavailable'; END IF;
  IF v_pkg.price_usdt IS NULL OR v_pkg.price_usdt <= 0 THEN
    RAISE EXCEPTION 'Invalid package price';
  END IF;
  IF v_balance < v_pkg.price_usdt THEN
    RAISE EXCEPTION 'Insufficient balance';
  END IF;

  v_end := v_start + v_pkg.duration_days;
  v_daily_reward := round(v_pkg.price_usdt * v_pkg.daily_rate_percent / 100, 8);

  UPDATE public.profiles
     SET available_balance_usdt = available_balance_usdt - v_pkg.price_usdt,
         updated_at = v_now
   WHERE id = v_user_id;

  INSERT INTO public.contracts (
    user_id, package_id, package_name, principal_usdt, hashrate_mh,
    daily_rate_percent, daily_reward_usdt, duration_days,
    start_date, end_date, status
  ) VALUES (
    v_user_id, v_pkg.id, v_pkg.name, v_pkg.price_usdt, v_pkg.hashrate_mh,
    v_pkg.daily_rate_percent, v_daily_reward, v_pkg.duration_days,
    v_start, v_end, 'active'
  ) RETURNING id INTO v_contract_id;

  INSERT INTO public.ledger_entries (
    user_id, contract_id, entry_type, amount_usdt, reference, status
  ) VALUES (
    v_user_id, v_contract_id, 'contract_allocation', v_pkg.price_usdt,
    v_pkg.name || ' (' || v_pkg.duration_days || 'd)', 'completed'
  );

  RETURN v_contract_id;
END;
$function$;

CREATE OR REPLACE FUNCTION public.submit_withdrawal_request(p_amount_usdt numeric, p_wallet_address text)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'pg_catalog', 'public'
AS $function$
DECLARE
  v_user_id uuid := auth.uid();
  v_balance numeric(20,6);
  v_user_status text;
  v_fee constant numeric(20,6) := 1.00;
  v_minimum constant numeric(20,6) := 25.00;
  v_withdrawal_id uuid;
  v_amount numeric(20,2) := round(p_amount_usdt, 2);
  v_wallet text := btrim(p_wallet_address);
BEGIN
  IF v_user_id IS NULL THEN RAISE EXCEPTION 'Authentication required'; END IF;
  IF v_amount IS NULL OR v_amount < v_minimum THEN
    RAISE EXCEPTION 'Minimum withdrawal is 25 USDT';
  END IF;
  IF v_wallet IS NULL OR length(v_wallet) < 20 OR length(v_wallet) > 128 THEN
    RAISE EXCEPTION 'Invalid wallet address';
  END IF;

  SELECT available_balance_usdt, status
    INTO v_balance, v_user_status
    FROM public.profiles
   WHERE id = v_user_id
   FOR UPDATE;

  IF NOT FOUND THEN RAISE EXCEPTION 'Profile not found'; END IF;
  IF v_user_status <> 'active' THEN
    RAISE EXCEPTION 'Account is not active';
  END IF;
  IF v_balance < v_amount THEN RAISE EXCEPTION 'Insufficient balance'; END IF;

  UPDATE public.profiles
     SET available_balance_usdt = available_balance_usdt - v_amount,
         updated_at = now()
   WHERE id = v_user_id;

  INSERT INTO public.withdrawals (
    user_id, amount_usdt, network_fee_usdt, net_amount_usdt,
    wallet_address, network, status
  ) VALUES (
    v_user_id, v_amount, v_fee, v_amount - v_fee,
    v_wallet, 'TRC20', 'pending'
  ) RETURNING id INTO v_withdrawal_id;

  INSERT INTO public.ledger_entries (
    user_id, entry_type, amount_usdt, reference, status
  ) VALUES (
    v_user_id, 'withdrawal', v_amount,
    'Withdrawal request ' || v_withdrawal_id::text, 'pending'
  );

  RETURN v_withdrawal_id;
END;
$function$;

REVOKE ALL ON FUNCTION public.purchase_contract_from_balance(text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.purchase_contract_from_balance(text) TO authenticated;
REVOKE ALL ON FUNCTION public.submit_withdrawal_request(numeric,text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.submit_withdrawal_request(numeric,text) TO authenticated;
