--liquibase formatted sql
-- Which vector-store collections a project's chat searches (agent fabric retrieval). Empty = the server's default
-- collections (AGENT_FABRIC_RAG_COLLECTIONS). Names follow Chroma's rules, which also suit Qdrant.

--changeset studio:009-project-rag-collections
ALTER TABLE studio.projects ADD COLUMN rag_collections text[] NOT NULL DEFAULT '{}';
ALTER TABLE studio.projects ADD CONSTRAINT projects_rag_collections_check
  CHECK (cardinality(rag_collections) <= 10 AND array_to_string(rag_collections, ',') ~ '^([A-Za-z0-9][A-Za-z0-9._-]{1,61}[A-Za-z0-9](,|$))*$');
--rollback ALTER TABLE studio.projects DROP COLUMN rag_collections;
