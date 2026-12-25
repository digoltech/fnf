-- Extensions required by the application schema.
-- Runs once, on first initialization of an empty data volume.

-- Vector similarity search, used by the AI assistant's example retrieval.
CREATE EXTENSION IF NOT EXISTS vector;

-- gen_random_uuid() and digest(), used for primary keys and stable source keys.
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- Trigram indexes for workflow and connection name search.
CREATE EXTENSION IF NOT EXISTS pg_trgm;
