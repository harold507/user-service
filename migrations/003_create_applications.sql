CREATE TABLE IF NOT EXISTS offer.applications (
  id           uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  offer_id     uuid        NOT NULL REFERENCES offer.offers(id) ON DELETE CASCADE,
  applicant_id uuid        NOT NULL REFERENCES identity.users(id) ON DELETE CASCADE,
  message      text,
  status       text        NOT NULL DEFAULT 'pending'
               CHECK (status IN ('pending', 'accepted', 'rejected')),
  created_at   timestamptz NOT NULL DEFAULT now(),
  UNIQUE (offer_id, applicant_id)
);