CREATE SCHEMA IF NOT EXISTS profile;

CREATE TABLE IF NOT EXISTS profile.skill_categories (
  id     uuid    PRIMARY KEY DEFAULT gen_random_uuid(),
  name   text    NOT NULL UNIQUE,
  active boolean NOT NULL DEFAULT true
);

CREATE TABLE IF NOT EXISTS profile.skills (
  id          uuid    PRIMARY KEY DEFAULT gen_random_uuid(),
  category_id uuid    NOT NULL REFERENCES profile.skill_categories(id),
  name        text    NOT NULL,
  active      boolean NOT NULL DEFAULT true
);
-- Un nom de compétence est unique, sans tenir compte des majuscules
CREATE UNIQUE INDEX IF NOT EXISTS skills_name_key ON profile.skills (lower(name));

CREATE TABLE IF NOT EXISTS profile.job_profiles (
  id         uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id    uuid        NOT NULL REFERENCES identity.users(id) ON DELETE CASCADE,
  title      text        NOT NULL CHECK (char_length(title) BETWEEN 3 AND 80),
  position   integer     NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
-- Deux profils identiques (sans casse) ne peuvent pas coexister
CREATE UNIQUE INDEX IF NOT EXISTS job_profiles_user_title_key ON profile.job_profiles (user_id, lower(title));

CREATE TABLE IF NOT EXISTS profile.cvs (
  user_id    uuid        PRIMARY KEY REFERENCES identity.users(id) ON DELETE CASCADE,
  job_title  text        NOT NULL,
  biography  text        NOT NULL DEFAULT '' CHECK (char_length(biography) <= 2000),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS profile.cv_experiences (
  id          uuid     PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     uuid     NOT NULL REFERENCES profile.cvs(user_id) ON DELETE CASCADE,
  name        text     NOT NULL,
  start_month smallint NOT NULL CHECK (start_month BETWEEN 1 AND 12),
  start_year  integer  NOT NULL,
  end_month   smallint CHECK (end_month BETWEEN 1 AND 12),
  end_year    integer,
  activity    text     NOT NULL DEFAULT ''
);

CREATE TABLE IF NOT EXISTS profile.cv_skills (
  user_id  uuid NOT NULL REFERENCES profile.cvs(user_id) ON DELETE CASCADE,
  skill_id uuid NOT NULL REFERENCES profile.skills(id),
  context  text NOT NULL DEFAULT '',
  PRIMARY KEY (user_id, skill_id)
);

-- Référentiel de départ (l'administrateur le complétera plus tard, US-51)
INSERT INTO profile.skill_categories (name) VALUES
  ('Développement'), ('Design'), ('Marketing'), ('Data')
ON CONFLICT (name) DO NOTHING;

INSERT INTO profile.skills (category_id, name)
SELECT c.id, s.name
FROM profile.skill_categories c
JOIN (VALUES
  ('Développement', 'TypeScript'),
  ('Développement', 'NestJS'),
  ('Développement', 'PostgreSQL'),
  ('Design', 'Figma'),
  ('Design', 'Logo'),
  ('Marketing', 'Réseaux sociaux'),
  ('Data', 'Excel')
) AS s(cat, name) ON c.name = s.cat
ON CONFLICT DO NOTHING;