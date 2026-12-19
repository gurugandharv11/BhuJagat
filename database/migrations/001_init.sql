-- =============================================================================
-- BhuJagat (भूजगत) - Production PostgreSQL + PostGIS Schema (Migration 001)
-- Target: Uttar Pradesh & Bihar Real Estate and Land Records Marketplace
-- Requires: PostgreSQL 15+ and PostGIS 3.3+
-- =============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";
CREATE EXTENSION IF NOT EXISTS "postgis";

-- ---------- ENUMS ----------
CREATE TYPE user_role AS ENUM ('USER', 'SELLER', 'AGENT', 'VERIFIER', 'ADMIN');
CREATE TYPE kyc_status AS ENUM ('NOT_STARTED', 'SUBMITTED', 'VERIFIED_BY_PROVIDER', 'REJECTED');
CREATE TYPE land_type AS ENUM ('AGRICULTURAL', 'RESIDENTIAL', 'COMMERCIAL', 'PLOT', 'ORCHARD', 'INDUSTRIAL');
CREATE TYPE seller_type AS ENUM ('OWNER', 'AGENT');
CREATE TYPE listing_status AS ENUM ('DRAFT', 'PENDING_REVIEW', 'ACTIVE', 'CHANGES_REQUESTED', 'REJECTED', 'SOLD', 'ARCHIVED');
CREATE TYPE verification_level AS ENUM (
  'SELF_DECLARED',
  'DOCUMENTS_UPLOADED',
  'REVIEW_IN_PROGRESS',
  'LEGAL_REVIEW_COMPLETED'
);
CREATE TYPE auction_status AS ENUM ('UPCOMING', 'LIVE', 'CLOSED', 'CANCELLED');
CREATE TYPE report_status AS ENUM ('OPEN', 'INVESTIGATING', 'RESOLVED', 'DISMISSED');

-- ---------- GEOGRAPHIC HIERARCHY (UP & BIHAR) ----------
CREATE TABLE states (
  id VARCHAR(16) PRIMARY KEY,
  code VARCHAR(8) NOT NULL UNIQUE,
  name_en VARCHAR(100) NOT NULL,
  name_hi VARCHAR(100) NOT NULL,
  aliases TEXT[] DEFAULT '{}',
  admin_unit_label_en VARCHAR(32) NOT NULL, -- 'Tehsil' for UP, 'Anchal' for Bihar
  admin_unit_label_hi VARCHAR(32) NOT NULL, -- 'तहसील' for UP, 'अंचल' for Bihar
  official_portal_url TEXT NOT NULL,
  map_portal_url TEXT NOT NULL,
  center GEOGRAPHY(POINT, 4326)
);

CREATE TABLE districts (
  id VARCHAR(64) PRIMARY KEY,
  state_id VARCHAR(16) NOT NULL REFERENCES states(id) ON DELETE CASCADE,
  name_en VARCHAR(100) NOT NULL,
  name_hi VARCHAR(100) NOT NULL,
  aliases TEXT[] DEFAULT '{}',
  slug VARCHAR(100) NOT NULL UNIQUE,
  lgd_code VARCHAR(16), -- Local Government Directory code (when synced)
  center GEOGRAPHY(POINT, 4326),
  is_featured BOOLEAN DEFAULT FALSE
);

CREATE TABLE tehsils_anchals (
  id VARCHAR(80) PRIMARY KEY,
  district_id VARCHAR(64) NOT NULL REFERENCES districts(id) ON DELETE CASCADE,
  name_en VARCHAR(120) NOT NULL,
  name_hi VARCHAR(120) NOT NULL,
  aliases TEXT[] DEFAULT '{}',
  kind VARCHAR(16) NOT NULL CHECK (kind IN ('TEHSIL', 'ANCHAL'))
);

CREATE TABLE blocks (
  id VARCHAR(96) PRIMARY KEY,
  tehsil_id VARCHAR(80) NOT NULL REFERENCES tehsils_anchals(id) ON DELETE CASCADE,
  name_en VARCHAR(120) NOT NULL,
  name_hi VARCHAR(120) NOT NULL,
  aliases TEXT[] DEFAULT '{}'
);

