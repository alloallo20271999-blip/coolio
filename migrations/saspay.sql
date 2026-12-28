-- Development schema source. Publish applies the managed database schema diff.
CREATE TABLE IF NOT EXISTS shineray_saspay_orders (
    id uuid PRIMARY KEY,
    user_id bigint NOT NULL REFERENCES shineray_users(id) ON DELETE CASCADE,
    request_id uuid NOT NULL,
    amount_fcfa bigint NOT NULL CHECK (amount_fcfa BETWEEN 2500 AND 500000000),
    country text NOT NULL CHECK (country IN ('BJ','CI')),
    network text NOT NULL CHECK (network IN ('mtn_bj','moov_bj','mtn_ci','moov_ci','orange_ci')),
    country_uuid uuid NOT NULL,
    network_uuid uuid NOT NULL,
    payer_phone text NOT NULL,
    first_name text NOT NULL CHECK (length(first_name) BETWEEN 1 AND 80),
    last_name text NOT NULL CHECK (length(last_name) BETWEEN 1 AND 80),
    email text NOT NULL CHECK (length(email) BETWEEN 3 AND 254),
    request_digest text NOT NULL,
    key_fingerprint text NOT NULL,
    environment text NOT NULL CHECK (environment IN ('live','sandbox')),
    provider_id uuid UNIQUE,
    checkout_url text,
    status text NOT NULL DEFAULT 'new'
      CHECK (status IN ('new','pending','unknown','review','successful','failed','test_successful')),
    error_code text,
    receipt jsonb NOT NULL DEFAULT '{}',
    created_at timestamptz NOT NULL DEFAULT now(),
    initiated_at timestamptz,
    checked_at timestamptz,
    lease_until timestamptz,
    credited_at timestamptz,
    UNIQUE (user_id,request_id),
    CHECK ((country='BJ' AND network IN ('mtn_bj','moov_bj') AND payer_phone ~ '^\+22901[0-9]{8}$')
        OR (country='CI' AND network IN ('mtn_ci','moov_ci','orange_ci') AND payer_phone ~ '^\+225[0-9]{10}$')),
    CHECK (credited_at IS NULL OR (status='successful' AND environment='live'))
);
CREATE UNIQUE INDEX IF NOT EXISTS shineray_saspay_one_open
 ON shineray_saspay_orders(user_id) WHERE status IN ('new','pending','unknown','review');
CREATE INDEX IF NOT EXISTS shineray_saspay_history ON shineray_saspay_orders(user_id,created_at DESC);
