-- Idempotent replay of the narrow column-level write grants.
GRANT INSERT (user_id, package_id, amount_usdt, network, deposit_address, tx_hash, status)
  ON TABLE public.deposits TO authenticated;
GRANT INSERT (user_id, email, subject, message, status)
  ON TABLE public.support_tickets TO authenticated;

GRANT UPDATE (full_name, updated_at)
  ON TABLE public.profiles TO authenticated;
GRANT UPDATE (status, processed_at, admin_note)
  ON TABLE public.deposits TO authenticated;
GRANT UPDATE (status)
  ON TABLE public.contracts TO authenticated;
GRANT UPDATE (name, price_usdt, hashrate_mh, duration_days, daily_rate_percent)
  ON TABLE public.packages TO authenticated;
GRANT UPDATE (status)
  ON TABLE public.support_tickets TO authenticated;