CREATE TABLE villages (
  id VARCHAR(120) PRIMARY KEY,
  district_id VARCHAR(64) NOT NULL REFERENCES districts(id) ON DELETE CASCADE,
  tehsil_id VARCHAR(80) NOT NULL REFERENCES tehsils_anchals(id) ON DELETE CASCADE,
  block_id VARCHAR(96) REFERENCES blocks(id) ON DELETE SET NULL,
  name_en VARCHAR(150) NOT NULL,
  name_hi VARCHAR(150) NOT NULL,
  aliases TEXT[] DEFAULT '{}',
  slug VARCHAR(150) NOT NULL,
  thana_no VARCHAR(32),
  mauza_code VARCHAR(32),
  pincode VARCHAR(6),
  center GEOGRAPHY(POINT, 4326)
);

CREATE INDEX idx_districts_state ON districts(state_id);
CREATE INDEX idx_villages_district ON villages(district_id);
CREATE INDEX idx_villages_tehsil ON villages(tehsil_id);
CREATE INDEX idx_villages_center ON villages USING GIST(center);

-- ---------- CONFIGURABLE REGIONAL UNIT CONVERSIONS ----------
-- Never assume one universal bigha/kattha conversion!
CREATE TABLE unit_conversions (
  id VARCHAR(64) PRIMARY KEY,
  state_id VARCHAR(16) NOT NULL REFERENCES states(id) ON DELETE CASCADE,
  district_id VARCHAR(64) REFERENCES districts(id) ON DELETE CASCADE, -- NULL = state-level default preset
  region_label_en VARCHAR(120) NOT NULL,
  region_label_hi VARCHAR(120) NOT NULL,
  unit_code VARCHAR(24) NOT NULL, -- 'bigha', 'kattha', 'dhur', 'biswa', 'dismil', 'acre', 'hectare', 'sqft', 'sqm'
  sqft_per_unit NUMERIC(14, 4) NOT NULL CHECK (sqft_per_unit > 0),
  note_en TEXT NOT NULL,
  note_hi TEXT NOT NULL,
  is_illustrative_default BOOLEAN DEFAULT TRUE,
  updated_by VARCHAR(64),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(state_id, district_id, unit_code)
);

