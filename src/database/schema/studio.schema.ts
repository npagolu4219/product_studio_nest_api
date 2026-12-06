// GENERATED from the studio schema by `npm run db:pull-studio` (drizzle-kit pull + scripts/db/sync-schema.mjs).
// Do not edit by hand: change db/studio migrations, reload the local DB, and pull again.
// Tables of the studio schema.
/* eslint-disable */
import { pgSchema, text, timestamp, uniqueIndex, foreignKey, pgPolicy, check, uuid, smallint, index, boolean, jsonb, unique, integer, bigint, date, inet, char, primaryKey } from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";

export const studio = pgSchema("studio");


export const schemaMigrations = studio.table("schema_migrations", {
	version: text().primaryKey().notNull(),
	checksum: text().notNull(),
	appliedAt: timestamp("applied_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
});

export const teams = studio.table("teams", {
	id: uuid().defaultRandom().primaryKey().notNull(),
	tenantId: uuid("tenant_id").notNull(),
	name: text().notNull(),
	description: text().default('').notNull(),
	createdBy: uuid("created_by"),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	updatedAt: timestamp("updated_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	legacyId: text("legacy_id"),
}, (table) => [
	uniqueIndex("teams_legacy_uq").using("btree", table.tenantId.asc().nullsLast().op("text_ops"), table.legacyId.asc().nullsLast().op("uuid_ops")).where(sql`(legacy_id IS NOT NULL)`),
	uniqueIndex("teams_tenant_name_uq").using("btree", sql`tenant_id`, sql`lower(name)`),
	foreignKey({
			columns: [table.createdBy],
			foreignColumns: [users.id],
			name: "teams_created_by_fkey"
		}).onDelete("set null"),
	foreignKey({
			columns: [table.tenantId],
			foreignColumns: [tenants.id],
			name: "teams_tenant_id_fkey"
		}).onDelete("cascade"),
	pgPolicy("tenant_isolation", { as: "permissive", for: "all", to: ["public"], using: sql`(tenant_id = studio.current_tenant_id())`, withCheck: sql`(tenant_id = studio.current_tenant_id())`  }),
	check("teams_name_check", sql`length(TRIM(BOTH FROM name)) > 0`),
]);

export const users = studio.table("users", {
	id: uuid().defaultRandom().primaryKey().notNull(),
	tenantId: uuid("tenant_id").notNull(),
	email: text().notNull(),
	displayName: text("display_name").notNull(),
	initials: text().default('').notNull(),
	jobTitle: text("job_title").default('').notNull(),
	avatarUrl: text("avatar_url"),
	skills: text().array().default([]).notNull(),
	availability: smallint().default(100).notNull(),
	idpSubject: text("idp_subject"),
	status: text().default('active').notNull(),
	lastSeenAt: timestamp("last_seen_at", { withTimezone: true, mode: 'string' }),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	updatedAt: timestamp("updated_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	legacyId: text("legacy_id"),
}, (table) => [
	uniqueIndex("users_idp_subject_uq").using("btree", table.tenantId.asc().nullsLast().op("uuid_ops"), table.idpSubject.asc().nullsLast().op("text_ops")).where(sql`(idp_subject IS NOT NULL)`),
	uniqueIndex("users_legacy_uq").using("btree", table.tenantId.asc().nullsLast().op("uuid_ops"), table.legacyId.asc().nullsLast().op("uuid_ops")).where(sql`(legacy_id IS NOT NULL)`),
	uniqueIndex("users_tenant_email_uq").using("btree", sql`tenant_id`, sql`lower(email)`),
	foreignKey({
			columns: [table.tenantId],
			foreignColumns: [tenants.id],
			name: "users_tenant_id_fkey"
		}).onDelete("cascade"),
	pgPolicy("tenant_isolation", { as: "permissive", for: "all", to: ["public"], using: sql`(tenant_id = studio.current_tenant_id())`, withCheck: sql`(tenant_id = studio.current_tenant_id())`  }),
	check("users_availability_check", sql`(availability >= 0) AND (availability <= 100)`),
	check("users_email_check", sql`email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$'::text`),
	check("users_initials_check", sql`length(initials) <= 3`),
	check("users_status_check", sql`status = ANY (ARRAY['invited'::text, 'active'::text, 'deactivated'::text])`),
]);

export const projects = studio.table("projects", {
	id: uuid().defaultRandom().primaryKey().notNull(),
	tenantId: uuid("tenant_id").notNull(),
	name: text().notNull(),
	description: text().default('').notNull(),
	status: text().default('active').notNull(),
	ownerId: uuid("owner_id"),
	colorIndex: smallint("color_index"),
	progress: smallint().default(0).notNull(),
	tags: text().array().default([]).notNull(),
	jiraKey: text("jira_key"),
	adoProject: text("ado_project"),
	memoryAutoUpdate: boolean("memory_auto_update").default(false).notNull(),
	createdBy: uuid("created_by"),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	updatedAt: timestamp("updated_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	archivedAt: timestamp("archived_at", { withTimezone: true, mode: 'string' }),
	legacyId: text("legacy_id"),
	ragCollections: text("rag_collections").array().default([]).notNull(),
}, (table) => [
	uniqueIndex("projects_legacy_uq").using("btree", table.tenantId.asc().nullsLast().op("text_ops"), table.legacyId.asc().nullsLast().op("uuid_ops")).where(sql`(legacy_id IS NOT NULL)`),
	index("projects_tenant_idx").using("btree", table.tenantId.asc().nullsLast().op("uuid_ops"), table.updatedAt.desc().nullsFirst().op("uuid_ops")).where(sql`(archived_at IS NULL)`),
	foreignKey({
			columns: [table.createdBy],
			foreignColumns: [users.id],
			name: "projects_created_by_fkey"
		}).onDelete("set null"),
	foreignKey({
			columns: [table.ownerId],
			foreignColumns: [users.id],
			name: "projects_owner_id_fkey"
		}).onDelete("set null"),
	foreignKey({
			columns: [table.tenantId],
			foreignColumns: [tenants.id],
			name: "projects_tenant_id_fkey"
		}).onDelete("cascade"),
	pgPolicy("tenant_isolation", { as: "permissive", for: "all", to: ["public"], using: sql`(tenant_id = studio.current_tenant_id())`, withCheck: sql`(tenant_id = studio.current_tenant_id())`  }),
	check("projects_color_index_check", sql`(color_index >= 0) AND (color_index <= 31)`),
	check("projects_description_check", sql`length(description) <= 500`),
	check("projects_name_check", sql`(length(TRIM(BOTH FROM name)) >= 1) AND (length(TRIM(BOTH FROM name)) <= 80)`),
	check("projects_progress_check", sql`(progress >= 0) AND (progress <= 100)`),
	check("projects_rag_collections_check", sql`(cardinality(rag_collections) <= 10) AND (array_to_string(rag_collections, ','::text) ~ '^([A-Za-z0-9][A-Za-z0-9._-]{1,61}[A-Za-z0-9](,|$))*$'::text)`),
	check("projects_status_check", sql`status = ANY (ARRAY['active'::text, 'paused'::text, 'completed'::text, 'draft'::text])`),
]);

export const userPreferences = studio.table("user_preferences", {
	userId: uuid("user_id").primaryKey().notNull(),
	tenantId: uuid("tenant_id").notNull(),
	themeMode: text("theme_mode").default('system').notNull(),
	themeColors: jsonb("theme_colors"),
	navCollapsed: boolean("nav_collapsed").default(false).notNull(),
	toursSeen: text("tours_seen").array().default([]).notNull(),
	settings: jsonb().default({}).notNull(),
	updatedAt: timestamp("updated_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	foreignKey({
			columns: [table.tenantId],
			foreignColumns: [tenants.id],
			name: "user_preferences_tenant_id_fkey"
		}).onDelete("cascade"),
	foreignKey({
			columns: [table.userId],
			foreignColumns: [users.id],
			name: "user_preferences_user_id_fkey"
		}).onDelete("cascade"),
	pgPolicy("tenant_isolation", { as: "permissive", for: "all", to: ["public"], using: sql`(tenant_id = studio.current_tenant_id())`, withCheck: sql`(tenant_id = studio.current_tenant_id())`  }),
	check("user_preferences_theme_mode_check", sql`theme_mode = ANY (ARRAY['light'::text, 'dark'::text, 'system'::text])`),
]);

export const tenants = studio.table("tenants", {
	id: uuid().defaultRandom().primaryKey().notNull(),
	slug: text().notNull(),
	name: text().notNull(),
	region: text().default('eu').notNull(),
	plan: text().default('standard').notNull(),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	updatedAt: timestamp("updated_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	unique("tenants_slug_key").on(table.slug),
	pgPolicy("tenant_isolation", { as: "permissive", for: "all", to: ["public"], using: sql`(id = studio.current_tenant_id())`, withCheck: sql`(id = studio.current_tenant_id())`  }),
	check("tenants_plan_check", sql`plan = ANY (ARRAY['trial'::text, 'standard'::text, 'enterprise'::text])`),
	check("tenants_region_check", sql`region = ANY (ARRAY['eu'::text, 'us'::text, 'in'::text, 'apac'::text])`),
	check("tenants_slug_check", sql`slug ~ '^[a-z0-9][a-z0-9-]{1,62}$'::text`),
]);

export const projectLifecycles = studio.table("project_lifecycles", {
	projectId: uuid("project_id").primaryKey().notNull(),
	tenantId: uuid("tenant_id").notNull(),
	phases: text().array().notNull(),
	currentPhase: text("current_phase").notNull(),
	completedPhases: text("completed_phases").array().default([]).notNull(),
	cadence: text().default('biweekly').notNull(),
	reviewAfterDays: smallint("review_after_days").default(30).notNull(),
	successCriteria: text("success_criteria").default('').notNull(),
	updatedAt: timestamp("updated_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	foreignKey({
			columns: [table.projectId],
			foreignColumns: [projects.id],
			name: "project_lifecycles_project_id_fkey"
		}).onDelete("cascade"),
	foreignKey({
			columns: [table.tenantId],
			foreignColumns: [tenants.id],
			name: "project_lifecycles_tenant_id_fkey"
		}).onDelete("cascade"),
	pgPolicy("tenant_isolation", { as: "permissive", for: "all", to: ["public"], using: sql`(tenant_id = studio.current_tenant_id())`, withCheck: sql`(tenant_id = studio.current_tenant_id())`  }),
	check("project_lifecycles_cadence_check", sql`cadence = ANY (ARRAY['weekly'::text, 'biweekly'::text, 'monthly'::text, 'quarterly'::text])`),
	check("project_lifecycles_check", sql`current_phase = ANY (phases)`),
	check("project_lifecycles_completed_phases_check", sql`completed_phases <@ ARRAY['discover'::text, 'define'::text, 'design'::text, 'build'::text, 'validate'::text, 'launch'::text, 'evaluate'::text]`),
	check("project_lifecycles_current_phase_check", sql`current_phase = ANY (ARRAY['discover'::text, 'define'::text, 'design'::text, 'build'::text, 'validate'::text, 'launch'::text, 'evaluate'::text])`),
	check("project_lifecycles_phases_check", sql`(phases <@ ARRAY['discover'::text, 'define'::text, 'design'::text, 'build'::text, 'validate'::text, 'launch'::text, 'evaluate'::text]) AND ('evaluate'::text = ANY (phases))`),
	check("project_lifecycles_review_after_days_check", sql`(review_after_days >= 1) AND (review_after_days <= 365)`),
]);

export const projectMetrics = studio.table("project_metrics", {
	id: uuid().defaultRandom().primaryKey().notNull(),
	projectId: uuid("project_id").notNull(),
	tenantId: uuid("tenant_id").notNull(),
	name: text().notNull(),
	baseline: text(),
	target: text().notNull(),
	position: smallint().default(0).notNull(),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	index("project_metrics_project_idx").using("btree", table.projectId.asc().nullsLast().op("int2_ops"), table.position.asc().nullsLast().op("int2_ops")),
	foreignKey({
			columns: [table.projectId],
			foreignColumns: [projectLifecycles.projectId],
			name: "project_metrics_project_id_fkey"
		}).onDelete("cascade"),
	foreignKey({
			columns: [table.tenantId],
			foreignColumns: [tenants.id],
			name: "project_metrics_tenant_id_fkey"
		}).onDelete("cascade"),
	pgPolicy("tenant_isolation", { as: "permissive", for: "all", to: ["public"], using: sql`(tenant_id = studio.current_tenant_id())`, withCheck: sql`(tenant_id = studio.current_tenant_id())`  }),
	check("project_metrics_name_check", sql`length(TRIM(BOTH FROM name)) > 0`),
]);

export const projectContextItems = studio.table("project_context_items", {
	id: uuid().defaultRandom().primaryKey().notNull(),
	projectId: uuid("project_id").notNull(),
	tenantId: uuid("tenant_id").notNull(),
	kind: text().notNull(),
	externalRef: text("external_ref"),
	title: text().notNull(),
	detail: text().default('').notNull(),
	itemType: text("item_type"),
	fileId: uuid("file_id"),
	addedBy: uuid("added_by"),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	index("project_context_items_project_idx").using("btree", table.projectId.asc().nullsLast().op("uuid_ops")),
	uniqueIndex("project_context_items_ref_uq").using("btree", table.projectId.asc().nullsLast().op("text_ops"), table.kind.asc().nullsLast().op("uuid_ops"), table.externalRef.asc().nullsLast().op("uuid_ops")).where(sql`(external_ref IS NOT NULL)`),
	foreignKey({
			columns: [table.addedBy],
			foreignColumns: [users.id],
			name: "project_context_items_added_by_fkey"
		}).onDelete("set null"),
	foreignKey({
			columns: [table.fileId],
			foreignColumns: [files.id],
			name: "project_context_items_file_fk"
		}).onDelete("cascade"),
	foreignKey({
			columns: [table.projectId],
			foreignColumns: [projects.id],
			name: "project_context_items_project_id_fkey"
		}).onDelete("cascade"),
	foreignKey({
			columns: [table.tenantId],
			foreignColumns: [tenants.id],
			name: "project_context_items_tenant_id_fkey"
		}).onDelete("cascade"),
	pgPolicy("tenant_isolation", { as: "permissive", for: "all", to: ["public"], using: sql`(tenant_id = studio.current_tenant_id())`, withCheck: sql`(tenant_id = studio.current_tenant_id())`  }),
	check("project_context_items_kind_check", sql`kind = ANY (ARRAY['jira'::text, 'confluence'::text, 'ado'::text, 'module'::text, 'pdlc'::text, 'file'::text])`),
]);

export const conversations = studio.table("conversations", {
	id: uuid().defaultRandom().primaryKey().notNull(),
	tenantId: uuid("tenant_id").notNull(),
	projectId: uuid("project_id"),
	title: text().default('New conversation').notNull(),
	artifactType: text("artifact_type").default('Ask').notNull(),
	mode: text().default('chat').notNull(),
	workflowId: text("workflow_id"),
	agentId: text("agent_id"),
	createdBy: uuid("created_by"),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	updatedAt: timestamp("updated_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	deletedAt: timestamp("deleted_at", { withTimezone: true, mode: 'string' }),
}, (table) => [
	index("conversations_creator_idx").using("btree", table.createdBy.asc().nullsLast().op("timestamptz_ops"), table.updatedAt.desc().nullsFirst().op("uuid_ops")).where(sql`(deleted_at IS NULL)`),
	index("conversations_project_idx").using("btree", table.projectId.asc().nullsLast().op("uuid_ops"), table.updatedAt.desc().nullsFirst().op("uuid_ops")).where(sql`(deleted_at IS NULL)`),
	foreignKey({
			columns: [table.createdBy],
			foreignColumns: [users.id],
			name: "conversations_created_by_fkey"
		}).onDelete("set null"),
	foreignKey({
			columns: [table.projectId],
			foreignColumns: [projects.id],
			name: "conversations_project_id_fkey"
		}).onDelete("set null"),
	foreignKey({
			columns: [table.tenantId],
			foreignColumns: [tenants.id],
			name: "conversations_tenant_id_fkey"
		}).onDelete("cascade"),
	pgPolicy("tenant_isolation", { as: "permissive", for: "all", to: ["public"], using: sql`(tenant_id = studio.current_tenant_id())`, withCheck: sql`(tenant_id = studio.current_tenant_id())`  }),
	check("conversations_mode_check", sql`mode = ANY (ARRAY['chat'::text, 'guided'::text])`),
	check("conversations_title_check", sql`length(title) <= 200`),
]);

export const messages = studio.table("messages", {
	id: uuid().defaultRandom().primaryKey().notNull(),
	conversationId: uuid("conversation_id").notNull(),
	tenantId: uuid("tenant_id").notNull(),
	role: text().notNull(),
	authorId: uuid("author_id"),
	agentName: text("agent_name"),
	content: text().default('').notNull(),
	metadata: jsonb().default({}).notNull(),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	index("messages_conversation_idx").using("btree", table.conversationId.asc().nullsLast().op("timestamptz_ops"), table.createdAt.asc().nullsLast().op("timestamptz_ops")),
	index("messages_open_question_idx").using("btree", table.conversationId.asc().nullsLast().op("uuid_ops")).where(sql`(((metadata -> 'interview'::text) ->> 'status'::text) = 'open'::text)`),
	foreignKey({
			columns: [table.authorId],
			foreignColumns: [users.id],
			name: "messages_author_id_fkey"
		}).onDelete("set null"),
	foreignKey({
			columns: [table.conversationId],
			foreignColumns: [conversations.id],
			name: "messages_conversation_id_fkey"
		}).onDelete("cascade"),
	foreignKey({
			columns: [table.tenantId],
			foreignColumns: [tenants.id],
			name: "messages_tenant_id_fkey"
		}).onDelete("cascade"),
	pgPolicy("tenant_isolation", { as: "permissive", for: "all", to: ["public"], using: sql`(tenant_id = studio.current_tenant_id())`, withCheck: sql`(tenant_id = studio.current_tenant_id())`  }),
	check("messages_role_check", sql`role = ANY (ARRAY['user'::text, 'assistant'::text, 'agent'::text, 'event'::text])`),
]);

export const documents = studio.table("documents", {
	id: uuid().defaultRandom().primaryKey().notNull(),
	tenantId: uuid("tenant_id").notNull(),
	projectId: uuid("project_id"),
	conversationId: uuid("conversation_id"),
	messageId: uuid("message_id"),
	type: text().notNull(),
	title: text().notNull(),
	status: text().default('draft').notNull(),
	currentVersion: integer("current_version").default(1).notNull(),
	publishedVersion: integer("published_version"),
	tags: text().array().default([]).notNull(),
	jiraIssueKey: text("jira_issue_key"),
	legacyPrdId: bigint("legacy_prd_id", { mode: "number" }),
	createdBy: uuid("created_by"),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	updatedAt: timestamp("updated_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	deletedAt: timestamp("deleted_at", { withTimezone: true, mode: 'string' }),
}, (table) => [
	index("documents_conversation_idx").using("btree", table.conversationId.asc().nullsLast().op("uuid_ops")).where(sql`(deleted_at IS NULL)`),
	uniqueIndex("documents_legacy_prd_uq").using("btree", table.tenantId.asc().nullsLast().op("uuid_ops"), table.legacyPrdId.asc().nullsLast().op("uuid_ops")).where(sql`(legacy_prd_id IS NOT NULL)`),
	index("documents_project_idx").using("btree", table.projectId.asc().nullsLast().op("uuid_ops"), table.updatedAt.desc().nullsFirst().op("timestamptz_ops")).where(sql`(deleted_at IS NULL)`),
	foreignKey({
			columns: [table.conversationId],
			foreignColumns: [conversations.id],
			name: "documents_conversation_id_fkey"
		}).onDelete("set null"),
	foreignKey({
			columns: [table.createdBy],
			foreignColumns: [users.id],
			name: "documents_created_by_fkey"
		}).onDelete("set null"),
	foreignKey({
			columns: [table.messageId],
			foreignColumns: [messages.id],
			name: "documents_message_id_fkey"
		}).onDelete("set null"),
	foreignKey({
			columns: [table.projectId],
			foreignColumns: [projects.id],
			name: "documents_project_id_fkey"
		}).onDelete("set null"),
	foreignKey({
			columns: [table.tenantId],
			foreignColumns: [tenants.id],
			name: "documents_tenant_id_fkey"
		}).onDelete("cascade"),
	pgPolicy("tenant_isolation", { as: "permissive", for: "all", to: ["public"], using: sql`(tenant_id = studio.current_tenant_id())`, withCheck: sql`(tenant_id = studio.current_tenant_id())`  }),
	check("documents_check", sql`(published_version IS NULL) OR (published_version <= current_version)`),
	check("documents_current_version_check", sql`current_version >= 1`),
	check("documents_published_version_check", sql`published_version >= 1`),
	check("documents_status_check", sql`status = ANY (ARRAY['draft'::text, 'review'::text, 'approved'::text, 'published'::text])`),
	check("documents_title_check", sql`(length(TRIM(BOTH FROM title)) >= 1) AND (length(TRIM(BOTH FROM title)) <= 200)`),
	check("documents_type_check", sql`type = ANY (ARRAY['prd'::text, 'epic'::text, 'feature'::text, 'story'::text, 'acceptance-criteria'::text, 'roadmap'::text, 'market-research'::text, 'competitive-analysis'::text, 'goal'::text, 'scope'::text, 'brainstorm'::text, 'ideation'::text])`),
]);

export const documentPublications = studio.table("document_publications", {
	id: uuid().defaultRandom().primaryKey().notNull(),
	documentId: uuid("document_id").notNull(),
	tenantId: uuid("tenant_id").notNull(),
	version: integer().notNull(),
	target: text().notNull(),
	externalRef: text("external_ref"),
	externalUrl: text("external_url"),
	publishedBy: uuid("published_by"),
	publishedAt: timestamp("published_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	index("document_publications_document_idx").using("btree", table.documentId.asc().nullsLast().op("timestamptz_ops"), table.publishedAt.desc().nullsFirst().op("timestamptz_ops")),
	foreignKey({
			columns: [table.documentId],
			foreignColumns: [documents.id],
			name: "document_publications_document_id_fkey"
		}).onDelete("cascade"),
	foreignKey({
			columns: [table.documentId, table.version],
			foreignColumns: [documentVersions.documentId, documentVersions.version],
			name: "document_publications_document_id_version_fkey"
		}),
	foreignKey({
			columns: [table.publishedBy],
			foreignColumns: [users.id],
			name: "document_publications_published_by_fkey"
		}).onDelete("set null"),
	foreignKey({
			columns: [table.tenantId],
			foreignColumns: [tenants.id],
			name: "document_publications_tenant_id_fkey"
		}).onDelete("cascade"),
	pgPolicy("tenant_isolation", { as: "permissive", for: "all", to: ["public"], using: sql`(tenant_id = studio.current_tenant_id())`, withCheck: sql`(tenant_id = studio.current_tenant_id())`  }),
	check("document_publications_target_check", sql`target = ANY (ARRAY['jira'::text, 'ado'::text, 'confluence'::text, 'team'::text])`),
]);

export const knowledgeSources = studio.table("knowledge_sources", {
	id: uuid().defaultRandom().primaryKey().notNull(),
	tenantId: uuid("tenant_id").notNull(),
	projectId: uuid("project_id"),
	type: text().notNull(),
	name: text().notNull(),
	url: text().notNull(),
	status: text().default('connected').notNull(),
	lastSyncAt: timestamp("last_sync_at", { withTimezone: true, mode: 'string' }),
	docsIngested: integer("docs_ingested").default(0).notNull(),
	entriesCreated: integer("entries_created").default(0).notNull(),
	createdBy: uuid("created_by"),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	updatedAt: timestamp("updated_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	index("knowledge_sources_project_idx").using("btree", table.projectId.asc().nullsLast().op("uuid_ops")),
	foreignKey({
			columns: [table.createdBy],
			foreignColumns: [users.id],
			name: "knowledge_sources_created_by_fkey"
		}).onDelete("set null"),
	foreignKey({
			columns: [table.projectId],
			foreignColumns: [projects.id],
			name: "knowledge_sources_project_id_fkey"
		}).onDelete("cascade"),
	foreignKey({
			columns: [table.tenantId],
			foreignColumns: [tenants.id],
			name: "knowledge_sources_tenant_id_fkey"
		}).onDelete("cascade"),
	pgPolicy("tenant_isolation", { as: "permissive", for: "all", to: ["public"], using: sql`(tenant_id = studio.current_tenant_id())`, withCheck: sql`(tenant_id = studio.current_tenant_id())`  }),
	check("knowledge_sources_docs_ingested_check", sql`docs_ingested >= 0`),
	check("knowledge_sources_entries_created_check", sql`entries_created >= 0`),
	check("knowledge_sources_status_check", sql`status = ANY (ARRAY['connected'::text, 'syncing'::text, 'error'::text, 'disconnected'::text])`),
	check("knowledge_sources_type_check", sql`type = ANY (ARRAY['confluence'::text, 'sharepoint'::text, 'github'::text])`),
]);

export const memoryEntries = studio.table("memory_entries", {
	id: uuid().defaultRandom().primaryKey().notNull(),
	tenantId: uuid("tenant_id").notNull(),
	projectId: uuid("project_id"),
	type: text().notNull(),
	title: text().notNull(),
	summary: text().default('').notNull(),
	tags: text().array().default([]).notNull(),
	pinned: boolean().default(false).notNull(),
	sourceId: uuid("source_id"),
	authorId: uuid("author_id"),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	updatedAt: timestamp("updated_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	index("memory_entries_project_idx").using("btree", table.projectId.asc().nullsLast().op("timestamptz_ops"), table.pinned.desc().nullsFirst().op("uuid_ops"), table.createdAt.desc().nullsFirst().op("bool_ops")),
	index("memory_entries_search_idx").using("gin", sql`to_tsvector('english'::regconfig, ((title || ' '::text) || summ`),
	index("memory_entries_tags_idx").using("gin", table.tags.asc().nullsLast().op("array_ops")),
	foreignKey({
			columns: [table.authorId],
			foreignColumns: [users.id],
			name: "memory_entries_author_id_fkey"
		}).onDelete("set null"),
	foreignKey({
			columns: [table.projectId],
			foreignColumns: [projects.id],
			name: "memory_entries_project_id_fkey"
		}).onDelete("cascade"),
	foreignKey({
			columns: [table.sourceId],
			foreignColumns: [knowledgeSources.id],
			name: "memory_entries_source_id_fkey"
		}).onDelete("set null"),
	foreignKey({
			columns: [table.tenantId],
			foreignColumns: [tenants.id],
			name: "memory_entries_tenant_id_fkey"
		}).onDelete("cascade"),
	pgPolicy("tenant_isolation", { as: "permissive", for: "all", to: ["public"], using: sql`(tenant_id = studio.current_tenant_id())`, withCheck: sql`(tenant_id = studio.current_tenant_id())`  }),
	check("memory_entries_title_check", sql`length(TRIM(BOTH FROM title)) > 0`),
	check("memory_entries_type_check", sql`type = ANY (ARRAY['decision'::text, 'meeting'::text, 'context'::text, 'insight'::text])`),
]);

export const meetings = studio.table("meetings", {
	id: uuid().defaultRandom().primaryKey().notNull(),
	tenantId: uuid("tenant_id").notNull(),
	projectId: uuid("project_id"),
	ownerId: uuid("owner_id"),
	title: text().notNull(),
	startsAt: timestamp("starts_at", { withTimezone: true, mode: 'string' }).notNull(),
	durationMinutes: smallint("duration_minutes"),
	participants: text().array().default([]).notNull(),
	summary: text().default('').notNull(),
	keyDecisions: text("key_decisions").array().default([]).notNull(),
	openQuestions: text("open_questions").array().default([]).notNull(),
	notes: text(),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	updatedAt: timestamp("updated_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	index("meetings_owner_idx").using("btree", table.ownerId.asc().nullsLast().op("timestamptz_ops"), table.startsAt.desc().nullsFirst().op("uuid_ops")).where(sql`(owner_id IS NOT NULL)`),
	index("meetings_project_idx").using("btree", table.projectId.asc().nullsLast().op("uuid_ops"), table.startsAt.desc().nullsFirst().op("uuid_ops")),
	foreignKey({
			columns: [table.ownerId],
			foreignColumns: [users.id],
			name: "meetings_owner_id_fkey"
		}).onDelete("set null"),
	foreignKey({
			columns: [table.projectId],
			foreignColumns: [projects.id],
			name: "meetings_project_id_fkey"
		}).onDelete("set null"),
	foreignKey({
			columns: [table.tenantId],
			foreignColumns: [tenants.id],
			name: "meetings_tenant_id_fkey"
		}).onDelete("cascade"),
	pgPolicy("tenant_isolation", { as: "permissive", for: "all", to: ["public"], using: sql`(tenant_id = studio.current_tenant_id())`, withCheck: sql`(tenant_id = studio.current_tenant_id())`  }),
	check("meetings_duration_minutes_check", sql`(duration_minutes >= 0) AND (duration_minutes <= 1440)`),
]);

export const meetingActionItems = studio.table("meeting_action_items", {
	id: uuid().defaultRandom().primaryKey().notNull(),
	meetingId: uuid("meeting_id").notNull(),
	tenantId: uuid("tenant_id").notNull(),
	task: text().notNull(),
	ownerName: text("owner_name").default('').notNull(),
	ownerId: uuid("owner_id"),
	dueDate: date("due_date"),
	done: boolean().default(false).notNull(),
	taskId: uuid("task_id"),
	position: smallint().default(0).notNull(),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	index("meeting_action_items_meeting_idx").using("btree", table.meetingId.asc().nullsLast().op("int2_ops"), table.position.asc().nullsLast().op("int2_ops")),
	foreignKey({
			columns: [table.meetingId],
			foreignColumns: [meetings.id],
			name: "meeting_action_items_meeting_id_fkey"
		}).onDelete("cascade"),
	foreignKey({
			columns: [table.ownerId],
			foreignColumns: [users.id],
			name: "meeting_action_items_owner_id_fkey"
		}).onDelete("set null"),
	foreignKey({
			columns: [table.taskId],
			foreignColumns: [buddyItems.id],
			name: "meeting_action_items_task_fk"
		}).onDelete("set null"),
	foreignKey({
			columns: [table.tenantId],
			foreignColumns: [tenants.id],
			name: "meeting_action_items_tenant_id_fkey"
		}).onDelete("cascade"),
	pgPolicy("tenant_isolation", { as: "permissive", for: "all", to: ["public"], using: sql`(tenant_id = studio.current_tenant_id())`, withCheck: sql`(tenant_id = studio.current_tenant_id())`  }),
]);

export const conversationContext = studio.table("conversation_context", {
	id: uuid().defaultRandom().primaryKey().notNull(),
	conversationId: uuid("conversation_id").notNull(),
	tenantId: uuid("tenant_id").notNull(),
	kind: text().notNull(),
	memoryEntryId: uuid("memory_entry_id"),
	meetingId: uuid("meeting_id"),
	knowledgeSourceId: uuid("knowledge_source_id"),
	externalRef: text("external_ref"),
	title: text().default('').notNull(),
	detail: text().default('').notNull(),
	itemType: text("item_type"),
	fileId: uuid("file_id"),
	addedBy: uuid("added_by"),
	addedAt: timestamp("added_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	index("conversation_context_conversation_idx").using("btree", table.conversationId.asc().nullsLast().op("uuid_ops")),
	foreignKey({
			columns: [table.addedBy],
			foreignColumns: [users.id],
			name: "conversation_context_added_by_fkey"
		}).onDelete("set null"),
	foreignKey({
			columns: [table.conversationId],
			foreignColumns: [conversations.id],
			name: "conversation_context_conversation_id_fkey"
		}).onDelete("cascade"),
	foreignKey({
			columns: [table.fileId],
			foreignColumns: [files.id],
			name: "conversation_context_file_fk"
		}).onDelete("cascade"),
	foreignKey({
			columns: [table.knowledgeSourceId],
			foreignColumns: [knowledgeSources.id],
			name: "conversation_context_knowledge_source_id_fkey"
		}).onDelete("cascade"),
	foreignKey({
			columns: [table.meetingId],
			foreignColumns: [meetings.id],
			name: "conversation_context_meeting_id_fkey"
		}).onDelete("cascade"),
	foreignKey({
			columns: [table.memoryEntryId],
			foreignColumns: [memoryEntries.id],
			name: "conversation_context_memory_entry_id_fkey"
		}).onDelete("cascade"),
	foreignKey({
			columns: [table.tenantId],
			foreignColumns: [tenants.id],
			name: "conversation_context_tenant_id_fkey"
		}).onDelete("cascade"),
	pgPolicy("tenant_isolation", { as: "permissive", for: "all", to: ["public"], using: sql`(tenant_id = studio.current_tenant_id())`, withCheck: sql`(tenant_id = studio.current_tenant_id())`  }),
	check("conversation_context_check", sql`((kind = 'memory'::text) AND (memory_entry_id IS NOT NULL)) OR ((kind = 'meeting'::text) AND (meeting_id IS NOT NULL)) OR ((kind = 'source'::text) AND (knowledge_source_id IS NOT NULL)) OR ((kind = 'file'::text) AND (file_id IS NOT NULL)) OR (kind = ANY (ARRAY['jira'::text, 'confluence'::text, 'ado'::text, 'module'::text, 'pdlc'::text]))`),
	check("conversation_context_kind_check", sql`kind = ANY (ARRAY['memory'::text, 'meeting'::text, 'source'::text, 'jira'::text, 'confluence'::text, 'ado'::text, 'module'::text, 'pdlc'::text, 'file'::text])`),
]);

export const decisions = studio.table("decisions", {
	id: uuid().defaultRandom().primaryKey().notNull(),
	tenantId: uuid("tenant_id").notNull(),
	projectId: uuid("project_id").notNull(),
	title: text().notNull(),
	description: text().default('').notNull(),
	rationale: text().default('').notNull(),
	alternatives: text().array().default([]).notNull(),
	ownerId: uuid("owner_id"),
	ownerName: text("owner_name").default('').notNull(),
	stakeholders: text().array().default([]).notNull(),
	status: text().default('proposed').notNull(),
	impact: text().default('medium').notNull(),
	evidence: text().array().default([]).notNull(),
	tags: text().array().default([]).notNull(),
	supersededBy: uuid("superseded_by"),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	updatedAt: timestamp("updated_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	resolvedAt: timestamp("resolved_at", { withTimezone: true, mode: 'string' }),
}, (table) => [
	index("decisions_project_idx").using("btree", table.projectId.asc().nullsLast().op("timestamptz_ops"), table.createdAt.desc().nullsFirst().op("timestamptz_ops")),
	foreignKey({
			columns: [table.ownerId],
			foreignColumns: [users.id],
			name: "decisions_owner_id_fkey"
		}).onDelete("set null"),
	foreignKey({
			columns: [table.projectId],
			foreignColumns: [projects.id],
			name: "decisions_project_id_fkey"
		}).onDelete("cascade"),
	foreignKey({
			columns: [table.supersededBy],
			foreignColumns: [table.id],
			name: "decisions_superseded_by_fkey"
		}).onDelete("set null"),
	foreignKey({
			columns: [table.tenantId],
			foreignColumns: [tenants.id],
			name: "decisions_tenant_id_fkey"
		}).onDelete("cascade"),
	pgPolicy("tenant_isolation", { as: "permissive", for: "all", to: ["public"], using: sql`(tenant_id = studio.current_tenant_id())`, withCheck: sql`(tenant_id = studio.current_tenant_id())`  }),
	check("decisions_check", sql`(status = ANY (ARRAY['approved'::text, 'rejected'::text, 'superseded'::text])) = (resolved_at IS NOT NULL)`),
	check("decisions_impact_check", sql`impact = ANY (ARRAY['low'::text, 'medium'::text, 'high'::text, 'critical'::text])`),
	check("decisions_status_check", sql`status = ANY (ARRAY['proposed'::text, 'under-review'::text, 'approved'::text, 'rejected'::text, 'superseded'::text])`),
]);

export const integrationConnections = studio.table("integration_connections", {
	id: uuid().defaultRandom().primaryKey().notNull(),
	tenantId: uuid("tenant_id").notNull(),
	provider: text().notNull(),
	name: text().notNull(),
	instanceUrl: text("instance_url"),
	status: text().default('pending').notNull(),
	statusDetail: text("status_detail"),
	tokenRef: text("token_ref"),
	autoUpdate: boolean("auto_update").default(true).notNull(),
	lastSyncAt: timestamp("last_sync_at", { withTimezone: true, mode: 'string' }),
	createdBy: uuid("created_by"),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	updatedAt: timestamp("updated_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	uniqueIndex("integration_connections_uq").using("btree", sql`tenant_id`, sql`provider`, sql`COALESCE(instance_url, ''::text)`),
	foreignKey({
			columns: [table.createdBy],
			foreignColumns: [users.id],
			name: "integration_connections_created_by_fkey"
		}).onDelete("set null"),
	foreignKey({
			columns: [table.tenantId],
			foreignColumns: [tenants.id],
			name: "integration_connections_tenant_id_fkey"
		}).onDelete("cascade"),
	pgPolicy("tenant_isolation", { as: "permissive", for: "all", to: ["public"], using: sql`(tenant_id = studio.current_tenant_id())`, withCheck: sql`(tenant_id = studio.current_tenant_id())`  }),
	check("integration_connections_provider_check", sql`provider = ANY (ARRAY['jira'::text, 'ado'::text, 'github'::text, 'confluence'::text, 'figma'::text, 'slack'::text, 'teams'::text])`),
	check("integration_connections_status_check", sql`status = ANY (ARRAY['connected'::text, 'disconnected'::text, 'error'::text, 'pending'::text])`),
]);

export const integrationFieldMappings = studio.table("integration_field_mappings", {
	id: uuid().defaultRandom().primaryKey().notNull(),
	connectionId: uuid("connection_id").notNull(),
	tenantId: uuid("tenant_id").notNull(),
	sourceField: text("source_field").notNull(),
	targetField: text("target_field").notNull(),
	transform: text(),
	status: text().default('mapped').notNull(),
}, (table) => [
	foreignKey({
			columns: [table.connectionId],
			foreignColumns: [integrationConnections.id],
			name: "integration_field_mappings_connection_id_fkey"
		}).onDelete("cascade"),
	foreignKey({
			columns: [table.tenantId],
			foreignColumns: [tenants.id],
			name: "integration_field_mappings_tenant_id_fkey"
		}).onDelete("cascade"),
	unique("integration_field_mappings_connection_id_source_field_key").on(table.connectionId, table.sourceField),
	pgPolicy("tenant_isolation", { as: "permissive", for: "all", to: ["public"], using: sql`(tenant_id = studio.current_tenant_id())`, withCheck: sql`(tenant_id = studio.current_tenant_id())`  }),
	check("integration_field_mappings_status_check", sql`status = ANY (ARRAY['mapped'::text, 'conflict'::text, 'unmapped'::text])`),
]);

export const syncRuns = studio.table("sync_runs", {
	id: uuid().defaultRandom().primaryKey().notNull(),
	connectionId: uuid("connection_id").notNull(),
	tenantId: uuid("tenant_id").notNull(),
	projectId: uuid("project_id"),
	trigger: text().default('auto').notNull(),
	action: text().notNull(),
	status: text().default('running').notNull(),
	items: integer().default(0).notNull(),
	error: text(),
	startedAt: timestamp("started_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	finishedAt: timestamp("finished_at", { withTimezone: true, mode: 'string' }),
}, (table) => [
	index("sync_runs_connection_idx").using("btree", table.connectionId.asc().nullsLast().op("timestamptz_ops"), table.startedAt.desc().nullsFirst().op("timestamptz_ops")),
	foreignKey({
			columns: [table.connectionId],
			foreignColumns: [integrationConnections.id],
			name: "sync_runs_connection_id_fkey"
		}).onDelete("cascade"),
	foreignKey({
			columns: [table.projectId],
			foreignColumns: [projects.id],
			name: "sync_runs_project_id_fkey"
		}).onDelete("set null"),
	foreignKey({
			columns: [table.tenantId],
			foreignColumns: [tenants.id],
			name: "sync_runs_tenant_id_fkey"
		}).onDelete("cascade"),
	pgPolicy("tenant_isolation", { as: "permissive", for: "all", to: ["public"], using: sql`(tenant_id = studio.current_tenant_id())`, withCheck: sql`(tenant_id = studio.current_tenant_id())`  }),
	check("sync_runs_check", sql`(status = 'running'::text) = (finished_at IS NULL)`),
	check("sync_runs_items_check", sql`items >= 0`),
	check("sync_runs_status_check", sql`status = ANY (ARRAY['running'::text, 'success'::text, 'failed'::text])`),
	check("sync_runs_trigger_check", sql`trigger = ANY (ARRAY['auto'::text, 'manual'::text, 'webhook'::text])`),
]);

export const files = studio.table("files", {
	id: uuid().defaultRandom().primaryKey().notNull(),
	tenantId: uuid("tenant_id").notNull(),
	projectId: uuid("project_id"),
	name: text().notNull(),
	contentType: text("content_type").notNull(),
	sizeBytes: bigint("size_bytes", { mode: "number" }).notNull(),
	storageKey: text("storage_key").notNull(),
	sha256: text(),
	uploadedBy: uuid("uploaded_by"),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	index("files_project_idx").using("btree", table.projectId.asc().nullsLast().op("uuid_ops")),
	foreignKey({
			columns: [table.projectId],
			foreignColumns: [projects.id],
			name: "files_project_id_fkey"
		}).onDelete("set null"),
	foreignKey({
			columns: [table.tenantId],
			foreignColumns: [tenants.id],
			name: "files_tenant_id_fkey"
		}).onDelete("cascade"),
	foreignKey({
			columns: [table.uploadedBy],
			foreignColumns: [users.id],
			name: "files_uploaded_by_fkey"
		}).onDelete("set null"),
	unique("files_storage_key_key").on(table.storageKey),
	pgPolicy("tenant_isolation", { as: "permissive", for: "all", to: ["public"], using: sql`(tenant_id = studio.current_tenant_id())`, withCheck: sql`(tenant_id = studio.current_tenant_id())`  }),
	check("files_sha256_check", sql`sha256 ~ '^[0-9a-f]{64}$'::text`),
	check("files_size_bytes_check", sql`(size_bytes >= 0) AND (size_bytes <= 104857600)`),
]);

export const backgroundJobs = studio.table("background_jobs", {
	id: uuid().defaultRandom().primaryKey().notNull(),
	tenantId: uuid("tenant_id").notNull(),
	projectId: uuid("project_id"),
	name: text().notNull(),
	type: text().notNull(),
	agentName: text("agent_name"),
	status: text().default('queued').notNull(),
	progress: smallint().default(0).notNull(),
	canPause: boolean("can_pause").default(false).notNull(),
	canRetry: boolean("can_retry").default(true).notNull(),
	queueJobId: text("queue_job_id"),
	error: text(),
	createdBy: uuid("created_by"),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	startedAt: timestamp("started_at", { withTimezone: true, mode: 'string' }),
	estimatedCompletionAt: timestamp("estimated_completion_at", { withTimezone: true, mode: 'string' }),
	finishedAt: timestamp("finished_at", { withTimezone: true, mode: 'string' }),
}, (table) => [
	index("background_jobs_active_idx").using("btree", table.tenantId.asc().nullsLast().op("timestamptz_ops"), table.createdAt.desc().nullsFirst().op("uuid_ops")).where(sql`(status = ANY (ARRAY['queued'::text, 'running'::text, 'paused'::text]))`),
	index("background_jobs_project_idx").using("btree", table.projectId.asc().nullsLast().op("timestamptz_ops"), table.createdAt.desc().nullsFirst().op("timestamptz_ops")),
	foreignKey({
			columns: [table.createdBy],
			foreignColumns: [users.id],
			name: "background_jobs_created_by_fkey"
		}).onDelete("set null"),
	foreignKey({
			columns: [table.projectId],
			foreignColumns: [projects.id],
			name: "background_jobs_project_id_fkey"
		}).onDelete("set null"),
	foreignKey({
			columns: [table.tenantId],
			foreignColumns: [tenants.id],
			name: "background_jobs_tenant_id_fkey"
		}).onDelete("cascade"),
	pgPolicy("tenant_isolation", { as: "permissive", for: "all", to: ["public"], using: sql`(tenant_id = studio.current_tenant_id())`, withCheck: sql`(tenant_id = studio.current_tenant_id())`  }),
	check("background_jobs_progress_check", sql`(progress >= 0) AND (progress <= 100)`),
	check("background_jobs_status_check", sql`status = ANY (ARRAY['queued'::text, 'running'::text, 'paused'::text, 'completed'::text, 'failed'::text])`),
]);

export const jobLogs = studio.table("job_logs", {
	id: bigint({ mode: "number" }).primaryKey().generatedAlwaysAsIdentity({ name: "studio.job_logs_id_seq", startWith: 1, increment: 1, minValue: 1, maxValue: 9223372036854775807, cache: 1 }),
	jobId: uuid("job_id").notNull(),
	tenantId: uuid("tenant_id").notNull(),
	level: text().default('info').notNull(),
	message: text().notNull(),
	at: timestamp({ withTimezone: true, mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	index("job_logs_job_idx").using("btree", table.jobId.asc().nullsLast().op("int8_ops"), table.id.asc().nullsLast().op("int8_ops")),
	foreignKey({
			columns: [table.jobId],
			foreignColumns: [backgroundJobs.id],
			name: "job_logs_job_id_fkey"
		}).onDelete("cascade"),
	foreignKey({
			columns: [table.tenantId],
			foreignColumns: [tenants.id],
			name: "job_logs_tenant_id_fkey"
		}).onDelete("cascade"),
	pgPolicy("tenant_isolation", { as: "permissive", for: "all", to: ["public"], using: sql`(tenant_id = studio.current_tenant_id())`, withCheck: sql`(tenant_id = studio.current_tenant_id())`  }),
	check("job_logs_level_check", sql`level = ANY (ARRAY['debug'::text, 'info'::text, 'warn'::text, 'error'::text])`),
]);

export const notifications = studio.table("notifications", {
	id: uuid().defaultRandom().primaryKey().notNull(),
	tenantId: uuid("tenant_id").notNull(),
	userId: uuid("user_id").notNull(),
	projectId: uuid("project_id"),
	type: text().default('info').notNull(),
	title: text().notNull(),
	message: text().default('').notNull(),
	actionLabel: text("action_label"),
	actionRoute: text("action_route"),
	payload: jsonb(),
	readAt: timestamp("read_at", { withTimezone: true, mode: 'string' }),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	index("notifications_unread_idx").using("btree", table.userId.asc().nullsLast().op("uuid_ops"), table.createdAt.desc().nullsFirst().op("uuid_ops")).where(sql`(read_at IS NULL)`),
	index("notifications_user_idx").using("btree", table.userId.asc().nullsLast().op("timestamptz_ops"), table.createdAt.desc().nullsFirst().op("timestamptz_ops")),
	foreignKey({
			columns: [table.projectId],
			foreignColumns: [projects.id],
			name: "notifications_project_id_fkey"
		}).onDelete("cascade"),
	foreignKey({
			columns: [table.tenantId],
			foreignColumns: [tenants.id],
			name: "notifications_tenant_id_fkey"
		}).onDelete("cascade"),
	foreignKey({
			columns: [table.userId],
			foreignColumns: [users.id],
			name: "notifications_user_id_fkey"
		}).onDelete("cascade"),
	pgPolicy("tenant_isolation", { as: "permissive", for: "all", to: ["public"], using: sql`(tenant_id = studio.current_tenant_id())`, withCheck: sql`(tenant_id = studio.current_tenant_id())`  }),
	check("notifications_type_check", sql`type = ANY (ARRAY['info'::text, 'success'::text, 'warning'::text, 'error'::text, 'ai'::text])`),
]);

export const auditEvents = studio.table("audit_events", {
	id: bigint({ mode: "number" }).primaryKey().generatedAlwaysAsIdentity({ name: "studio.audit_events_id_seq", startWith: 1, increment: 1, minValue: 1, maxValue: 9223372036854775807, cache: 1 }),
	tenantId: uuid("tenant_id").notNull(),
	actorId: uuid("actor_id"),
	action: text().notNull(),
	entityType: text("entity_type").notNull(),
	entityId: uuid("entity_id"),
	projectId: uuid("project_id"),
	diff: jsonb(),
	ip: inet(),
	at: timestamp({ withTimezone: true, mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	index("audit_events_entity_idx").using("btree", table.entityType.asc().nullsLast().op("text_ops"), table.entityId.asc().nullsLast().op("uuid_ops")),
	index("audit_events_tenant_idx").using("btree", table.tenantId.asc().nullsLast().op("uuid_ops"), table.at.desc().nullsFirst().op("uuid_ops")),
	foreignKey({
			columns: [table.actorId],
			foreignColumns: [users.id],
			name: "audit_events_actor_id_fkey"
		}).onDelete("set null"),
	foreignKey({
			columns: [table.tenantId],
			foreignColumns: [tenants.id],
			name: "audit_events_tenant_id_fkey"
		}).onDelete("cascade"),
	pgPolicy("tenant_isolation", { as: "permissive", for: "all", to: ["public"], using: sql`(tenant_id = studio.current_tenant_id())`, withCheck: sql`(tenant_id = studio.current_tenant_id())`  }),
]);

export const buddyItems = studio.table("buddy_items", {
	id: uuid().defaultRandom().primaryKey().notNull(),
	tenantId: uuid("tenant_id").notNull(),
	userId: uuid("user_id").notNull(),
	kind: text().notNull(),
	title: text().notNull(),
	notes: text(),
	priority: text().default('medium').notNull(),
	status: text().default('pending').notNull(),
	dueDate: date("due_date"),
	projectId: uuid("project_id"),
	stakeholder: text(),
	direction: text(),
	sourceKind: text("source_kind").default('manual').notNull(),
	sourceRef: uuid("source_ref"),
	snoozedUntil: timestamp("snoozed_until", { withTimezone: true, mode: 'string' }),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	completedAt: timestamp("completed_at", { withTimezone: true, mode: 'string' }),
}, (table) => [
	index("buddy_items_open_idx").using("btree", table.userId.asc().nullsLast().op("date_ops"), table.dueDate.asc().nullsLast().op("date_ops")).where(sql`(status = 'pending'::text)`),
	foreignKey({
			columns: [table.projectId],
			foreignColumns: [projects.id],
			name: "buddy_items_project_id_fkey"
		}).onDelete("set null"),
	foreignKey({
			columns: [table.tenantId],
			foreignColumns: [tenants.id],
			name: "buddy_items_tenant_id_fkey"
		}).onDelete("cascade"),
	foreignKey({
			columns: [table.userId],
			foreignColumns: [users.id],
			name: "buddy_items_user_id_fkey"
		}).onDelete("cascade"),
	pgPolicy("tenant_isolation", { as: "permissive", for: "all", to: ["public"], using: sql`(tenant_id = studio.current_tenant_id())`, withCheck: sql`(tenant_id = studio.current_tenant_id())`  }),
	check("buddy_items_check", sql`(status = 'completed'::text) = (completed_at IS NOT NULL)`),
	check("buddy_items_check1", sql`(direction IS NULL) OR (kind = 'commitment'::text)`),
	check("buddy_items_direction_check", sql`direction = ANY (ARRAY['i-owe'::text, 'owed-to-me'::text])`),
	check("buddy_items_kind_check", sql`kind = ANY (ARRAY['task'::text, 'commitment'::text, 'follow-up'::text, 'reminder'::text])`),
	check("buddy_items_priority_check", sql`priority = ANY (ARRAY['high'::text, 'medium'::text, 'low'::text])`),
	check("buddy_items_source_kind_check", sql`source_kind = ANY (ARRAY['capture'::text, 'meeting'::text, 'manual'::text, 'insight'::text, 'idea'::text])`),
	check("buddy_items_status_check", sql`status = ANY (ARRAY['pending'::text, 'completed'::text])`),
]);

export const buddyIdeas = studio.table("buddy_ideas", {
	id: uuid().defaultRandom().primaryKey().notNull(),
	tenantId: uuid("tenant_id").notNull(),
	userId: uuid("user_id").notNull(),
	kind: text().default('idea').notNull(),
	title: text().notNull(),
	body: text(),
	projectId: uuid("project_id"),
	tags: text().array().default([]).notNull(),
	status: text().default('new').notNull(),
	sourceKind: text("source_kind").default('manual').notNull(),
	sourceRef: uuid("source_ref"),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	index("buddy_ideas_user_idx").using("btree", table.userId.asc().nullsLast().op("timestamptz_ops"), table.createdAt.desc().nullsFirst().op("timestamptz_ops")),
	foreignKey({
			columns: [table.projectId],
			foreignColumns: [projects.id],
			name: "buddy_ideas_project_id_fkey"
		}).onDelete("set null"),
	foreignKey({
			columns: [table.tenantId],
			foreignColumns: [tenants.id],
			name: "buddy_ideas_tenant_id_fkey"
		}).onDelete("cascade"),
	foreignKey({
			columns: [table.userId],
			foreignColumns: [users.id],
			name: "buddy_ideas_user_id_fkey"
		}).onDelete("cascade"),
	pgPolicy("tenant_isolation", { as: "permissive", for: "all", to: ["public"], using: sql`(tenant_id = studio.current_tenant_id())`, withCheck: sql`(tenant_id = studio.current_tenant_id())`  }),
	check("buddy_ideas_kind_check", sql`kind = ANY (ARRAY['idea'::text, 'note'::text, 'feedback'::text])`),
	check("buddy_ideas_source_kind_check", sql`source_kind = ANY (ARRAY['capture'::text, 'meeting'::text, 'manual'::text, 'insight'::text, 'idea'::text])`),
	check("buddy_ideas_status_check", sql`status = ANY (ARRAY['new'::text, 'reviewed'::text, 'promoted'::text])`),
]);

export const buddyMessages = studio.table("buddy_messages", {
	id: uuid().defaultRandom().primaryKey().notNull(),
	tenantId: uuid("tenant_id").notNull(),
	userId: uuid("user_id").notNull(),
	role: text().notNull(),
	text: text().default('').notNull(),
	payload: jsonb().default({}).notNull(),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	index("buddy_messages_user_idx").using("btree", table.userId.asc().nullsLast().op("timestamptz_ops"), table.createdAt.asc().nullsLast().op("timestamptz_ops")),
	foreignKey({
			columns: [table.tenantId],
			foreignColumns: [tenants.id],
			name: "buddy_messages_tenant_id_fkey"
		}).onDelete("cascade"),
	foreignKey({
			columns: [table.userId],
			foreignColumns: [users.id],
			name: "buddy_messages_user_id_fkey"
		}).onDelete("cascade"),
	pgPolicy("tenant_isolation", { as: "permissive", for: "all", to: ["public"], using: sql`(tenant_id = studio.current_tenant_id())`, withCheck: sql`(tenant_id = studio.current_tenant_id())`  }),
	check("buddy_messages_role_check", sql`role = ANY (ARRAY['user'::text, 'buddy'::text])`),
]);

export const agentCatalog = studio.table("agent_catalog", {
	id: text().primaryKey().notNull(),
	name: text().notNull(),
	kind: char({ length: 1 }).notNull(),
	phaseId: text("phase_id").notNull(),
	summary: text().default('').notNull(),
	inputs: text().default('').notNull(),
	outputs: text().default('').notNull(),
	documentType: text("document_type"),
	details: jsonb().default({}).notNull(),
	enabled: boolean().default(true).notNull(),
	updatedAt: timestamp("updated_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	index("agent_catalog_phase_idx").using("btree", table.phaseId.asc().nullsLast().op("text_ops")),
	check("agent_catalog_kind_check", sql`kind = ANY (ARRAY['A'::bpchar, 'R'::bpchar, 'P'::bpchar, 'G'::bpchar, 'T'::bpchar, 'V'::bpchar, 'O'::bpchar, 'C'::bpchar])`),
]);

export const decisionDocuments = studio.table("decision_documents", {
	decisionId: uuid("decision_id").notNull(),
	documentId: uuid("document_id").notNull(),
	tenantId: uuid("tenant_id").notNull(),
}, (table) => [
	index("decision_documents_document_idx").using("btree", table.documentId.asc().nullsLast().op("uuid_ops")),
	foreignKey({
			columns: [table.decisionId],
			foreignColumns: [decisions.id],
			name: "decision_documents_decision_id_fkey"
		}).onDelete("cascade"),
	foreignKey({
			columns: [table.documentId],
			foreignColumns: [documents.id],
			name: "decision_documents_document_id_fkey"
		}).onDelete("cascade"),
	foreignKey({
			columns: [table.tenantId],
			foreignColumns: [tenants.id],
			name: "decision_documents_tenant_id_fkey"
		}).onDelete("cascade"),
	primaryKey({ columns: [table.decisionId, table.documentId], name: "decision_documents_pkey"}),
	pgPolicy("tenant_isolation", { as: "permissive", for: "all", to: ["public"], using: sql`(tenant_id = studio.current_tenant_id())`, withCheck: sql`(tenant_id = studio.current_tenant_id())`  }),
]);

export const teamMembers = studio.table("team_members", {
	teamId: uuid("team_id").notNull(),
	userId: uuid("user_id").notNull(),
	tenantId: uuid("tenant_id").notNull(),
	addedAt: timestamp("added_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	index("team_members_user_idx").using("btree", table.userId.asc().nullsLast().op("uuid_ops")),
	foreignKey({
			columns: [table.teamId],
			foreignColumns: [teams.id],
			name: "team_members_team_id_fkey"
		}).onDelete("cascade"),
	foreignKey({
			columns: [table.tenantId],
			foreignColumns: [tenants.id],
			name: "team_members_tenant_id_fkey"
		}).onDelete("cascade"),
	foreignKey({
			columns: [table.userId],
			foreignColumns: [users.id],
			name: "team_members_user_id_fkey"
		}).onDelete("cascade"),
	primaryKey({ columns: [table.teamId, table.userId], name: "team_members_pkey"}),
	pgPolicy("tenant_isolation", { as: "permissive", for: "all", to: ["public"], using: sql`(tenant_id = studio.current_tenant_id())`, withCheck: sql`(tenant_id = studio.current_tenant_id())`  }),
]);

export const projectPhaseTargets = studio.table("project_phase_targets", {
	projectId: uuid("project_id").notNull(),
	phase: text().notNull(),
	tenantId: uuid("tenant_id").notNull(),
	targetDate: date("target_date").notNull(),
}, (table) => [
	foreignKey({
			columns: [table.projectId],
			foreignColumns: [projectLifecycles.projectId],
			name: "project_phase_targets_project_id_fkey"
		}).onDelete("cascade"),
	foreignKey({
			columns: [table.tenantId],
			foreignColumns: [tenants.id],
			name: "project_phase_targets_tenant_id_fkey"
		}).onDelete("cascade"),
	primaryKey({ columns: [table.projectId, table.phase], name: "project_phase_targets_pkey"}),
	pgPolicy("tenant_isolation", { as: "permissive", for: "all", to: ["public"], using: sql`(tenant_id = studio.current_tenant_id())`, withCheck: sql`(tenant_id = studio.current_tenant_id())`  }),
	check("project_phase_targets_phase_check", sql`phase = ANY (ARRAY['discover'::text, 'define'::text, 'design'::text, 'build'::text, 'validate'::text, 'launch'::text, 'evaluate'::text])`),
]);

export const projectMembers = studio.table("project_members", {
	projectId: uuid("project_id").notNull(),
	userId: uuid("user_id").notNull(),
	tenantId: uuid("tenant_id").notNull(),
	role: text().default('editor').notNull(),
	addedAt: timestamp("added_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	index("project_members_user_idx").using("btree", table.userId.asc().nullsLast().op("uuid_ops")),
	foreignKey({
			columns: [table.projectId],
			foreignColumns: [projects.id],
			name: "project_members_project_id_fkey"
		}).onDelete("cascade"),
	foreignKey({
			columns: [table.tenantId],
			foreignColumns: [tenants.id],
			name: "project_members_tenant_id_fkey"
		}).onDelete("cascade"),
	foreignKey({
			columns: [table.userId],
			foreignColumns: [users.id],
			name: "project_members_user_id_fkey"
		}).onDelete("cascade"),
	primaryKey({ columns: [table.projectId, table.userId], name: "project_members_pkey"}),
	pgPolicy("tenant_isolation", { as: "permissive", for: "all", to: ["public"], using: sql`(tenant_id = studio.current_tenant_id())`, withCheck: sql`(tenant_id = studio.current_tenant_id())`  }),
	check("project_members_role_check", sql`role = ANY (ARRAY['owner'::text, 'editor'::text, 'viewer'::text])`),
]);

export const projectTeams = studio.table("project_teams", {
	projectId: uuid("project_id").notNull(),
	teamId: uuid("team_id").notNull(),
	tenantId: uuid("tenant_id").notNull(),
	role: text().default('editor').notNull(),
	addedAt: timestamp("added_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	index("project_teams_team_idx").using("btree", table.teamId.asc().nullsLast().op("uuid_ops")),
	foreignKey({
			columns: [table.projectId],
			foreignColumns: [projects.id],
			name: "project_teams_project_id_fkey"
		}).onDelete("cascade"),
	foreignKey({
			columns: [table.teamId],
			foreignColumns: [teams.id],
			name: "project_teams_team_id_fkey"
		}).onDelete("cascade"),
	foreignKey({
			columns: [table.tenantId],
			foreignColumns: [tenants.id],
			name: "project_teams_tenant_id_fkey"
		}).onDelete("cascade"),
	primaryKey({ columns: [table.projectId, table.teamId], name: "project_teams_pkey"}),
	pgPolicy("tenant_isolation", { as: "permissive", for: "all", to: ["public"], using: sql`(tenant_id = studio.current_tenant_id())`, withCheck: sql`(tenant_id = studio.current_tenant_id())`  }),
	check("project_teams_role_check", sql`role = ANY (ARRAY['editor'::text, 'viewer'::text])`),
]);

export const projectIntegrations = studio.table("project_integrations", {
	projectId: uuid("project_id").notNull(),
	connectionId: uuid("connection_id").notNull(),
	tenantId: uuid("tenant_id").notNull(),
	externalKey: text("external_key"),
	addedAt: timestamp("added_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	index("project_integrations_connection_idx").using("btree", table.connectionId.asc().nullsLast().op("uuid_ops")),
	foreignKey({
			columns: [table.connectionId],
			foreignColumns: [integrationConnections.id],
			name: "project_integrations_connection_id_fkey"
		}).onDelete("cascade"),
	foreignKey({
			columns: [table.projectId],
			foreignColumns: [projects.id],
			name: "project_integrations_project_id_fkey"
		}).onDelete("cascade"),
	foreignKey({
			columns: [table.tenantId],
			foreignColumns: [tenants.id],
			name: "project_integrations_tenant_id_fkey"
		}).onDelete("cascade"),
	primaryKey({ columns: [table.projectId, table.connectionId], name: "project_integrations_pkey"}),
	pgPolicy("tenant_isolation", { as: "permissive", for: "all", to: ["public"], using: sql`(tenant_id = studio.current_tenant_id())`, withCheck: sql`(tenant_id = studio.current_tenant_id())`  }),
]);

export const projectBriefAnswers = studio.table("project_brief_answers", {
	projectId: uuid("project_id").notNull(),
	questionId: text("question_id").notNull(),
	tenantId: uuid("tenant_id").notNull(),
	answer: text().default('').notNull(),
	answeredBy: uuid("answered_by"),
	answeredAt: timestamp("answered_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	foreignKey({
			columns: [table.answeredBy],
			foreignColumns: [users.id],
			name: "project_brief_answers_answered_by_fkey"
		}).onDelete("set null"),
	foreignKey({
			columns: [table.projectId],
			foreignColumns: [projects.id],
			name: "project_brief_answers_project_id_fkey"
		}).onDelete("cascade"),
	foreignKey({
			columns: [table.tenantId],
			foreignColumns: [tenants.id],
			name: "project_brief_answers_tenant_id_fkey"
		}).onDelete("cascade"),
	primaryKey({ columns: [table.projectId, table.questionId], name: "project_brief_answers_pkey"}),
	pgPolicy("tenant_isolation", { as: "permissive", for: "all", to: ["public"], using: sql`(tenant_id = studio.current_tenant_id())`, withCheck: sql`(tenant_id = studio.current_tenant_id())`  }),
	check("project_brief_answers_question_id_check", sql`question_id = ANY (ARRAY['problem'::text, 'audience'::text, 'outcome'::text, 'metric'::text, 'scope'::text, 'timeline'::text, 'constraints'::text])`),
]);

export const conversationMembers = studio.table("conversation_members", {
	conversationId: uuid("conversation_id").notNull(),
	userId: uuid("user_id").notNull(),
	tenantId: uuid("tenant_id").notNull(),
	state: text().notNull(),
	changedBy: uuid("changed_by"),
	changedAt: timestamp("changed_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	index("conversation_members_user_idx").using("btree", table.userId.asc().nullsLast().op("uuid_ops")).where(sql`(state = 'added'::text)`),
	foreignKey({
			columns: [table.changedBy],
			foreignColumns: [users.id],
			name: "conversation_members_changed_by_fkey"
		}).onDelete("set null"),
	foreignKey({
			columns: [table.conversationId],
			foreignColumns: [conversations.id],
			name: "conversation_members_conversation_id_fkey"
		}).onDelete("cascade"),
	foreignKey({
			columns: [table.tenantId],
			foreignColumns: [tenants.id],
			name: "conversation_members_tenant_id_fkey"
		}).onDelete("cascade"),
	foreignKey({
			columns: [table.userId],
			foreignColumns: [users.id],
			name: "conversation_members_user_id_fkey"
		}).onDelete("cascade"),
	primaryKey({ columns: [table.conversationId, table.userId], name: "conversation_members_pkey"}),
	pgPolicy("tenant_isolation", { as: "permissive", for: "all", to: ["public"], using: sql`(tenant_id = studio.current_tenant_id())`, withCheck: sql`(tenant_id = studio.current_tenant_id())`  }),
	check("conversation_members_state_check", sql`state = ANY (ARRAY['added'::text, 'excluded'::text])`),
]);

export const conversationTeams = studio.table("conversation_teams", {
	conversationId: uuid("conversation_id").notNull(),
	teamId: uuid("team_id").notNull(),
	tenantId: uuid("tenant_id").notNull(),
	state: text().notNull(),
	changedBy: uuid("changed_by"),
	changedAt: timestamp("changed_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	index("conversation_teams_team_idx").using("btree", table.teamId.asc().nullsLast().op("uuid_ops")),
	foreignKey({
			columns: [table.changedBy],
			foreignColumns: [users.id],
			name: "conversation_teams_changed_by_fkey"
		}).onDelete("set null"),
	foreignKey({
			columns: [table.conversationId],
			foreignColumns: [conversations.id],
			name: "conversation_teams_conversation_id_fkey"
		}).onDelete("cascade"),
	foreignKey({
			columns: [table.teamId],
			foreignColumns: [teams.id],
			name: "conversation_teams_team_id_fkey"
		}).onDelete("cascade"),
	foreignKey({
			columns: [table.tenantId],
			foreignColumns: [tenants.id],
			name: "conversation_teams_tenant_id_fkey"
		}).onDelete("cascade"),
	primaryKey({ columns: [table.conversationId, table.teamId], name: "conversation_teams_pkey"}),
	pgPolicy("tenant_isolation", { as: "permissive", for: "all", to: ["public"], using: sql`(tenant_id = studio.current_tenant_id())`, withCheck: sql`(tenant_id = studio.current_tenant_id())`  }),
	check("conversation_teams_state_check", sql`state = ANY (ARRAY['added'::text, 'excluded'::text])`),
]);

export const decisionApprovals = studio.table("decision_approvals", {
	decisionId: uuid("decision_id").notNull(),
	approverName: text("approver_name").notNull(),
	tenantId: uuid("tenant_id").notNull(),
	approverId: uuid("approver_id"),
	status: text().default('pending').notNull(),
	decidedAt: timestamp("decided_at", { withTimezone: true, mode: 'string' }),
}, (table) => [
	foreignKey({
			columns: [table.approverId],
			foreignColumns: [users.id],
			name: "decision_approvals_approver_id_fkey"
		}).onDelete("set null"),
	foreignKey({
			columns: [table.decisionId],
			foreignColumns: [decisions.id],
			name: "decision_approvals_decision_id_fkey"
		}).onDelete("cascade"),
	foreignKey({
			columns: [table.tenantId],
			foreignColumns: [tenants.id],
			name: "decision_approvals_tenant_id_fkey"
		}).onDelete("cascade"),
	primaryKey({ columns: [table.decisionId, table.approverName], name: "decision_approvals_pkey"}),
	pgPolicy("tenant_isolation", { as: "permissive", for: "all", to: ["public"], using: sql`(tenant_id = studio.current_tenant_id())`, withCheck: sql`(tenant_id = studio.current_tenant_id())`  }),
	check("decision_approvals_check", sql`(status = 'pending'::text) = (decided_at IS NULL)`),
	check("decision_approvals_status_check", sql`status = ANY (ARRAY['pending'::text, 'approved'::text, 'rejected'::text])`),
]);

export const buddyInsightStates = studio.table("buddy_insight_states", {
	userId: uuid("user_id").notNull(),
	insightKey: text("insight_key").notNull(),
	tenantId: uuid("tenant_id").notNull(),
	state: text().notNull(),
	snoozedUntil: timestamp("snoozed_until", { withTimezone: true, mode: 'string' }),
	updatedAt: timestamp("updated_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	foreignKey({
			columns: [table.tenantId],
			foreignColumns: [tenants.id],
			name: "buddy_insight_states_tenant_id_fkey"
		}).onDelete("cascade"),
	foreignKey({
			columns: [table.userId],
			foreignColumns: [users.id],
			name: "buddy_insight_states_user_id_fkey"
		}).onDelete("cascade"),
	primaryKey({ columns: [table.userId, table.insightKey], name: "buddy_insight_states_pkey"}),
	pgPolicy("tenant_isolation", { as: "permissive", for: "all", to: ["public"], using: sql`(tenant_id = studio.current_tenant_id())`, withCheck: sql`(tenant_id = studio.current_tenant_id())`  }),
	check("buddy_insight_states_check", sql`(state = 'snoozed'::text) = (snoozed_until IS NOT NULL)`),
	check("buddy_insight_states_state_check", sql`state = ANY (ARRAY['snoozed'::text, 'resolved'::text])`),
]);

export const documentVersions = studio.table("document_versions", {
	documentId: uuid("document_id").notNull(),
	version: integer().notNull(),
	tenantId: uuid("tenant_id").notNull(),
	content: text().notNull(),
	label: text().default('').notNull(),
	source: text().default('generated').notNull(),
	prompt: text(),
	createdBy: uuid("created_by"),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	foreignKey({
			columns: [table.createdBy],
			foreignColumns: [users.id],
			name: "document_versions_created_by_fkey"
		}).onDelete("set null"),
	foreignKey({
			columns: [table.documentId],
			foreignColumns: [documents.id],
			name: "document_versions_document_id_fkey"
		}).onDelete("cascade"),
	foreignKey({
			columns: [table.tenantId],
			foreignColumns: [tenants.id],
			name: "document_versions_tenant_id_fkey"
		}).onDelete("cascade"),
	primaryKey({ columns: [table.documentId, table.version], name: "document_versions_pkey"}),
	pgPolicy("tenant_isolation", { as: "permissive", for: "all", to: ["public"], using: sql`(tenant_id = studio.current_tenant_id())`, withCheck: sql`(tenant_id = studio.current_tenant_id())`  }),
	check("document_versions_source_check", sql`source = ANY (ARRAY['generated'::text, 'edited'::text, 'ai-refined'::text, 'restored'::text, 'imported'::text])`),
	check("document_versions_version_check", sql`version >= 1`),
]);
