CREATE TABLE IF NOT EXISTS offer.attachments (
  id            uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  offer_id      uuid        NOT NULL REFERENCES offer.offers(id) ON DELETE CASCADE,
  original_name text        NOT NULL,
  stored_name   text        NOT NULL UNIQUE,
  mime          text        NOT NULL,
  size          integer     NOT NULL CHECK (size >= 0),
  created_at    timestamptz NOT NULL DEFAULT now()
);