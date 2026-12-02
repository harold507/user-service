CREATE SCHEMA IF NOT EXISTS offer;

CREATE TABLE IF NOT EXISTS offer.offers (
  id          uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id    uuid        NOT NULL REFERENCES identity.users(id) ON DELETE CASCADE,
  title       text        NOT NULL,
  description text        NOT NULL,
  status      text        NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'closed')),
  created_at  timestamptz NOT NULL DEFAULT now(),
  updated_at  timestamptz NOT NULL DEFAULT now()
);