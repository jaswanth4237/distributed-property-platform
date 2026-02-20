CREATE TABLE IF NOT EXISTS properties (
  id BIGINT PRIMARY KEY,
  price DECIMAL(12, 2) NOT NULL,
  bedrooms INTEGER,
  bathrooms INTEGER,
  region_origin VARCHAR(2) NOT NULL CHECK (region_origin IN ('us', 'eu')),
  version INTEGER NOT NULL DEFAULT 1,
  updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

-- Seed data for US region (IDs 1-500)
INSERT INTO properties (id, price, bedrooms, bathrooms, region_origin)
SELECT
  generate_series(1, 500),
  (random() * 1000000 + 50000)::DECIMAL(12, 2),
  floor(random() * 5 + 1)::INT,
  floor(random() * 3 + 1)::INT,
  'us';

-- Seed data for EU region (IDs 501-1000)
INSERT INTO properties (id, price, bedrooms, bathrooms, region_origin)
SELECT
  generate_series(501, 1000),
  (random() * 1000000 + 50000)::DECIMAL(12, 2),
  floor(random() * 5 + 1)::INT,
  floor(random() * 3 + 1)::INT,
  'eu';
