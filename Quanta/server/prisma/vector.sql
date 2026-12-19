-- ============================================================
-- 03_vector.sql
-- SQL-only setup that Prisma can't express. Runs once, after
-- 01_migrate.sql has created the tables and before the seed.
--
--   1. pgvector extension
--   2. document_embeddings.embedding  vector(1536) column
--   3. HNSW index for cosine similarity search
--   4. Partial unique index on cost_centers (see schema note)
--
-- Every statement is guarded (IF NOT EXISTS), so it is safe to
-- run again by hand against an existing database.
-- ============================================================

BEGIN;

-- 1. pgvector. Needs an image that ships the extension,
--    e.g. pgvector/pgvector:pg15 instead of postgres:15.
CREATE EXTENSION IF NOT EXISTS vector;

-- 2. Embedding column. 1536 dimensions matches OpenAI
--    text-embedding-3-small / ada-002. Change both here and in the
--    server code if you use a different embedding model.
ALTER TABLE document_embeddings
  ADD COLUMN IF NOT EXISTS embedding vector(1536);

-- 3. HNSW index for nearest-neighbour search with the cosine
--    distance operator (<=>). Query with:
--      ORDER BY embedding <=> $1 LIMIT k
CREATE INDEX IF NOT EXISTS document_embeddings_embedding_hnsw_idx
  ON document_embeddings
  USING hnsw (embedding vector_cosine_ops);

-- Only search live chunks quickly (archived chunks are skipped by AI).
CREATE INDEX IF NOT EXISTS document_embeddings_live_idx
  ON document_embeddings ("documentId")
  WHERE "isArchived" = false;

-- 4. Cost centres: Postgres treats NULL subCodes as distinct, so the
--    Prisma @@unique([companyId, code, subCode]) can't stop two rows
--    with the same code and no subCode. This index does.
CREATE UNIQUE INDEX IF NOT EXISTS cost_centers_company_code_no_subcode_key
  ON cost_centers ("companyId", code)
  WHERE "subCode" IS NULL;

COMMIT;

SELECT 'Quanta vector setup complete!' AS status;