-- ---------- USERS, OTP & CONSENT ----------
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  phone VARCHAR(15) NOT NULL UNIQUE,
  name VARCHAR(120) NOT NULL,
  email VARCHAR(160),
  role user_role NOT NULL DEFAULT 'USER',
  preferred_lang VARCHAR(8) NOT NULL DEFAULT 'hi',
  is_phone_verified BOOLEAN DEFAULT FALSE,
  kyc_status kyc_status NOT NULL DEFAULT 'NOT_STARTED',
  kyc_provider_ref VARCHAR(128), -- Reference only; never store raw Aadhaar numbers
  consent_data_sharing BOOLEAN DEFAULT FALSE,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE otp_challenges (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  phone VARCHAR(15) NOT NULL,
  otp_hash VARCHAR(128) NOT NULL,
  expires_at TIMESTAMPTZ NOT NULL,
  consumed_at TIMESTAMPTZ,
  attempts INT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ---------- PROPERTIES / LISTINGS ----------
CREATE TABLE properties (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code VARCHAR(24) NOT NULL UNIQUE,
  seller_id UUID NOT NULL REFERENCES users(id),
  seller_type seller_type NOT NULL DEFAULT 'OWNER',
  title_en VARCHAR(200) NOT NULL,
  title_hi VARCHAR(200) NOT NULL,
  description_en TEXT DEFAULT '',
  description_hi TEXT DEFAULT '',
  land_type land_type NOT NULL,
  state_id VARCHAR(16) NOT NULL REFERENCES states(id),
  district_id VARCHAR(64) NOT NULL REFERENCES districts(id),
  tehsil_id VARCHAR(80) NOT NULL REFERENCES tehsils_anchals(id),
  block_id VARCHAR(96) REFERENCES blocks(id),
  village_id VARCHAR(120) NOT NULL REFERENCES villages(id),
  landmark VARCHAR(200),
  location GEOGRAPHY(POINT, 4326),
  parcel_boundary GEOGRAPHY(POLYGON, 4326), -- NULL unless authorized cadastral data exists
  boundary_source VARCHAR(64) DEFAULT 'NONE',
  area_value NUMERIC(14, 4) NOT NULL CHECK (area_value > 0),
  area_unit VARCHAR(24) NOT NULL,
  area_sqft_approx NUMERIC(16, 2) NOT NULL,
  conversion_preset_id VARCHAR(64) REFERENCES unit_conversions(id),
  price_inr NUMERIC(16, 2) NOT NULL CHECK (price_inr > 0),
  is_negotiable BOOLEAN DEFAULT TRUE,
  road_width_ft NUMERIC(8, 2),
  facing VARCHAR(24),
  has_boundary_wall BOOLEAN DEFAULT FALSE,
  has_water BOOLEAN DEFAULT FALSE,
  has_electricity BOOLEAN DEFAULT FALSE,
  khasra_number_private VARCHAR(80), -- Consent-gated / private unless seller chooses to share
  khata_number_private VARCHAR(80),
  ownership_declared BOOLEAN NOT NULL DEFAULT FALSE,
  status listing_status NOT NULL DEFAULT 'PENDING_REVIEW',
  verification_level verification_level NOT NULL DEFAULT 'SELF_DECLARED',
  moderation_note TEXT,
  is_sample_data BOOLEAN DEFAULT FALSE,
  is_featured BOOLEAN DEFAULT FALSE,
  photos_json JSONB DEFAULT '[]'::jsonb,
  video_url TEXT,
  nearby_facilities_json JSONB DEFAULT '[]'::jsonb,
  views_count INT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_properties_state_district ON properties(state_id, district_id, status);
CREATE INDEX idx_properties_location ON properties USING GIST(location);
CREATE INDEX idx_properties_price ON properties(price_inr);
CREATE INDEX idx_properties_area ON properties(area_sqft_approx);

-- ---------- PRIVATE OWNERSHIP DOCUMENTS ----------
CREATE TABLE property_documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  property_id UUID NOT NULL REFERENCES properties(id) ON DELETE CASCADE,
  uploaded_by UUID NOT NULL REFERENCES users(id),
  doc_type VARCHAR(48) NOT NULL, -- 'KHATAUNI_COPY', 'JAMABANDI_COPY', 'SALE_DEED', 'SITE_PHOTO', 'OTHER'
  storage_key TEXT NOT NULL, -- S3 object key (never public URL)
  original_filename VARCHAR(200) NOT NULL,
  mime_type VARCHAR(100) NOT NULL,
  review_status VARCHAR(32) DEFAULT 'PENDING_ADMIN_REVIEW',
  reviewer_id UUID REFERENCES users(id),
  review_note TEXT,
  consent_share_with_buyers BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ---------- ENQUIRIES, SITE VISITS, FAVOURITES, SAVED SEARCHES ----------
CREATE TABLE enquiries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  property_id UUID NOT NULL REFERENCES properties(id) ON DELETE CASCADE,
  buyer_id UUID NOT NULL REFERENCES users(id),
  seller_id UUID NOT NULL REFERENCES users(id),
  message TEXT NOT NULL,
  buyer_phone VARCHAR(15),
  status VARCHAR(24) DEFAULT 'OPEN',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE site_visits (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  property_id UUID NOT NULL REFERENCES properties(id) ON DELETE CASCADE,
  buyer_id UUID NOT NULL REFERENCES users(id),
  seller_id UUID NOT NULL REFERENCES users(id),
  preferred_date DATE NOT NULL,
  preferred_slot VARCHAR(32) NOT NULL,
  note TEXT,
  status VARCHAR(24) DEFAULT 'REQUESTED',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE favourites (
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  property_id UUID NOT NULL REFERENCES properties(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  PRIMARY KEY (user_id, property_id)
);

CREATE TABLE saved_searches (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  label VARCHAR(120) NOT NULL,
  filters_json JSONB NOT NULL,
  alert_enabled BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ---------- CHAT MESSAGES ----------
CREATE TABLE chat_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  thread_key VARCHAR(128) NOT NULL,
  property_id UUID REFERENCES properties(id) ON DELETE SET NULL,
  sender_id UUID NOT NULL REFERENCES users(id),
  recipient_id UUID NOT NULL REFERENCES users(id),
  body TEXT NOT NULL,
  is_read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ---------- NOTIFICATIONS ----------
CREATE TABLE notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title_en VARCHAR(160) NOT NULL,
  title_hi VARCHAR(160) NOT NULL,
  body_en TEXT NOT NULL,
  body_hi TEXT NOT NULL,
  kind VARCHAR(32) NOT NULL,
  is_read BOOLEAN DEFAULT FALSE,
  link TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ---------- LAND RECORD SEARCH LOG ----------
CREATE TABLE land_record_searches (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  state_id VARCHAR(16) NOT NULL REFERENCES states(id),
  district_id VARCHAR(64) NOT NULL REFERENCES districts(id),
  tehsil_id VARCHAR(80) NOT NULL REFERENCES tehsils_anchals(id),
  village_id VARCHAR(120) NOT NULL REFERENCES villages(id),
  query_type VARCHAR(16) NOT NULL CHECK (query_type IN ('KHASRA', 'KHATA')),
  query_value VARCHAR(64) NOT NULL,
  portal_used VARCHAR(48) NOT NULL,
  integration_mode VARCHAR(32) NOT NULL DEFAULT 'GUIDED_REDIRECT',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ---------- REVERSE MARKETPLACE ----------
CREATE TABLE buyer_requirements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  buyer_id UUID NOT NULL REFERENCES users(id),
  title VARCHAR(180) NOT NULL,
  state_id VARCHAR(16) NOT NULL REFERENCES states(id),
  district_id VARCHAR(64) NOT NULL REFERENCES districts(id),
  preferred_area_note VARCHAR(200),
  land_type land_type NOT NULL,
  budget_min_inr NUMERIC(16, 2) DEFAULT 0,
  budget_max_inr NUMERIC(16, 2) NOT NULL,
  min_area_value NUMERIC(12, 4) NOT NULL,
  area_unit VARCHAR(24) NOT NULL,
  purpose VARCHAR(200),
  status VARCHAR(24) DEFAULT 'OPEN',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE requirement_responses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  requirement_id UUID NOT NULL REFERENCES buyer_requirements(id) ON DELETE CASCADE,
  seller_id UUID NOT NULL REFERENCES users(id),
  property_id UUID REFERENCES properties(id) ON DELETE SET NULL,
  message TEXT NOT NULL,
  offered_price_inr NUMERIC(16, 2),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ---------- AUCTIONS ----------
CREATE TABLE auctions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  property_id UUID REFERENCES properties(id) ON DELETE SET NULL,
  title_en VARCHAR(200) NOT NULL,
  title_hi VARCHAR(200) NOT NULL,
  state_id VARCHAR(16) NOT NULL REFERENCES states(id),
  district_id VARCHAR(64) NOT NULL REFERENCES districts(id),
  base_price_inr NUMERIC(16, 2) NOT NULL,
  current_bid_inr NUMERIC(16, 2) NOT NULL,
  min_increment_inr NUMERIC(14, 2) NOT NULL,
  emd_amount_inr NUMERIC(14, 2) NOT NULL,
  starts_at TIMESTAMPTZ NOT NULL,
  ends_at TIMESTAMPTZ NOT NULL,
  legal_workflow_note TEXT NOT NULL,
  status auction_status NOT NULL DEFAULT 'UPCOMING',
  is_sample_demo BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE auction_bids (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  auction_id UUID NOT NULL REFERENCES auctions(id) ON DELETE CASCADE,
  bidder_id UUID NOT NULL REFERENCES users(id),
  amount_inr NUMERIC(16, 2) NOT NULL,
  is_verified_bidder BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ---------- FRAUD REPORTS & AUDIT LOGS ----------
CREATE TABLE fraud_reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  property_id UUID REFERENCES properties(id) ON DELETE SET NULL,
  reporter_id UUID REFERENCES users(id) ON DELETE SET NULL,
  reporter_phone VARCHAR(15),
  reason VARCHAR(80) NOT NULL,
  details TEXT NOT NULL,
  status report_status NOT NULL DEFAULT 'OPEN',
  resolution_note TEXT,
  handled_by UUID REFERENCES users(id),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_id UUID REFERENCES users(id) ON DELETE SET NULL,
  actor_role VARCHAR(24),
  action VARCHAR(80) NOT NULL,
  target_type VARCHAR(48) NOT NULL,
  target_id VARCHAR(80) NOT NULL,
  metadata_json JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_audit_logs_created ON audit_logs(created_at DESC);
