-- ============================================================
-- Trip-Go: Supabase Database Schema
-- Run this SQL in your Supabase project's SQL Editor
-- ============================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================================
-- DESTINATIONS
-- ============================================================
CREATE TABLE IF NOT EXISTS destinations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(200) NOT NULL,
  category VARCHAR(100) NOT NULL, -- hill station, beach, heritage, adventure, cultural, religious
  description TEXT,
  location VARCHAR(300),
  best_time VARCHAR(200),
  images TEXT[] DEFAULT '{}',
  attractions TEXT[] DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_destinations_category ON destinations(category);
CREATE INDEX idx_destinations_name ON destinations(name);

-- ============================================================
-- HOTELS
-- ============================================================
CREATE TABLE IF NOT EXISTS hotels (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  destination_id UUID REFERENCES destinations(id) ON DELETE CASCADE,
  name VARCHAR(200) NOT NULL,
  address TEXT,
  price_per_night DECIMAL(10,2) NOT NULL,
  rating DECIMAL(2,1) DEFAULT 0,
  amenities TEXT[] DEFAULT '{}',
  images TEXT[] DEFAULT '{}',
  room_types JSONB DEFAULT '[]', -- [{name, price, capacity}]
  star_rating INTEGER DEFAULT 3 CHECK (star_rating BETWEEN 1 AND 5),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_hotels_destination ON hotels(destination_id);
CREATE INDEX idx_hotels_price ON hotels(price_per_night);
CREATE INDEX idx_hotels_rating ON hotels(rating);

-- ============================================================
-- HOTEL REVIEWS
-- ============================================================
CREATE TABLE IF NOT EXISTS hotel_reviews (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  hotel_id UUID REFERENCES hotels(id) ON DELETE CASCADE,
  user_id VARCHAR(200) NOT NULL, -- Clerk user ID
  user_name VARCHAR(200),
  rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
  comment TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_reviews_hotel ON hotel_reviews(hotel_id);

-- ============================================================
-- PACKAGES
-- ============================================================
CREATE TABLE IF NOT EXISTS packages (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(200) NOT NULL,
  type VARCHAR(50) NOT NULL CHECK (type IN ('Holiday', 'Honeymoon', 'Family', 'Adventure', 'Group')),
  destination_id UUID REFERENCES destinations(id) ON DELETE SET NULL,
  price DECIMAL(10,2) NOT NULL,
  duration_days INTEGER NOT NULL,
  itinerary JSONB DEFAULT '[]', -- [{day, title, activities[]}]
  images TEXT[] DEFAULT '{}',
  includes TEXT[] DEFAULT '{}',
  excludes TEXT[] DEFAULT '{}',
  max_persons INTEGER DEFAULT 10,
  is_featured BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_packages_type ON packages(type);
CREATE INDEX idx_packages_destination ON packages(destination_id);
CREATE INDEX idx_packages_price ON packages(price);

-- ============================================================
-- TRANSPORT
-- ============================================================
CREATE TABLE IF NOT EXISTS transport (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  type VARCHAR(50) NOT NULL CHECK (type IN ('Bus', 'Flight', 'Train', 'Taxi')),
  source VARCHAR(200) NOT NULL,
  destination VARCHAR(200) NOT NULL,
  departure_time TIMESTAMPTZ NOT NULL,
  arrival_time TIMESTAMPTZ NOT NULL,
  price DECIMAL(10,2) NOT NULL,
  seats_available INTEGER DEFAULT 0,
  operator VARCHAR(200),
  class_options TEXT[] DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_transport_type ON transport(type);
CREATE INDEX idx_transport_source ON transport(source);
CREATE INDEX idx_transport_destination ON transport(destination);

-- ============================================================
-- USER PROFILES (synced from Clerk via webhook)
-- ============================================================
CREATE TABLE IF NOT EXISTS user_profiles (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  clerk_user_id VARCHAR(200) UNIQUE NOT NULL,
  email VARCHAR(300),
  name VARCHAR(200),
  phone VARCHAR(50),
  avatar_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_user_profiles_clerk ON user_profiles(clerk_user_id);
CREATE INDEX idx_user_profiles_email ON user_profiles(email);

-- ============================================================
-- BOOKINGS
-- ============================================================
CREATE TABLE IF NOT EXISTS bookings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id VARCHAR(200) NOT NULL, -- Clerk user ID
  user_email VARCHAR(300),
  booking_type VARCHAR(50) NOT NULL CHECK (booking_type IN ('Hotel', 'Transport', 'Package')),
  reference_id UUID NOT NULL, -- FK to hotel/transport/package
  status VARCHAR(50) DEFAULT 'Pending' CHECK (status IN ('Pending', 'Confirmed', 'Cancelled', 'Completed')),
  travel_date DATE,
  guests INTEGER DEFAULT 1,
  special_requests TEXT,
  total_amount DECIMAL(10,2) NOT NULL,
  cancelled_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_bookings_user ON bookings(user_id);
CREATE INDEX idx_bookings_status ON bookings(status);
CREATE INDEX idx_bookings_type ON bookings(booking_type);
CREATE INDEX idx_bookings_created ON bookings(created_at);

-- ============================================================
-- PAYMENTS
-- ============================================================
CREATE TABLE IF NOT EXISTS payments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  booking_id UUID REFERENCES bookings(id) ON DELETE CASCADE,
  amount DECIMAL(10,2) NOT NULL,
  status VARCHAR(50) DEFAULT 'Pending' CHECK (status IN ('Pending', 'Paid', 'Failed', 'Refunded')),
  payment_method VARCHAR(100),
  transaction_id VARCHAR(200),
  gateway_order_id VARCHAR(200),
  paid_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_payments_booking ON payments(booking_id);
CREATE INDEX idx_payments_status ON payments(status);

-- ============================================================
-- INVOICES
-- ============================================================
CREATE TABLE IF NOT EXISTS invoices (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  payment_id UUID REFERENCES payments(id) ON DELETE CASCADE,
  invoice_number VARCHAR(100) UNIQUE NOT NULL,
  file_url TEXT,
  generated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- AUDIT LOGS
-- ============================================================
CREATE TABLE IF NOT EXISTS audit_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id VARCHAR(200),
  action VARCHAR(200) NOT NULL,
  entity_type VARCHAR(100),
  entity_id UUID,
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_audit_user ON audit_logs(user_id);
CREATE INDEX idx_audit_action ON audit_logs(action);
CREATE INDEX idx_audit_created ON audit_logs(created_at);

-- ============================================================
-- HELPER: Increment transport seats (used on booking cancel)
-- ============================================================
CREATE OR REPLACE FUNCTION increment_seats(transport_id UUID, count INTEGER)
RETURNS VOID AS $$
BEGIN
  UPDATE transport SET seats_available = seats_available + count WHERE id = transport_id;
END;
$$ LANGUAGE plpgsql;

-- ============================================================
-- VIEW: users_view (count for dashboard without Clerk API)
-- ============================================================
CREATE OR REPLACE VIEW users_view AS
SELECT * FROM user_profiles;

-- ============================================================
-- ROW LEVEL SECURITY (RLS) — Enable for production
-- ============================================================
ALTER TABLE destinations ENABLE ROW LEVEL SECURITY;
ALTER TABLE hotels ENABLE ROW LEVEL SECURITY;
ALTER TABLE hotel_reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE packages ENABLE ROW LEVEL SECURITY;
ALTER TABLE transport ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE invoices ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;

-- Public read for destinations, hotels, packages, transport
CREATE POLICY "Public read destinations" ON destinations FOR SELECT USING (true);
CREATE POLICY "Public read hotels" ON hotels FOR SELECT USING (true);
CREATE POLICY "Public read packages" ON packages FOR SELECT USING (true);
CREATE POLICY "Public read transport" ON transport FOR SELECT USING (true);
CREATE POLICY "Public read reviews" ON hotel_reviews FOR SELECT USING (true);

-- Service role bypass (backend uses service role key — bypasses RLS)
-- All writes are done via service role key in backend, so RLS is for direct DB access protection.
