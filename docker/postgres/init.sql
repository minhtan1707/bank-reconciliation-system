-- Local bootstrap for Bank Reconciliation System.
-- Tables start empty. Application rows are created when the code runs or tests execute.

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

CREATE TABLE IF NOT EXISTS transactions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  import_id uuid NOT NULL,
  source_row_number integer NOT NULL,
  occurred_at timestamptz NOT NULL,
  content text NOT NULL,
  amount numeric(18, 3) NOT NULL,
  type varchar(32) NOT NULL,
  CONSTRAINT transactions_import_row_unique UNIQUE (import_id, source_row_number)
);

CREATE INDEX IF NOT EXISTS transactions_import_id_idx ON transactions (import_id);

CREATE TABLE IF NOT EXISTS users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  username varchar(64) NOT NULL UNIQUE,
  password_hash text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS import_sessions (
  import_id uuid PRIMARY KEY,
  file_name varchar(255) NOT NULL,
  storage_key varchar(512) NOT NULL,
  status varchar(32) NOT NULL,
  processed_count integer NOT NULL DEFAULT 0,
  failed_count integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
