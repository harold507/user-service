ALTER TABLE offer.offers
  ADD COLUMN IF NOT EXISTS budget integer CHECK (budget IS NULL OR budget >= 0),
  ADD COLUMN IF NOT EXISTS deadline date;