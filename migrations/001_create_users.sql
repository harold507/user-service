CREATE SCHEMA IF NOT EXISTS identity;

CREATE TABLE IF NOT EXISTS identity.users (
  id            uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  email         text        NOT NULL UNIQUE,
  password_hash text        NOT NULL,
  first_name    text        NOT NULL,
  last_name     text        NOT NULL,
  phone         text        NOT NULL,
  created_at    timestamptz NOT NULL DEFAULT now()
);