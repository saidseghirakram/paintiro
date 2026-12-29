-- =============================================================================
-- PAINTIRO — Neon PostgreSQL schema
-- Run once against your Neon project to create the tables.
-- =============================================================================

-- ---------------------------------------------------------------------------
-- Categories (solutions)
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS categories (
  slug            TEXT PRIMARY KEY,
  icon            TEXT NOT NULL,
  sort_order      INT  NOT NULL DEFAULT 0,
  image_url       TEXT,
  featured_product_id TEXT,

  title_en        TEXT NOT NULL,
  title_fr        TEXT NOT NULL,
  text_en         TEXT,
  text_fr         TEXT,
  details_en      TEXT,
  details_fr      TEXT
);

-- ---------------------------------------------------------------------------
-- Products
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS products (
  id              TEXT PRIMARY KEY,
  name            TEXT NOT NULL,
  image_url       TEXT NOT NULL,
  image_width     INT  NOT NULL DEFAULT 1000,
  image_height    INT  NOT NULL DEFAULT 1000,
  accent          TEXT NOT NULL DEFAULT '#F5F5F5',

  -- paint kind (drives application steps & tools)
  kind            TEXT NOT NULL,   -- interior | ceiling | fixer | primer | facade

  -- visual finish
  finish          TEXT NOT NULL,   -- matte | satin | velvet | transparent

  badge           TEXT,            -- bestSeller | new | recommended | NULL
  sizes           TEXT[] NOT NULL  DEFAULT '{}',

  -- 3-D model (NULL = use product photo)
  model_url       TEXT,
  model_photo_url TEXT,

  -- key figures (non-localised)
  coverage_m2     INT,
  touch_dry_min   INT,
  recoat_hours    INT,
  coats           INT,

  -- technical specs (non-localised)
  density         TEXT,
  dry_extract     TEXT,
  voc             TEXT,
  coverage_range  TEXT,            -- "10 – 12 m²/kg" or "10 – 15 m²/L"
  temperature     TEXT,

  sort_order      INT  NOT NULL DEFAULT 0,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ---------------------------------------------------------------------------
-- Product ↔ Category (many-to-many)
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS product_categories (
  product_id      TEXT NOT NULL REFERENCES products(id)   ON DELETE CASCADE,
  category_slug   TEXT NOT NULL REFERENCES categories(slug) ON DELETE CASCADE,
  PRIMARY KEY (product_id, category_slug)
);

-- ---------------------------------------------------------------------------
-- Product translations (localised text)
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS product_translations (
  product_id  TEXT NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  locale      TEXT NOT NULL,   -- en | fr

  tag         TEXT,
  tagline     TEXT,
  description TEXT,
  about       JSONB,           -- string[] — paragraphs

  -- localised spec fields
  binder      TEXT,
  dilution    TEXT,
  full_cure   TEXT,
  resistance  TEXT,
  shelf_life  TEXT,

  PRIMARY KEY (product_id, locale)
);

-- ---------------------------------------------------------------------------
-- Product highlights (icons + labels)
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS product_highlights (
  id          SERIAL PRIMARY KEY,
  product_id  TEXT NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  icon        TEXT NOT NULL,
  label_en    TEXT,
  label_fr    TEXT,
  sort_order  INT  NOT NULL DEFAULT 0
);

-- ---------------------------------------------------------------------------
-- Product gallery
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS product_gallery (
  id          SERIAL PRIMARY KEY,
  product_id  TEXT NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  image_url   TEXT NOT NULL,
  sort_order  INT  NOT NULL DEFAULT 0
);

-- ---------------------------------------------------------------------------
-- Colors
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS colors (
  code        TEXT PRIMARY KEY,
  hex         TEXT NOT NULL,
  family      TEXT NOT NULL,  -- whites | beiges | greys | blues | greens | reds
  name_en     TEXT NOT NULL,
  name_fr     TEXT NOT NULL,
  popular     BOOLEAN NOT NULL DEFAULT FALSE,
  sort_order  INT NOT NULL DEFAULT 0
);

-- ---------------------------------------------------------------------------
-- Product ↔ Color (many-to-many)
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS product_colors (
  product_id  TEXT NOT NULL REFERENCES products(id)  ON DELETE CASCADE,
  color_code  TEXT NOT NULL REFERENCES colors(code)  ON DELETE CASCADE,
  PRIMARY KEY (product_id, color_code)
);

-- ---------------------------------------------------------------------------
-- Articles (blog / journal)
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS articles (
  id           SERIAL PRIMARY KEY,
  slug         TEXT UNIQUE NOT NULL,

  cover_url    TEXT,
  published_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  tag_en       TEXT,
  tag_fr       TEXT,
  title_en     TEXT NOT NULL,
  title_fr     TEXT NOT NULL,
  body_en      TEXT,
  body_fr      TEXT,

  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ---------------------------------------------------------------------------
-- Distributors (points of sale)
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS distributors (
  id          TEXT PRIMARY KEY,
  wilaya      INT  NOT NULL,
  name        TEXT NOT NULL,
  city        TEXT NOT NULL,
  address     TEXT NOT NULL,
  phone       TEXT,
  type        TEXT NOT NULL,  -- distributor | store | showroom
  lat         FLOAT,
  lng         FLOAT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ---------------------------------------------------------------------------
-- Admins (dashboard auth)
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS admins (
  id            TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  email         TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  name          TEXT NOT NULL,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ---------------------------------------------------------------------------
-- Indexes for common queries
-- ---------------------------------------------------------------------------
CREATE INDEX IF NOT EXISTS idx_product_categories_slug   ON product_categories(category_slug);
CREATE INDEX IF NOT EXISTS idx_product_categories_pid    ON product_categories(product_id);
CREATE INDEX IF NOT EXISTS idx_product_translations_pid  ON product_translations(product_id);
CREATE INDEX IF NOT EXISTS idx_product_highlights_pid    ON product_highlights(product_id);
CREATE INDEX IF NOT EXISTS idx_product_gallery_pid       ON product_gallery(product_id);
CREATE INDEX IF NOT EXISTS idx_product_colors_pid        ON product_colors(product_id);
CREATE INDEX IF NOT EXISTS idx_articles_published        ON articles(published_at DESC);
CREATE INDEX IF NOT EXISTS idx_distributors_wilaya       ON distributors(wilaya);
CREATE INDEX IF NOT EXISTS idx_colors_family             ON colors(family);

-- Uploaded images (stored as compressed WebP, served by /api/images/[id])
CREATE TABLE IF NOT EXISTS images (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  data        BYTEA NOT NULL,
  mime        TEXT NOT NULL,
  width       INT,
  height      INT,
  bytes       INT NOT NULL,
  name        TEXT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);
