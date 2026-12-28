-- Development schema source; Publish handles production schema changes.
ALTER TABLE shineray_saspay_orders
  DROP CONSTRAINT IF EXISTS shineray_saspay_orders_amount_fcfa_check,
  ADD CONSTRAINT shineray_saspay_orders_amount_fcfa_check
    CHECK (amount_fcfa BETWEEN 500 AND 500000000),
  ADD COLUMN IF NOT EXISTS webhook_received_at timestamptz,
  ADD COLUMN IF NOT EXISTS webhook_event text;
