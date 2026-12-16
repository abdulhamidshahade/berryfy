ALTER TABLE payments
    ADD COLUMN IF NOT EXISTS refunded_amount NUMERIC(18,2) NOT NULL DEFAULT 0;

CREATE UNIQUE INDEX IF NOT EXISTS ux_payments_provider_transaction_id
    ON payments (provider_transaction_id)
    WHERE provider_transaction_id IS NOT NULL;

CREATE INDEX IF NOT EXISTS ix_payments_order_id_status
    ON payments (order_id, status);

CREATE TABLE stripe_webhook_events
(
    event_id TEXT PRIMARY KEY,
    event_type TEXT NOT NULL,
    provider_object_id TEXT,
    status TEXT NOT NULL DEFAULT 'processing',
    error_message TEXT,
    processed_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
