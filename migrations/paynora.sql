-- Additive development schema only. Publish applies the managed production diff.
CREATE TABLE IF NOT EXISTS shineray_paynora_orders (
    id uuid PRIMARY KEY,
    user_id bigint NOT NULL REFERENCES shineray_users(id) ON DELETE CASCADE,
    request_id uuid NOT NULL,
    amount_fcfa bigint NOT NULL CHECK (amount_fcfa BETWEEN 2000 AND 10000000),
    country text NOT NULL CHECK (country IN ('TG','BF','CM','CI')),
    network text NOT NULL CHECK (network IN ('mtn_momo','moov_money','orange_money','togocel')),
    currency text NOT NULL CHECK (currency IN ('XOF','XAF')),
    payer_phone text NOT NULL,
    request_snapshot jsonb NOT NULL DEFAULT '{}',
    key_fingerprint text NOT NULL,
    environment text NOT NULL CHECK (environment IN ('live','test')),
    provider_id text UNIQUE CHECK (provider_id IS NULL OR provider_id ~ '^api-[a-f0-9]{40}$'),
    reference text UNIQUE,
    checkout_url text,
    next_action text NOT NULL DEFAULT 'other' CHECK (next_action IN ('phone','redirect','other')),
    instructions text NOT NULL DEFAULT '',
    status text NOT NULL DEFAULT 'new'
      CHECK (status IN ('new','pending','unknown','review','successful','failed')),
    error_code text,
    receipt jsonb NOT NULL DEFAULT '{}',
    created_at timestamptz NOT NULL DEFAULT now(),
    initiated_at timestamptz,
    checked_at timestamptz,
    lease_until timestamptz,
    credited_at timestamptz,
    UNIQUE (user_id,request_id),
    CHECK (
      (country='TG' AND currency='XOF' AND network IN ('moov_money','togocel')
        AND payer_phone ~ '^\+228[0-9]{8}$')
      OR (country='BF' AND currency='XOF' AND network IN ('moov_money','orange_money')
        AND payer_phone ~ '^\+226[0-9]{8}$')
      OR (country='CM' AND currency='XAF' AND network IN ('mtn_momo','orange_money')
        AND payer_phone ~ '^\+237[0-9]{9}$')
      OR (country='CI' AND currency='XOF' AND network='mtn_momo'
        AND payer_phone ~ '^\+225[0-9]{10}$')
    ),
    CHECK (credited_at IS NULL OR (status='successful' AND environment='live'))
);
ALTER TABLE shineray_paynora_orders ADD COLUMN IF NOT EXISTS next_action text NOT NULL DEFAULT 'other'
  CHECK (next_action IN ('phone','redirect','other'));
CREATE UNIQUE INDEX IF NOT EXISTS shineray_paynora_one_open
  ON shineray_paynora_orders(user_id)
  WHERE status IN ('new','pending','unknown','review');
CREATE INDEX IF NOT EXISTS shineray_paynora_history
  ON shineray_paynora_orders(user_id,created_at DESC);
CREATE INDEX IF NOT EXISTS shineray_paynora_reconcile
  ON shineray_paynora_orders(checked_at)
  WHERE provider_id IS NOT NULL AND credited_at IS NULL AND status NOT IN ('failed','review');
