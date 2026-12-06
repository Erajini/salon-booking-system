CREATE EXTENSION IF NOT EXISTS btree_gist;

DROP TABLE IF EXISTS bookings CASCADE;
DROP TABLE IF EXISTS contact_messages CASCADE;
DROP TABLE IF EXISTS stylists CASCADE;
DROP TABLE IF EXISTS services CASCADE;
DROP TABLE IF EXISTS users CASCADE;
DROP TYPE IF EXISTS user_role;
DROP TYPE IF EXISTS service_category;
DROP TYPE IF EXISTS booking_status;

CREATE TYPE user_role        AS ENUM ('CUSTOMER', 'ADMIN');
CREATE TYPE service_category AS ENUM ('HAIR', 'MAKEUP', 'NAILS', 'SKINCARE', 'FACIAL');
CREATE TYPE booking_status   AS ENUM ('PENDING', 'CONFIRMED', 'COMPLETED', 'CANCELLED');


-- users- customers and salon admins

CREATE TABLE users (
  id             SERIAL PRIMARY KEY,
  name           VARCHAR(100) NOT NULL CHECK (char_length(trim(name)) >= 2),
  email          VARCHAR(150) NOT NULL UNIQUE CHECK (email = lower(email) AND email LIKE '%_@_%._%'),
  phone          VARCHAR(20),
  password_hash  TEXT         NOT NULL,
  role           user_role    NOT NULL DEFAULT 'CUSTOMER',
  created_at     TIMESTAMPTZ  NOT NULL DEFAULT now()
);


-- services: the salon's service menu

CREATE TABLE services (
  id            SERIAL PRIMARY KEY,
  name          VARCHAR(100)     NOT NULL,
  description   VARCHAR(500)     NOT NULL DEFAULT '',
  category      service_category NOT NULL,
  duration_min  INTEGER          NOT NULL CHECK (duration_min BETWEEN 15 AND 480),
  price         NUMERIC(10,2)    NOT NULL CHECK (price >= 0),
  is_active     BOOLEAN          NOT NULL DEFAULT TRUE,
  created_at    TIMESTAMPTZ      NOT NULL DEFAULT now(),
  updated_at    TIMESTAMPTZ      NOT NULL DEFAULT now(),
  CONSTRAINT services_name_category_unique UNIQUE (name, category)
);
CREATE INDEX services_category_idx ON services (category);


-- stylists: salon staff who perform services

CREATE TABLE stylists (
  id          SERIAL PRIMARY KEY,
  name        VARCHAR(100) NOT NULL,
  title       VARCHAR(100) NOT NULL,
  bio         VARCHAR(500) NOT NULL DEFAULT '',
  image_url   TEXT,
  is_active   BOOLEAN      NOT NULL DEFAULT TRUE,
  created_at  TIMESTAMPTZ  NOT NULL DEFAULT now(),
  updated_at  TIMESTAMPTZ  NOT NULL DEFAULT now()
);


-- bookings: one appointment = one customer + one service + one stylist

CREATE TABLE bookings (
  id          SERIAL PRIMARY KEY,
  user_id     INTEGER        NOT NULL REFERENCES users(id)    ON DELETE CASCADE,
  service_id  INTEGER        NOT NULL REFERENCES services(id) ON DELETE RESTRICT,
  stylist_id  INTEGER        NOT NULL REFERENCES stylists(id) ON DELETE RESTRICT,
  start_time  TIMESTAMPTZ    NOT NULL,
  end_time    TIMESTAMPTZ    NOT NULL,
  status      booking_status NOT NULL DEFAULT 'PENDING',
  price       NUMERIC(10,2)  NOT NULL CHECK (price >= 0),   -- price snapshot at booking time
  notes       VARCHAR(300),
  created_at  TIMESTAMPTZ    NOT NULL DEFAULT now(),
  updated_at  TIMESTAMPTZ    NOT NULL DEFAULT now(),
  CONSTRAINT bookings_time_order CHECK (end_time > start_time),
  -- A stylist can never have two active bookings whose times overlap.
  CONSTRAINT bookings_no_overlap EXCLUDE USING gist (
    stylist_id WITH =,
    tstzrange(start_time, end_time, '[)') WITH &&
  ) WHERE (status <> 'CANCELLED')
);
CREATE INDEX bookings_user_idx    ON bookings (user_id);
CREATE INDEX bookings_stylist_idx ON bookings (stylist_id, start_time);


-- contact_messages: messages sent from the Contact Us page

CREATE TABLE contact_messages (
  id          SERIAL PRIMARY KEY,
  name        VARCHAR(100)  NOT NULL,
  email       VARCHAR(150)  NOT NULL,
  phone       VARCHAR(20),
  subject     VARCHAR(150)  NOT NULL,
  message     VARCHAR(2000) NOT NULL,
  is_read     BOOLEAN       NOT NULL DEFAULT FALSE,
  created_at  TIMESTAMPTZ   NOT NULL DEFAULT now()
);

-- Keep updated_at fresh automatically
CREATE OR REPLACE FUNCTION set_updated_at() RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER services_updated_at BEFORE UPDATE ON services FOR EACH ROW EXECUTE FUNCTION set_updated_at();
CREATE TRIGGER stylists_updated_at BEFORE UPDATE ON stylists FOR EACH ROW EXECUTE FUNCTION set_updated_at();
CREATE TRIGGER bookings_updated_at BEFORE UPDATE ON bookings FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- The app connects with its own server-side connection string, so we switch on
-- Row Level Security with no policies: Supabase's public REST API cannot read these tables.
ALTER TABLE users            ENABLE ROW LEVEL SECURITY;
ALTER TABLE services         ENABLE ROW LEVEL SECURITY;
ALTER TABLE stylists         ENABLE ROW LEVEL SECURITY;
ALTER TABLE bookings         ENABLE ROW LEVEL SECURITY;
ALTER TABLE contact_messages ENABLE ROW LEVEL SECURITY;
