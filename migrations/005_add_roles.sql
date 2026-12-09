ALTER TABLE identity.users
  ADD COLUMN IF NOT EXISTS role text NOT NULL DEFAULT 'collaborator'
  CHECK (role IN ('delegator', 'collaborator')); 