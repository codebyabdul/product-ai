-- 002_update_product_schema.sql
-- Incremental migration for brands table and updated product columns

CREATE TABLE IF NOT EXISTS brands (
    id VARCHAR(64) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    slug VARCHAR(280) UNIQUE NOT NULL,
    category VARCHAR(100),
    description TEXT,
    logo_url TEXT,
    website_url TEXT,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE brands
    ALTER COLUMN name TYPE VARCHAR(255),
    ALTER COLUMN slug TYPE VARCHAR(280),
    ADD COLUMN IF NOT EXISTS category VARCHAR(100),
    ADD COLUMN IF NOT EXISTS logo_url TEXT,
    ADD COLUMN IF NOT EXISTS website_url TEXT,
    ADD COLUMN IF NOT EXISTS is_active BOOLEAN DEFAULT TRUE;

ALTER TABLE products
    ADD COLUMN IF NOT EXISTS short_description TEXT,
    ADD COLUMN IF NOT EXISTS original_price NUMERIC(10, 2),
    ADD COLUMN IF NOT EXISTS brand_id VARCHAR(64) REFERENCES brands(id) ON DELETE SET NULL,
    ADD COLUMN IF NOT EXISTS is_featured BOOLEAN DEFAULT FALSE,
    ADD COLUMN IF NOT EXISTS indexing_status VARCHAR(20) DEFAULT 'Pending',
    ADD COLUMN IF NOT EXISTS embedding_id VARCHAR(64);

-- Allow inserting embeddings prior to product creation and enforce 1 embedding row per product for upserts
ALTER TABLE product_embeddings
    DROP CONSTRAINT IF EXISTS product_embeddings_product_id_fkey;

CREATE UNIQUE INDEX IF NOT EXISTS product_embeddings_product_id_uidx
    ON product_embeddings (product_id);
