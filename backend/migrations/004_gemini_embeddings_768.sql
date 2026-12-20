-- 004_gemini_embeddings_768.sql
-- Migrate product_embeddings and match_products to 768 dimensions
-- for free Gemini embeddings (gemini-embedding-2, output_dimensionality=768)

DROP TABLE IF EXISTS product_embeddings CASCADE;

CREATE TABLE product_embeddings (
    id BIGSERIAL PRIMARY KEY,
    product_id VARCHAR(64) UNIQUE NOT NULL,
    embedding vector(768),
    metadata JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX product_embeddings_hnsw_idx
ON product_embeddings USING hnsw (embedding vector_cosine_ops);

CREATE OR REPLACE FUNCTION match_products (
  query_embedding vector(768),
  match_threshold float DEFAULT 0.0,
  match_count int DEFAULT 5
)
RETURNS TABLE (
  product_id VARCHAR(64),
  similarity float,
  metadata jsonb
)
LANGUAGE sql STABLE
AS $$
  SELECT
    product_embeddings.product_id,
    ROUND((1 - (product_embeddings.embedding <=> query_embedding))::numeric, 4)::float AS similarity,
    product_embeddings.metadata
  FROM product_embeddings
  WHERE 1 - (product_embeddings.embedding <=> query_embedding) >= match_threshold
  ORDER BY similarity DESC
  LIMIT match_count;
$$;

ALTER TABLE product_embeddings DISABLE ROW LEVEL SECURITY;
GRANT ALL ON TABLE product_embeddings TO service_role, anon, authenticated;
GRANT USAGE, SELECT ON SEQUENCE product_embeddings_id_seq TO service_role, anon, authenticated;

NOTIFY pgrst, 'reload schema';
