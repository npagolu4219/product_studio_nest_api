// GENERATED from the product schema by `npm run db:pull` (drizzle-kit pull + scripts/db/sync-schema.mjs).
// Do not edit by hand: change the Liquibase scripts, reload the local DB, and pull again.
// Tables and sequences of the product schema.
/* eslint-disable */
import { pgSchema, index, bigserial, varchar, bigint, integer, text, timestamp, boolean, foreignKey, jsonb, unique } from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";

export const product = pgSchema("product");

export const acceptanceCriteriaSeq = product.sequence("acceptance_criteria_seq", {  startWith: "1", increment: "1", minValue: "1", maxValue: "9223372036854775807", cache: "1", cycle: false })
export const artifactAuditSeq = product.sequence("artifact_audit_seq", {  startWith: "1", increment: "1", minValue: "1", maxValue: "9223372036854775807", cache: "1", cycle: false })
export const capabilitySeq = product.sequence("capability_seq", {  startWith: "1", increment: "1", minValue: "1", maxValue: "9223372036854775807", cache: "1", cycle: false })
export const documentGenerationSeq = product.sequence("document_generation_seq", {  startWith: "1", increment: "1", minValue: "1", maxValue: "9223372036854775807", cache: "1", cycle: false })
export const epicSeq = product.sequence("epic_seq", {  startWith: "1", increment: "1", minValue: "1", maxValue: "9223372036854775807", cache: "1", cycle: false })
export const epicDependenciesSeq = product.sequence("epic_dependencies_seq", {  startWith: "1", increment: "1", minValue: "1", maxValue: "9223372036854775807", cache: "1", cycle: false })
export const epicGoalsSeq = product.sequence("epic_goals_seq", {  startWith: "1", increment: "1", minValue: "1", maxValue: "9223372036854775807", cache: "1", cycle: false })
export const epicSuccessMetricsSeq = product.sequence("epic_success_metrics_seq", {  startWith: "1", increment: "1", minValue: "1", maxValue: "9223372036854775807", cache: "1", cycle: false })
export const featureSeq = product.sequence("feature_seq", {  startWith: "1", increment: "1", minValue: "1", maxValue: "9223372036854775807", cache: "1", cycle: false })
export const featureDependenciesSeq = product.sequence("feature_dependencies_seq", {  startWith: "1", increment: "1", minValue: "1", maxValue: "9223372036854775807", cache: "1", cycle: false })
export const fieldMappingSeq = product.sequence("field_mapping_seq", {  startWith: "1", increment: "1", minValue: "1", maxValue: "9223372036854775807", cache: "1", cycle: false })
export const goalPlanArtifactAuditSeq = product.sequence("goal_plan_artifact_audit_seq", {  startWith: "1", increment: "1", minValue: "1", maxValue: "9223372036854775807", cache: "1", cycle: false })
export const goalPlanGenerationSeq = product.sequence("goal_plan_generation_seq", {  startWith: "1", increment: "1", minValue: "1", maxValue: "9223372036854775807", cache: "1", cycle: false })
export const goalPlanGoalSeq = product.sequence("goal_plan_goal_seq", {  startWith: "1", increment: "1", minValue: "1", maxValue: "9223372036854775807", cache: "1", cycle: false })
export const goalPlanKeyResultSeq = product.sequence("goal_plan_key_result_seq", {  startWith: "1", increment: "1", minValue: "1", maxValue: "9223372036854775807", cache: "1", cycle: false })
export const goalPlanObjectiveSeq = product.sequence("goal_plan_objective_seq", {  startWith: "1", increment: "1", minValue: "1", maxValue: "9223372036854775807", cache: "1", cycle: false })
export const ideaSeq = product.sequence("idea_seq", {  startWith: "1", increment: "1", minValue: "1", maxValue: "9223372036854775807", cache: "1", cycle: false })
export const ideationArtifactAuditSeq = product.sequence("ideation_artifact_audit_seq", {  startWith: "1", increment: "1", minValue: "1", maxValue: "9223372036854775807", cache: "1", cycle: false })
export const ideationDocGenerationSeq = product.sequence("ideation_doc_generation_seq", {  startWith: "1", increment: "1", minValue: "1", maxValue: "9223372036854775807", cache: "1", cycle: false })
export const marketResearchAuditSeq = product.sequence("market_research_audit_seq", {  startWith: "1", increment: "1", minValue: "1", maxValue: "9223372036854775807", cache: "1", cycle: false })
export const marketResearchDocGenerationSeq = product.sequence("market_research_doc_generation_seq", {  startWith: "1", increment: "1", minValue: "1", maxValue: "9223372036854775807", cache: "1", cycle: false })
export const mrArtifactAuditSeq = product.sequence("mr_artifact_audit_seq", {  startWith: "1", increment: "1", minValue: "1", maxValue: "9223372036854775807", cache: "1", cycle: false })
export const mrDocGenerationSeq = product.sequence("mr_doc_generation_seq", {  startWith: "1", increment: "1", minValue: "1", maxValue: "9223372036854775807", cache: "1", cycle: false })
export const prdAcceptanceCriteriaSeq = product.sequence("prd_acceptance_criteria_seq", {  startWith: "1", increment: "1", minValue: "1", maxValue: "9223372036854775807", cache: "1", cycle: false })
export const prdArtifactAuditSeq = product.sequence("prd_artifact_audit_seq", {  startWith: "1", increment: "1", minValue: "1", maxValue: "9223372036854775807", cache: "1", cycle: false })
export const prdDependencyRiskSeq = product.sequence("prd_dependency_risk_seq", {  startWith: "1", increment: "1", minValue: "1", maxValue: "9223372036854775807", cache: "1", cycle: false })
export const prdDocGenerationSeq = product.sequence("prd_doc_generation_seq", {  startWith: "1", increment: "1", minValue: "1", maxValue: "9223372036854775807", cache: "1", cycle: false })
export const prdFunctionalReqSeq = product.sequence("prd_functional_req_seq", {  startWith: "1", increment: "1", minValue: "1", maxValue: "9223372036854775807", cache: "1", cycle: false })
export const prdNonFunctionalReqSeq = product.sequence("prd_non_functional_req_seq", {  startWith: "1", increment: "1", minValue: "1", maxValue: "9223372036854775807", cache: "1", cycle: false })
export const prdPersonaSeq = product.sequence("prd_persona_seq", {  startWith: "1", increment: "1", minValue: "1", maxValue: "9223372036854775807", cache: "1", cycle: false })
export const prdProblemStatementSeq = product.sequence("prd_problem_statement_seq", {  startWith: "1", increment: "1", minValue: "1", maxValue: "9223372036854775807", cache: "1", cycle: false })
export const prdScopeSeq = product.sequence("prd_scope_seq", {  startWith: "1", increment: "1", minValue: "1", maxValue: "9223372036854775807", cache: "1", cycle: false })
export const prdSolutionSeq = product.sequence("prd_solution_seq", {  startWith: "1", increment: "1", minValue: "1", maxValue: "9223372036854775807", cache: "1", cycle: false })
export const prdSuccessMetricSeq = product.sequence("prd_success_metric_seq", {  startWith: "1", increment: "1", minValue: "1", maxValue: "9223372036854775807", cache: "1", cycle: false })
export const prdUserStorySeq = product.sequence("prd_user_story_seq", {  startWith: "1", increment: "1", minValue: "1", maxValue: "9223372036854775807", cache: "1", cycle: false })
export const scopeArtifactAuditSeq = product.sequence("scope_artifact_audit_seq", {  startWith: "1", increment: "1", minValue: "1", maxValue: "9223372036854775807", cache: "1", cycle: false })
export const scopeAssumptionSeq = product.sequence("scope_assumption_seq", {  startWith: "1", increment: "1", minValue: "1", maxValue: "9223372036854775807", cache: "1", cycle: false })
export const scopeConstraintSeq = product.sequence("scope_constraint_seq", {  startWith: "1", increment: "1", minValue: "1", maxValue: "9223372036854775807", cache: "1", cycle: false })
export const scopeDefinitionSeq = product.sequence("scope_definition_seq", {  startWith: "1", increment: "1", minValue: "1", maxValue: "9223372036854775807", cache: "1", cycle: false })
export const scopeDeliverableSeq = product.sequence("scope_deliverable_seq", {  startWith: "1", increment: "1", minValue: "1", maxValue: "9223372036854775807", cache: "1", cycle: false })
export const scopeItemSeq = product.sequence("scope_item_seq", {  startWith: "1", increment: "1", minValue: "1", maxValue: "9223372036854775807", cache: "1", cycle: false })
export const systemApiSeq = product.sequence("system_api_seq", {  startWith: "1", increment: "1", minValue: "1", maxValue: "9223372036854775807", cache: "1", cycle: false })
export const systemSeq = product.sequence("system_seq", {  startWith: "1", increment: "1", minValue: "1", maxValue: "9223372036854775807", cache: "1", cycle: false })
export const teamCapabilitySeq = product.sequence("team_capability_seq", {  startWith: "1", increment: "1", minValue: "1", maxValue: "9223372036854775807", cache: "1", cycle: false })
export const teamConfiguratorSeq = product.sequence("team_configurator_seq", {  startWith: "1", increment: "1", minValue: "1", maxValue: "9223372036854775807", cache: "1", cycle: false })
export const teamMappingSeq = product.sequence("team_mapping_seq", {  startWith: "1", increment: "1", minValue: "1", maxValue: "9223372036854775807", cache: "1", cycle: false })
export const teamSeq = product.sequence("team_seq", {  startWith: "1", increment: "1", minValue: "1", maxValue: "9223372036854775807", cache: "1", cycle: false })
export const teamSystemApiSeq = product.sequence("team_system_api_seq", {  startWith: "1", increment: "1", minValue: "1", maxValue: "9223372036854775807", cache: "1", cycle: false })
export const teamcapabilitySeq = product.sequence("teamcapability_seq", {  startWith: "1", increment: "1", minValue: "1", maxValue: "9223372036854775807", cache: "1", cycle: false })
export const teamsystemSeq = product.sequence("teamsystem_seq", {  startWith: "1", increment: "1", minValue: "1", maxValue: "9223372036854775807", cache: "1", cycle: false })
export const userStorySeq = product.sequence("user_story_seq", {  startWith: "1", increment: "1", minValue: "1", maxValue: "9223372036854775807", cache: "1", cycle: false })
export const userTeamSeq = product.sequence("user_team_seq", {  startWith: "1", increment: "1", minValue: "1", maxValue: "9223372036854775807", cache: "1", cycle: false })
export const competitiveAnalysisDocGenerationSeq = product.sequence("competitive_analysis_doc_generation_seq", {  startWith: "1", increment: "1", minValue: "1", maxValue: "9223372036854775807", cache: "1", cycle: false })
export const competitiveAnalysisAuditSeq = product.sequence("competitive_analysis_audit_seq", {  startWith: "1", increment: "1", minValue: "1", maxValue: "9223372036854775807", cache: "1", cycle: false })

export const artifactAudit = product.table("artifact_audit", {
	id: bigserial({ mode: "number" }).primaryKey().notNull(),
	artifactType: varchar("artifact_type", { length: 20 }).notNull(),
	artifactId: bigint("artifact_id", { mode: "number" }).notNull(),
	version: integer().notNull(),
	revisionData: text("revision_data").notNull(),
	createdBy: varchar("created_by", { length: 100 }).notNull(),
	createdAt: timestamp("created_at", { mode: 'string' }).default(sql`CURRENT_TIMESTAMP`).notNull(),
	executionId: varchar("execution_id", { length: 255 }),
}, (table) => [
	index("idx_art_audit_lookup").using("btree", table.artifactType.asc().nullsLast().op("int8_ops"), table.artifactId.asc().nullsLast().op("int8_ops")),
]);

export const documentGeneration = product.table("document_generation", {
	id: bigint({ mode: "number" }).default(sql`nextval('product.document_generation_seq'::regclass)`).primaryKey().notNull(),
	prompt: text().notNull(),
	type: varchar({ length: 50 }).notNull(),
	fullJson: text("full_json").notNull(),
	toolType: varchar("tool_type", { length: 100 }),
	teamRecommendation: boolean("team_recommendation").default(false),
	createdBy: varchar("created_by", { length: 100 }).notNull(),
	createdAt: timestamp("created_at", { mode: 'string' }).default(sql`CURRENT_TIMESTAMP`).notNull(),
	modifiedBy: varchar("modified_by", { length: 100 }),
	modifiedAt: timestamp("modified_at", { mode: 'string' }),
	isDeleted: boolean("is_deleted").default(false).notNull(),
	files: text(),
	executionId: varchar("execution_id", { length: 255 }),
	knowledgebase: text(),
}, (table) => [
	index("idx_doc_gen_is_deleted").using("btree", table.isDeleted.asc().nullsLast().op("bool_ops")),
	index("idx_doc_gen_type").using("btree", table.type.asc().nullsLast().op("text_ops")),
]);

export const epicGoals = product.table("epic_goals", {
	id: bigint({ mode: "number" }).default(sql`nextval('product.epic_goals_seq'::regclass)`).primaryKey().notNull(),
	epicId: bigint("epic_id", { mode: "number" }).notNull(),
	goal: text().notNull(),
	createdBy: varchar("created_by", { length: 100 }).notNull(),
	createdAt: timestamp("created_at", { mode: 'string' }).default(sql`CURRENT_TIMESTAMP`).notNull(),
	modifiedBy: varchar("modified_by", { length: 100 }),
	modifiedAt: timestamp("modified_at", { mode: 'string' }),
	isDeleted: boolean("is_deleted").default(false).notNull(),
}, (table) => [
	foreignKey({
			columns: [table.epicId],
			foreignColumns: [epic.id],
			name: "fk_epic_goal"
		}).onDelete("cascade"),
]);

export const epicSuccessMetrics = product.table("epic_success_metrics", {
	id: bigint({ mode: "number" }).primaryKey().notNull(),
	createdAt: timestamp("created_at", { precision: 6, mode: 'string' }).notNull(),
	createdBy: varchar("created_by", { length: 100 }).notNull(),
	isDeleted: boolean("is_deleted").notNull(),
	modifiedAt: timestamp("modified_at", { precision: 6, mode: 'string' }),
	modifiedBy: varchar("modified_by", { length: 100 }),
	metric: text().notNull(),
	epicId: bigint("epic_id", { mode: "number" }).notNull(),
}, (table) => [
	foreignKey({
			columns: [table.epicId],
			foreignColumns: [epic.id],
			name: "fk_epic_success_metric"
		}),
]);

export const feature = product.table("feature", {
	id: bigint({ mode: "number" }).default(sql`nextval('product.feature_seq'::regclass)`).primaryKey().notNull(),
	epicId: bigint("epic_id", { mode: "number" }),
	documentGenerationId: bigint("document_generation_id", { mode: "number" }),
	logicalId: varchar("logical_id", { length: 50 }),
	title: varchar({ length: 500 }).notNull(),
	featureType: varchar("feature_type", { length: 100 }),
	purpose: text(),
	summary: text(),
	businessValue: text("business_value"),
	functionalRequirements: text("functional_requirements"),
	nonFunctionalRequirements: text("non_functional_requirements"),
	dependenciesText: text("dependencies_text"),
	assumptions: text(),
	createdBy: varchar("created_by", { length: 100 }).notNull(),
	createdAt: timestamp("created_at", { mode: 'string' }).default(sql`CURRENT_TIMESTAMP`).notNull(),
	modifiedBy: varchar("modified_by", { length: 100 }),
	modifiedAt: timestamp("modified_at", { mode: 'string' }),
	isDeleted: boolean("is_deleted").default(false).notNull(),
	jiraId: varchar("jira_id", { length: 50 }),
	jiraLink: varchar("jira_link", { length: 1000 }),
	adoId: varchar("ado_id", { length: 255 }),
	adoLink: varchar("ado_link", { length: 500 }),
}, (table) => [
	foreignKey({
			columns: [table.epicId],
			foreignColumns: [epic.id],
			name: "fk_feature_epic"
		}).onDelete("set null"),
	foreignKey({
			columns: [table.documentGenerationId],
			foreignColumns: [documentGeneration.id],
			name: "fkg9rr86vgdnalehukuipdb0w0v"
		}),
]);

export const acceptanceCriteria = product.table("acceptance_criteria", {
	id: bigint({ mode: "number" }).default(sql`nextval('product.acceptance_criteria_seq'::regclass)`).primaryKey().notNull(),
	featureId: bigint("feature_id", { mode: "number" }),
	storyId: bigint("story_id", { mode: "number" }),
	scenario: text(),
	givenValue: text("given_value"),
	whenValue: text("when_value"),
	thenValue: text("then_value"),
	createdBy: varchar("created_by", { length: 100 }).notNull(),
	createdAt: timestamp("created_at", { mode: 'string' }).default(sql`CURRENT_TIMESTAMP`).notNull(),
	modifiedBy: varchar("modified_by", { length: 100 }),
	modifiedAt: timestamp("modified_at", { mode: 'string' }),
	isDeleted: boolean("is_deleted").default(false).notNull(),
}, (table) => [
	index("idx_acceptance_feature").using("btree", table.featureId.asc().nullsLast().op("int8_ops")),
	index("idx_acceptance_story").using("btree", table.storyId.asc().nullsLast().op("int8_ops")),
	foreignKey({
			columns: [table.storyId],
			foreignColumns: [userStory.id],
			name: "fkafv332yoxx7ts3ja9uk4ne40g"
		}),
	foreignKey({
			columns: [table.featureId],
			foreignColumns: [feature.id],
			name: "fkh8njnamlmd5o7lbn2wwxjnjl6"
		}),
]);

export const fieldMapping = product.table("field_mapping", {
	id: bigint({ mode: "number" }).primaryKey().notNull(),
	provider: varchar({ length: 50 }).notNull(),
	instanceUrl: varchar("instance_url", { length: 500 }).notNull(),
	mappingJson: text("mapping_json").notNull(),
	createdBy: varchar("created_by", { length: 100 }).notNull(),
	createdAt: timestamp("created_at", { mode: 'string' }).notNull(),
	modifiedBy: varchar("modified_by", { length: 100 }),
	modifiedAt: timestamp("modified_at", { mode: 'string' }),
}, (table) => [
	index("idx_field_mapping_lookup").using("btree", table.provider.asc().nullsLast().op("text_ops"), table.instanceUrl.asc().nullsLast().op("text_ops"), table.createdBy.asc().nullsLast().op("text_ops")),
]);

export const epic = product.table("epic", {
	id: bigint({ mode: "number" }).default(sql`nextval('product.epic_seq'::regclass)`).primaryKey().notNull(),
	documentGenerationId: bigint("document_generation_id", { mode: "number" }),
	logicalId: varchar("logical_id", { length: 50 }),
	title: varchar({ length: 500 }).notNull(),
	vision: text(),
	risksAndDependencies: text("risks_and_dependencies"),
	executionOrder: integer("execution_order"),
	createdBy: varchar("created_by", { length: 100 }).notNull(),
	createdAt: timestamp("created_at", { mode: 'string' }).default(sql`CURRENT_TIMESTAMP`).notNull(),
	modifiedBy: varchar("modified_by", { length: 100 }),
	modifiedAt: timestamp("modified_at", { mode: 'string' }),
	isDeleted: boolean("is_deleted").default(false).notNull(),
	jiraId: varchar("jira_id", { length: 50 }),
	jiraLink: varchar("jira_link", { length: 1000 }),
	adoId: varchar("ado_id", { length: 255 }),
	adoLink: varchar("ado_link", { length: 500 }),
}, (table) => [
	index("idx_epic_doc_id").using("btree", table.documentGenerationId.asc().nullsLast().op("int8_ops")),
	foreignKey({
			columns: [table.documentGenerationId],
			foreignColumns: [documentGeneration.id],
			name: "fk_epic_document"
		}).onDelete("set null"),
]);

export const featureDependencies = product.table("feature_dependencies", {
	id: bigint({ mode: "number" }).default(sql`nextval('product.feature_dependencies_seq'::regclass)`).primaryKey().notNull(),
	featureId: bigint("feature_id", { mode: "number" }).notNull(),
	dependsOnFeatureLogicalId: varchar("depends_on_feature_logical_id", { length: 50 }).notNull(),
	createdBy: varchar("created_by", { length: 100 }).notNull(),
	createdAt: timestamp("created_at", { mode: 'string' }).default(sql`CURRENT_TIMESTAMP`).notNull(),
	modifiedBy: varchar("modified_by", { length: 100 }),
	modifiedAt: timestamp("modified_at", { mode: 'string' }),
	isDeleted: boolean("is_deleted").default(false).notNull(),
}, (table) => [
	foreignKey({
			columns: [table.featureId],
			foreignColumns: [feature.id],
			name: "fk_feature_dependency"
		}).onDelete("cascade"),
]);

export const goalPlanKeyResult = product.table("goal_plan_key_result", {
	id: bigint({ mode: "number" }).default(sql`nextval('product.goal_plan_key_result_seq'::regclass)`).primaryKey().notNull(),
	goalPlanGenerationId: bigint("goal_plan_generation_id", { mode: "number" }).notNull(),
	goalPlanObjectiveId: bigint("goal_plan_objective_id", { mode: "number" }).notNull(),
	fullJson: text("full_json"),
	createdBy: varchar("created_by", { length: 100 }).notNull(),
	createdAt: timestamp("created_at", { mode: 'string' }).notNull(),
	modifiedBy: varchar("modified_by", { length: 100 }),
	modifiedAt: timestamp("modified_at", { mode: 'string' }),
	isDeleted: boolean("is_deleted").default(false).notNull(),
}, (table) => [
	index("idx_goal_plan_key_result_gen_id").using("btree", table.goalPlanGenerationId.asc().nullsLast().op("int8_ops")),
	index("idx_goal_plan_key_result_obj_id").using("btree", table.goalPlanObjectiveId.asc().nullsLast().op("int8_ops")),
	foreignKey({
			columns: [table.goalPlanGenerationId],
			foreignColumns: [goalPlanGeneration.id],
			name: "goal_plan_key_result_goal_plan_generation_id_fkey"
		}),
	foreignKey({
			columns: [table.goalPlanObjectiveId],
			foreignColumns: [goalPlanObjective.id],
			name: "goal_plan_key_result_goal_plan_objective_id_fkey"
		}),
]);

export const goalPlanArtifactAudit = product.table("goal_plan_artifact_audit", {
	id: bigint({ mode: "number" }).default(sql`nextval('product.goal_plan_artifact_audit_seq'::regclass)`).primaryKey().notNull(),
	artifactType: varchar("artifact_type", { length: 50 }).notNull(),
	artifactId: bigint("artifact_id", { mode: "number" }).notNull(),
	version: integer().notNull(),
	revisionData: text("revision_data").notNull(),
	createdBy: varchar("created_by", { length: 100 }).notNull(),
	createdAt: timestamp("created_at", { mode: 'string' }).notNull(),
	executionId: varchar("execution_id", { length: 255 }),
}, (table) => [
	index("idx_goal_plan_audit_type_id").using("btree", table.artifactType.asc().nullsLast().op("int8_ops"), table.artifactId.asc().nullsLast().op("int8_ops")),
]);

export const goalPlanGeneration = product.table("goal_plan_generation", {
	id: bigint({ mode: "number" }).default(sql`nextval('product.goal_plan_generation_seq'::regclass)`).primaryKey().notNull(),
	prompt: text(),
	title: varchar({ length: 500 }),
	fullJson: text("full_json"),
	startDate: varchar("start_date", { length: 100 }),
	endDate: varchar("end_date", { length: 100 }),
	businessObjective: text("business_objective"),
	strategicContext: text("strategic_context"),
	metricsMeasurement: text("metrics_measurement"),
	teamContext: text("team_context"),
	fileName: text("file_name"),
	userEmail: varchar("user_email", { length: 255 }),
	createdBy: varchar("created_by", { length: 100 }).notNull(),
	createdAt: timestamp("created_at", { mode: 'string' }).notNull(),
	modifiedBy: varchar("modified_by", { length: 100 }),
	modifiedAt: timestamp("modified_at", { mode: 'string' }),
	isDeleted: boolean("is_deleted").default(false).notNull(),
	executionId: varchar("execution_id", { length: 255 }),
}, (table) => [
	index("idx_goal_plan_generation_user").using("btree", table.userEmail.asc().nullsLast().op("text_ops")),
]);

export const ideationArtifactAudit = product.table("ideation_artifact_audit", {
	id: bigint({ mode: "number" }).default(sql`nextval('product.ideation_artifact_audit_seq'::regclass)`).primaryKey().notNull(),
	artifactType: varchar("artifact_type", { length: 50 }),
	artifactId: bigint("artifact_id", { mode: "number" }),
	version: integer(),
	revisionData: jsonb("revision_data"),
	createdBy: varchar("created_by", { length: 255 }),
	createdAt: timestamp("created_at", { mode: 'string' }).defaultNow().notNull(),
	executionId: varchar("execution_id", { length: 255 }),
}, (table) => [
	index("idx_ideation_audit_type_id").using("btree", table.artifactType.asc().nullsLast().op("int8_ops"), table.artifactId.asc().nullsLast().op("int8_ops")),
]);

export const goalPlanObjective = product.table("goal_plan_objective", {
	id: bigint({ mode: "number" }).default(sql`nextval('product.goal_plan_objective_seq'::regclass)`).primaryKey().notNull(),
	goalPlanGenerationId: bigint("goal_plan_generation_id", { mode: "number" }).notNull(),
	fullJson: text("full_json"),
	createdBy: varchar("created_by", { length: 100 }).notNull(),
	createdAt: timestamp("created_at", { mode: 'string' }).notNull(),
	modifiedBy: varchar("modified_by", { length: 100 }),
	modifiedAt: timestamp("modified_at", { mode: 'string' }),
	isDeleted: boolean("is_deleted").default(false).notNull(),
}, (table) => [
	index("idx_goal_plan_objective_gen_id").using("btree", table.goalPlanGenerationId.asc().nullsLast().op("int8_ops")),
	foreignKey({
			columns: [table.goalPlanGenerationId],
			foreignColumns: [goalPlanGeneration.id],
			name: "goal_plan_objective_goal_plan_generation_id_fkey"
		}),
]);

export const ideationDocGeneration = product.table("ideation_doc_generation", {
	id: bigint({ mode: "number" }).default(sql`nextval('product.ideation_doc_generation_seq'::regclass)`).primaryKey().notNull(),
	problemStatement: text("problem_statement"),
	constraints: text(),
	goals: text(),
	researchInsights: text("research_insights"),
	fileName: text("file_name"),
	fullJson: jsonb("full_json"),
	executionId: varchar("execution_id", { length: 255 }),
	userEmail: varchar("user_email", { length: 255 }),
	createdBy: varchar("created_by", { length: 100 }).notNull(),
	createdAt: timestamp("created_at", { mode: 'string' }).notNull(),
	modifiedBy: varchar("modified_by", { length: 100 }),
	modifiedAt: timestamp("modified_at", { mode: 'string' }),
	isDeleted: boolean("is_deleted").default(false).notNull(),
}, (table) => [
	index("idx_ideation_doc_gen_execution").using("btree", table.executionId.asc().nullsLast().op("text_ops")),
	index("idx_ideation_doc_gen_user").using("btree", table.userEmail.asc().nullsLast().op("text_ops")),
]);

export const marketResearchDocGeneration = product.table("market_research_doc_generation", {
	id: bigint({ mode: "number" }).default(sql`nextval('product.market_research_doc_generation_seq'::regclass)`).primaryKey().notNull(),
	problemArea: text("problem_area"),
	industryContext: varchar("industry_context", { length: 255 }),
	focusAreas: text("focus_areas"),
	fullJson: jsonb("full_json"),
	userEmail: varchar("user_email", { length: 255 }),
	isDeleted: boolean("is_deleted").default(false).notNull(),
	createdAt: timestamp("created_at", { mode: 'string' }).default(sql`CURRENT_TIMESTAMP`).notNull(),
	updatedAt: timestamp("updated_at", { mode: 'string' }),
	workflowExecutionId: varchar("workflow_execution_id", { length: 255 }),
}, (table) => [
	index("idx_market_research_doc_user").using("btree", table.userEmail.asc().nullsLast().op("text_ops")),
]);

export const prdPersona = product.table("prd_persona", {
	id: bigint({ mode: "number" }).primaryKey().notNull(),
	createdAt: timestamp("created_at", { precision: 6, mode: 'string' }).notNull(),
	createdBy: varchar("created_by", { length: 100 }).notNull(),
	isDeleted: boolean("is_deleted").notNull(),
	modifiedAt: timestamp("modified_at", { precision: 6, mode: 'string' }),
	modifiedBy: varchar("modified_by", { length: 100 }),
	fullJson: text("full_json"),
	prdDocGenerationId: bigint("prd_doc_generation_id", { mode: "number" }).notNull(),
}, (table) => [
	foreignKey({
			columns: [table.prdDocGenerationId],
			foreignColumns: [prdDocGeneration.id],
			name: "fk7v2t3doacsgwlpptuxouppkao"
		}),
]);

export const prdDocGeneration = product.table("prd_doc_generation", {
	id: bigint({ mode: "number" }).primaryKey().notNull(),
	createdAt: timestamp("created_at", { precision: 6, mode: 'string' }).notNull(),
	createdBy: varchar("created_by", { length: 100 }).notNull(),
	isDeleted: boolean("is_deleted").notNull(),
	modifiedAt: timestamp("modified_at", { precision: 6, mode: 'string' }),
	modifiedBy: varchar("modified_by", { length: 100 }),
	fullJson: text("full_json"),
	prompt: text(),
	title: varchar({ length: 255 }),
	userEmail: varchar("user_email", { length: 255 }),
	fileName: text("file_name"),
	industry: varchar({ length: 255 }),
	primaryGoal: varchar("primary_goal", { length: 255 }),
	target: varchar({ length: 255 }),
	executionId: varchar("execution_id", { length: 255 }),
	jiraId: varchar("jira_id", { length: 255 }),
	jiraLink: varchar("jira_link", { length: 1000 }),
	adoId: varchar("ado_id", { length: 255 }),
	adoLink: varchar("ado_link", { length: 1000 }),
	knowledgebase: text(),
});

export const marketResearchAudit = product.table("market_research_audit", {
	id: bigint({ mode: "number" }).default(sql`nextval('product.market_research_audit_seq'::regclass)`).primaryKey().notNull(),
	marketResearchType: varchar("market_research_type", { length: 50 }),
	marketResearchDocId: bigint("market_research_doc_id", { mode: "number" }),
	version: integer(),
	revisionData: jsonb("revision_data"),
	createdBy: varchar("created_by", { length: 255 }),
	createdAt: timestamp("created_at", { mode: 'string' }).default(sql`CURRENT_TIMESTAMP`).notNull(),
	executionId: varchar("execution_id", { length: 255 }),
}, (table) => [
	index("idx_market_research_audit_doc_id").using("btree", table.marketResearchDocId.asc().nullsLast().op("int8_ops")),
]);

export const prdAcceptanceCriteria = product.table("prd_acceptance_criteria", {
	id: bigint({ mode: "number" }).primaryKey().notNull(),
	createdAt: timestamp("created_at", { precision: 6, mode: 'string' }).notNull(),
	createdBy: varchar("created_by", { length: 100 }).notNull(),
	isDeleted: boolean("is_deleted").notNull(),
	modifiedAt: timestamp("modified_at", { precision: 6, mode: 'string' }),
	modifiedBy: varchar("modified_by", { length: 100 }),
	fullJson: text("full_json"),
	prdDocGenerationId: bigint("prd_doc_generation_id", { mode: "number" }).notNull(),
}, (table) => [
	foreignKey({
			columns: [table.prdDocGenerationId],
			foreignColumns: [prdDocGeneration.id],
			name: "fk7omln36ddd6mthaaugh8nmt7k"
		}),
]);

export const prdNonFunctionalRequirement = product.table("prd_non_functional_requirement", {
	id: bigint({ mode: "number" }).primaryKey().notNull(),
	createdAt: timestamp("created_at", { precision: 6, mode: 'string' }).notNull(),
	createdBy: varchar("created_by", { length: 100 }).notNull(),
	isDeleted: boolean("is_deleted").notNull(),
	modifiedAt: timestamp("modified_at", { precision: 6, mode: 'string' }),
	modifiedBy: varchar("modified_by", { length: 100 }),
	fullJson: text("full_json"),
	prdDocGenerationId: bigint("prd_doc_generation_id", { mode: "number" }).notNull(),
}, (table) => [
	foreignKey({
			columns: [table.prdDocGenerationId],
			foreignColumns: [prdDocGeneration.id],
			name: "fkn1pro1kntnbq6a1t75c1c27pa"
		}),
]);

export const prdDependencyRisk = product.table("prd_dependency_risk", {
	id: bigint({ mode: "number" }).primaryKey().notNull(),
	createdAt: timestamp("created_at", { precision: 6, mode: 'string' }).notNull(),
	createdBy: varchar("created_by", { length: 100 }).notNull(),
	isDeleted: boolean("is_deleted").notNull(),
	modifiedAt: timestamp("modified_at", { precision: 6, mode: 'string' }),
	modifiedBy: varchar("modified_by", { length: 100 }),
	fullJson: text("full_json"),
	prdDocGenerationId: bigint("prd_doc_generation_id", { mode: "number" }).notNull(),
}, (table) => [
	foreignKey({
			columns: [table.prdDocGenerationId],
			foreignColumns: [prdDocGeneration.id],
			name: "fkqqmu5n2porcof6arjb1a7ohed"
		}),
]);

export const prdFunctionalRequirement = product.table("prd_functional_requirement", {
	id: bigint({ mode: "number" }).primaryKey().notNull(),
	createdAt: timestamp("created_at", { precision: 6, mode: 'string' }).notNull(),
	createdBy: varchar("created_by", { length: 100 }).notNull(),
	isDeleted: boolean("is_deleted").notNull(),
	modifiedAt: timestamp("modified_at", { precision: 6, mode: 'string' }),
	modifiedBy: varchar("modified_by", { length: 100 }),
	fullJson: text("full_json"),
	prdDocGenerationId: bigint("prd_doc_generation_id", { mode: "number" }).notNull(),
}, (table) => [
	foreignKey({
			columns: [table.prdDocGenerationId],
			foreignColumns: [prdDocGeneration.id],
			name: "fkm9j7l2kc5yy8t6kb7xn1whv1j"
		}),
]);

export const prdArtifactAudit = product.table("prd_artifact_audit", {
	id: bigint({ mode: "number" }).primaryKey().notNull(),
	artifactId: bigint("artifact_id", { mode: "number" }).notNull(),
	artifactType: varchar("artifact_type", { length: 50 }).notNull(),
	createdAt: timestamp("created_at", { precision: 6, mode: 'string' }).notNull(),
	createdBy: varchar("created_by", { length: 100 }).notNull(),
	revisionData: text("revision_data").notNull(),
	version: integer().notNull(),
	executionId: varchar("execution_id", { length: 255 }),
});

export const prdProblemStatement = product.table("prd_problem_statement", {
	id: bigint({ mode: "number" }).primaryKey().notNull(),
	createdAt: timestamp("created_at", { precision: 6, mode: 'string' }).notNull(),
	createdBy: varchar("created_by", { length: 100 }).notNull(),
	isDeleted: boolean("is_deleted").notNull(),
	modifiedAt: timestamp("modified_at", { precision: 6, mode: 'string' }),
	modifiedBy: varchar("modified_by", { length: 100 }),
	fullJson: text("full_json"),
	prdDocGenerationId: bigint("prd_doc_generation_id", { mode: "number" }).notNull(),
}, (table) => [
	foreignKey({
			columns: [table.prdDocGenerationId],
			foreignColumns: [prdDocGeneration.id],
			name: "fka81xeoqgs0g7c4ivfey49cgr6"
		}),
]);

export const prdScope = product.table("prd_scope", {
	id: bigint({ mode: "number" }).primaryKey().notNull(),
	createdAt: timestamp("created_at", { precision: 6, mode: 'string' }).notNull(),
	createdBy: varchar("created_by", { length: 100 }).notNull(),
	isDeleted: boolean("is_deleted").notNull(),
	modifiedAt: timestamp("modified_at", { precision: 6, mode: 'string' }),
	modifiedBy: varchar("modified_by", { length: 100 }),
	fullJson: text("full_json"),
	prdDocGenerationId: bigint("prd_doc_generation_id", { mode: "number" }).notNull(),
}, (table) => [
	foreignKey({
			columns: [table.prdDocGenerationId],
			foreignColumns: [prdDocGeneration.id],
			name: "fkp0a58tblru2ub6t2pjhmr02yl"
		}),
]);

export const prdSuccessMetric = product.table("prd_success_metric", {
	id: bigint({ mode: "number" }).primaryKey().notNull(),
	createdAt: timestamp("created_at", { precision: 6, mode: 'string' }).notNull(),
	createdBy: varchar("created_by", { length: 100 }).notNull(),
	isDeleted: boolean("is_deleted").notNull(),
	modifiedAt: timestamp("modified_at", { precision: 6, mode: 'string' }),
	modifiedBy: varchar("modified_by", { length: 100 }),
	fullJson: text("full_json"),
	prdDocGenerationId: bigint("prd_doc_generation_id", { mode: "number" }).notNull(),
}, (table) => [
	foreignKey({
			columns: [table.prdDocGenerationId],
			foreignColumns: [prdDocGeneration.id],
			name: "fkm7x9wn42133u5w4vpyk0qq33b"
		}),
]);

export const scopeAssumption = product.table("scope_assumption", {
	id: bigint({ mode: "number" }).default(sql`nextval('product.scope_assumption_seq'::regclass)`).primaryKey().notNull(),
	referenceId: bigint("reference_id", { mode: "number" }),
	assumption: text(),
	riskIfWrong: text("risk_if_wrong"),
	fullJson: text("full_json"),
	createdBy: varchar("created_by", { length: 100 }),
	createdAt: timestamp("created_at", { mode: 'string' }),
	modifiedBy: varchar("modified_by", { length: 100 }),
	modifiedAt: timestamp("modified_at", { mode: 'string' }),
	isDeleted: boolean("is_deleted").default(false),
}, (table) => [
	index("idx_scope_assumption_is_deleted").using("btree", table.isDeleted.asc().nullsLast().op("bool_ops")),
	index("idx_scope_assumption_reference_id").using("btree", table.referenceId.asc().nullsLast().op("int8_ops")),
]);

export const scopeConstraint = product.table("scope_constraint", {
	id: bigint({ mode: "number" }).default(sql`nextval('product.scope_constraint_seq'::regclass)`).primaryKey().notNull(),
	referenceId: bigint("reference_id", { mode: "number" }),
	constraintText: text("constraint_text"),
	category: varchar({ length: 100 }),
	impact: text(),
	fullJson: text("full_json"),
	createdBy: varchar("created_by", { length: 100 }),
	createdAt: timestamp("created_at", { mode: 'string' }),
	modifiedBy: varchar("modified_by", { length: 100 }),
	modifiedAt: timestamp("modified_at", { mode: 'string' }),
	isDeleted: boolean("is_deleted").default(false),
}, (table) => [
	index("idx_scope_constraint_is_deleted").using("btree", table.isDeleted.asc().nullsLast().op("bool_ops")),
	index("idx_scope_constraint_reference_id").using("btree", table.referenceId.asc().nullsLast().op("int8_ops")),
]);

export const scopeDefinition = product.table("scope_definition", {
	id: bigint({ mode: "number" }).default(sql`nextval('product.scope_definition_seq'::regclass)`).primaryKey().notNull(),
	projectName: varchar("project_name", { length: 255 }),
	productVision: text("product_vision"),
	initialRequirements: text("initial_requirements"),
	knownConstraints: text("known_constraints"),
	stakeholderNeeds: text("stakeholder_needs"),
	targetUsers: text("target_users"),
	scopeStatement: text("scope_statement"),
	executiveSummary: text("executive_summary"),
	fullJson: text("full_json"),
	createdBy: varchar("created_by", { length: 100 }),
	userEmail: varchar("user_email", { length: 100 }),
	createdAt: timestamp("created_at", { mode: 'string' }),
	modifiedBy: varchar("modified_by", { length: 100 }),
	modifiedAt: timestamp("modified_at", { mode: 'string' }),
	isDeleted: boolean("is_deleted").default(false),
	executionId: varchar("execution_id", { length: 255 }).default(sql`NULL`),
}, (table) => [
	index("idx_scope_definition_created_by").using("btree", table.createdBy.asc().nullsLast().op("text_ops")),
	index("idx_scope_definition_is_deleted").using("btree", table.isDeleted.asc().nullsLast().op("bool_ops")),
	index("idx_scope_definition_user_email").using("btree", table.userEmail.asc().nullsLast().op("text_ops")),
]);

export const scopeDeliverable = product.table("scope_deliverable", {
	id: bigint({ mode: "number" }).default(sql`nextval('product.scope_deliverable_seq'::regclass)`).primaryKey().notNull(),
	referenceId: bigint("reference_id", { mode: "number" }),
	name: varchar({ length: 255 }),
	description: text(),
	type: varchar({ length: 100 }),
	acceptanceCriteria: text("acceptance_criteria"),
	fullJson: text("full_json"),
	createdBy: varchar("created_by", { length: 100 }),
	createdAt: timestamp("created_at", { mode: 'string' }),
	modifiedBy: varchar("modified_by", { length: 100 }),
	modifiedAt: timestamp("modified_at", { mode: 'string' }),
	isDeleted: boolean("is_deleted").default(false),
}, (table) => [
	index("idx_scope_deliverable_is_deleted").using("btree", table.isDeleted.asc().nullsLast().op("bool_ops")),
	index("idx_scope_deliverable_reference_id").using("btree", table.referenceId.asc().nullsLast().op("int8_ops")),
]);

export const scopeItem = product.table("scope_item", {
	id: bigint({ mode: "number" }).default(sql`nextval('product.scope_item_seq'::regclass)`).primaryKey().notNull(),
	referenceId: bigint("reference_id", { mode: "number" }),
	title: varchar({ length: 255 }),
	description: text(),
	category: varchar({ length: 100 }),
	scopeType: varchar("scope_type", { length: 50 }),
	fullJson: text("full_json"),
	createdBy: varchar("created_by", { length: 100 }),
	createdAt: timestamp("created_at", { mode: 'string' }),
	modifiedBy: varchar("modified_by", { length: 100 }),
	modifiedAt: timestamp("modified_at", { mode: 'string' }),
	isDeleted: boolean("is_deleted").default(false),
}, (table) => [
	index("idx_scope_item_is_deleted").using("btree", table.isDeleted.asc().nullsLast().op("bool_ops")),
	index("idx_scope_item_reference_id").using("btree", table.referenceId.asc().nullsLast().op("int8_ops")),
]);

export const teamSystemApi = product.table("team_system_api", {
	id: bigint({ mode: "number" }).default(sql`nextval('product.team_system_api_seq'::regclass)`).primaryKey().notNull(),
	teamId: bigint("team_id", { mode: "number" }).notNull(),
	systemName: varchar("system_name", { length: 255 }).notNull(),
	category: varchar({ length: 100 }),
	createdBy: varchar("created_by", { length: 255 }).notNull(),
	createdAt: timestamp("created_at", { mode: 'string' }).notNull(),
	modifiedBy: varchar("modified_by", { length: 255 }),
	modifiedAt: timestamp("modified_at", { mode: 'string' }),
	isDeleted: boolean("is_deleted").default(false).notNull(),
}, (table) => [
	index("idx_team_system_api_name").using("btree", table.teamId.asc().nullsLast().op("bool_ops"), table.systemName.asc().nullsLast().op("bool_ops"), table.isDeleted.asc().nullsLast().op("text_ops")),
	index("idx_team_system_api_team_deleted").using("btree", table.teamId.asc().nullsLast().op("bool_ops"), table.isDeleted.asc().nullsLast().op("int8_ops")),
	index("idx_team_system_api_team_id").using("btree", table.teamId.asc().nullsLast().op("int8_ops")),
	foreignKey({
			columns: [table.teamId],
			foreignColumns: [teamMapping.id],
			name: "fk_team_system_api_team"
		}),
]);

export const teamConfigurator = product.table("team_configurator", {
	id: bigint({ mode: "number" }).default(sql`nextval('product.team_configurator_seq'::regclass)`).primaryKey().notNull(),
	provider: varchar({ length: 50 }).notNull(),
	instanceUrl: varchar("instance_url", { length: 500 }).notNull(),
	mappingType: varchar("mapping_type", { length: 100 }).notNull(),
	teamData: text("team_data").notNull(),
	createdBy: varchar("created_by", { length: 255 }).notNull(),
	createdAt: timestamp("created_at", { mode: 'string' }).notNull(),
	modifiedAt: timestamp("modified_at", { mode: 'string' }),
}, (table) => [
	index("idx_team_configurator_lookup").using("btree", table.provider.asc().nullsLast().op("text_ops"), table.instanceUrl.asc().nullsLast().op("text_ops"), table.mappingType.asc().nullsLast().op("text_ops"), table.createdBy.asc().nullsLast().op("text_ops")),
]);

export const scopeArtifactAudit = product.table("scope_artifact_audit", {
	id: bigint({ mode: "number" }).default(sql`nextval('product.scope_artifact_audit_seq'::regclass)`).primaryKey().notNull(),
	artifactType: varchar("artifact_type", { length: 100 }),
	artifactId: bigint("artifact_id", { mode: "number" }),
	version: integer(),
	revisionData: text("revision_data"),
	createdBy: varchar("created_by", { length: 100 }),
	createdAt: timestamp("created_at", { mode: 'string' }),
	executionId: varchar("execution_id", { length: 255 }),
}, (table) => [
	index("idx_scope_artifact_audit_artifact_id").using("btree", table.artifactId.asc().nullsLast().op("int8_ops")),
	index("idx_scope_artifact_audit_type").using("btree", table.artifactType.asc().nullsLast().op("text_ops")),
	index("idx_scope_artifact_audit_type_id_version").using("btree", table.artifactType.asc().nullsLast().op("int8_ops"), table.artifactId.asc().nullsLast().op("int8_ops"), table.version.asc().nullsLast().op("text_ops")),
]);

export const prdSolution = product.table("prd_solution", {
	id: bigint({ mode: "number" }).primaryKey().notNull(),
	createdAt: timestamp("created_at", { precision: 6, mode: 'string' }).notNull(),
	createdBy: varchar("created_by", { length: 100 }).notNull(),
	isDeleted: boolean("is_deleted").notNull(),
	modifiedAt: timestamp("modified_at", { precision: 6, mode: 'string' }),
	modifiedBy: varchar("modified_by", { length: 100 }),
	fullJson: text("full_json"),
	prdDocGenerationId: bigint("prd_doc_generation_id", { mode: "number" }).notNull(),
}, (table) => [
	foreignKey({
			columns: [table.prdDocGenerationId],
			foreignColumns: [prdDocGeneration.id],
			name: "fk44ysb9p84q7nu9gq7biierssp"
		}),
]);

export const prdUserStory = product.table("prd_user_story", {
	id: bigint({ mode: "number" }).primaryKey().notNull(),
	createdAt: timestamp("created_at", { precision: 6, mode: 'string' }).notNull(),
	createdBy: varchar("created_by", { length: 100 }).notNull(),
	isDeleted: boolean("is_deleted").notNull(),
	modifiedAt: timestamp("modified_at", { precision: 6, mode: 'string' }),
	modifiedBy: varchar("modified_by", { length: 100 }),
	fullJson: text("full_json"),
	prdDocGenerationId: bigint("prd_doc_generation_id", { mode: "number" }).notNull(),
}, (table) => [
	foreignKey({
			columns: [table.prdDocGenerationId],
			foreignColumns: [prdDocGeneration.id],
			name: "fk8lyof1sq2l3r00p2ugmdm9ctt"
		}),
]);

export const epicDependencies = product.table("epic_dependencies", {
	id: bigint({ mode: "number" }).primaryKey().notNull(),
	createdAt: timestamp("created_at", { precision: 6, mode: 'string' }).notNull(),
	createdBy: varchar("created_by", { length: 100 }).notNull(),
	isDeleted: boolean("is_deleted").notNull(),
	modifiedAt: timestamp("modified_at", { precision: 6, mode: 'string' }),
	modifiedBy: varchar("modified_by", { length: 100 }),
	dependsOnEpicLogicalId: varchar("depends_on_epic_logical_id", { length: 50 }).notNull(),
	epicId: bigint("epic_id", { mode: "number" }).notNull(),
}, (table) => [
	foreignKey({
			columns: [table.epicId],
			foreignColumns: [epic.id],
			name: "fk_epic_dependency"
		}),
]);

export const teamMapping = product.table("team_mapping", {
	id: bigint({ mode: "number" }).default(sql`nextval('product.team_mapping_seq'::regclass)`).primaryKey().notNull(),
	provider: varchar({ length: 50 }).notNull(),
	instanceUrl: varchar("instance_url", { length: 500 }).notNull(),
	integrationType: varchar("integration_type", { length: 100 }),
	mappingType: varchar("mapping_type", { length: 100 }).notNull(),
	teamId: varchar("team_id", { length: 255 }).notNull(),
	teamName: varchar("team_name", { length: 500 }),
	sourceType: varchar("source_type", { length: 100 }),
	metadataJson: text("metadata_json"),
	createdBy: varchar("created_by", { length: 100 }).notNull(),
	createdAt: timestamp("created_at", { mode: 'string' }).notNull(),
	modifiedBy: varchar("modified_by", { length: 100 }),
	modifiedAt: timestamp("modified_at", { mode: 'string' }),
	isDeleted: boolean("is_deleted").default(false).notNull(),
}, (table) => [
	index("idx_team_mapping_mapping_type").using("btree", table.mappingType.asc().nullsLast().op("text_ops")),
	index("idx_team_mapping_provider_instance").using("btree", table.provider.asc().nullsLast().op("text_ops"), table.instanceUrl.asc().nullsLast().op("text_ops")),
	unique("idx_team_mapping_unique").on(table.provider, table.instanceUrl, table.mappingType, table.teamId, table.createdBy),
]);

export const teamCapability = product.table("team_capability", {
	id: bigint({ mode: "number" }).default(sql`nextval('product.team_capability_seq'::regclass)`).primaryKey().notNull(),
	teamId: bigint("team_id", { mode: "number" }).notNull(),
	capabilityName: varchar("capability_name", { length: 255 }).notNull(),
	category: varchar({ length: 100 }),
	createdBy: varchar("created_by", { length: 255 }).notNull(),
	createdAt: timestamp("created_at", { mode: 'string' }).notNull(),
	modifiedBy: varchar("modified_by", { length: 255 }),
	modifiedAt: timestamp("modified_at", { mode: 'string' }),
	isDeleted: boolean("is_deleted").default(false).notNull(),
}, (table) => [
	index("idx_team_capability_name").using("btree", table.teamId.asc().nullsLast().op("bool_ops"), table.capabilityName.asc().nullsLast().op("bool_ops"), table.isDeleted.asc().nullsLast().op("text_ops")),
	index("idx_team_capability_team_deleted").using("btree", table.teamId.asc().nullsLast().op("bool_ops"), table.isDeleted.asc().nullsLast().op("int8_ops")),
	index("idx_team_capability_team_id").using("btree", table.teamId.asc().nullsLast().op("int8_ops")),
	foreignKey({
			columns: [table.teamId],
			foreignColumns: [teamMapping.id],
			name: "fk_team_capability_team"
		}),
]);

export const goalPlanGoal = product.table("goal_plan_goal", {
	id: bigint({ mode: "number" }).default(sql`nextval('product.goal_plan_goal_seq'::regclass)`).primaryKey().notNull(),
	goalPlanGenerationId: bigint("goal_plan_generation_id", { mode: "number" }).notNull(),
	fullJson: text("full_json"),
	createdBy: varchar("created_by", { length: 100 }).notNull(),
	createdAt: timestamp("created_at", { mode: 'string' }).notNull(),
	modifiedBy: varchar("modified_by", { length: 100 }),
	modifiedAt: timestamp("modified_at", { mode: 'string' }),
	isDeleted: boolean("is_deleted").default(false).notNull(),
}, (table) => [
	index("idx_goal_plan_goal_gen_id").using("btree", table.goalPlanGenerationId.asc().nullsLast().op("int8_ops")),
	foreignKey({
			columns: [table.goalPlanGenerationId],
			foreignColumns: [goalPlanGeneration.id],
			name: "goal_plan_goal_goal_plan_generation_id_fkey"
		}),
]);

export const idea = product.table("idea", {
	id: bigint({ mode: "number" }).default(sql`nextval('product.idea_seq'::regclass)`).primaryKey().notNull(),
	ideationDocGenerationId: bigint("ideation_doc_generation_id", { mode: "number" }).notNull(),
	logicalId: varchar("logical_id", { length: 255 }).notNull(),
	category: varchar({ length: 255 }),
	fullJson: jsonb("full_json"),
	createdBy: varchar("created_by", { length: 100 }).notNull(),
	createdAt: timestamp("created_at", { mode: 'string' }).notNull(),
	modifiedBy: varchar("modified_by", { length: 100 }),
	modifiedAt: timestamp("modified_at", { mode: 'string' }),
	isDeleted: boolean("is_deleted").default(false).notNull(),
}, (table) => [
	index("idx_idea_doc_gen_id").using("btree", table.ideationDocGenerationId.asc().nullsLast().op("int8_ops")),
	index("idx_idea_logical_id").using("btree", table.logicalId.asc().nullsLast().op("int8_ops"), table.ideationDocGenerationId.asc().nullsLast().op("int8_ops")),
	foreignKey({
			columns: [table.ideationDocGenerationId],
			foreignColumns: [ideationDocGeneration.id],
			name: "idea_ideation_doc_generation_id_fkey"
		}),
]);

export const competitiveAnalysisAudit = product.table("competitive_analysis_audit", {
	id: bigint({ mode: "number" }).default(sql`nextval('product.competitive_analysis_audit_seq'::regclass)`).primaryKey().notNull(),
	competitiveAnalysisType: varchar("competitive_analysis_type", { length: 100 }),
	competitiveAnalysisDocId: bigint("competitive_analysis_doc_id", { mode: "number" }).notNull(),
	executionId: varchar("execution_id", { length: 255 }),
	version: integer(),
	revisionData: jsonb("revision_data").default({}),
	createdBy: varchar("created_by", { length: 255 }),
	createdAt: timestamp("created_at", { mode: 'string' }).default(sql`CURRENT_TIMESTAMP`),
}, (table) => [
	index("idx_ca_audit_doc_id").using("btree", table.competitiveAnalysisDocId.asc().nullsLast().op("int8_ops")),
	index("idx_ca_audit_execution_id").using("btree", table.executionId.asc().nullsLast().op("text_ops")),
	index("idx_ca_audit_type_doc_execution").using("btree", table.competitiveAnalysisType.asc().nullsLast().op("text_ops"), table.competitiveAnalysisDocId.asc().nullsLast().op("int8_ops"), table.executionId.asc().nullsLast().op("text_ops")),
	foreignKey({
			columns: [table.competitiveAnalysisDocId],
			foreignColumns: [competitiveAnalysisDocGeneration.id],
			name: "competitive_analysis_audit_doc_id_fkey"
		}).onDelete("cascade"),
]);

export const userStory = product.table("user_story", {
	id: bigint({ mode: "number" }).default(sql`nextval('product.user_story_seq'::regclass)`).primaryKey().notNull(),
	featureId: bigint("feature_id", { mode: "number" }),
	epicId: bigint("epic_id", { mode: "number" }),
	documentGenerationId: bigint("document_generation_id", { mode: "number" }),
	title: varchar({ length: 500 }).notNull(),
	userStories: text("user_stories").notNull(),
	createdBy: varchar("created_by", { length: 100 }).notNull(),
	createdAt: timestamp("created_at", { mode: 'string' }).default(sql`CURRENT_TIMESTAMP`).notNull(),
	modifiedBy: varchar("modified_by", { length: 100 }),
	modifiedAt: timestamp("modified_at", { mode: 'string' }),
	isDeleted: boolean("is_deleted").default(false).notNull(),
	jiraId: varchar("jira_id", { length: 50 }),
	jiraLink: varchar("jira_link", { length: 1000 }),
	adoId: varchar("ado_id", { length: 255 }),
	adoLink: varchar("ado_link", { length: 500 }),
}, (table) => [
	foreignKey({
			columns: [table.epicId],
			foreignColumns: [epic.id],
			name: "fkd7pdcvsqyka7y7i6usss5awcy"
		}),
	foreignKey({
			columns: [table.featureId],
			foreignColumns: [feature.id],
			name: "fkk7k7cg7hw6jq9rg4mm0me35vb"
		}),
	foreignKey({
			columns: [table.documentGenerationId],
			foreignColumns: [documentGeneration.id],
			name: "fkkqsk1j4vtn2lsw1rdtlj9nk2p"
		}),
]);

export const almPublicationHistory = product.table("alm_publication_history", {
	id: bigserial({ mode: "number" }).primaryKey().notNull(),
	artifactType: varchar("artifact_type", { length: 50 }).notNull(),
	artifactId: bigint("artifact_id", { mode: "number" }).notNull(),
	provider: varchar({ length: 50 }),
	almId: varchar("alm_id", { length: 255 }),
	almKey: varchar("alm_key", { length: 255 }),
	almLink: varchar("alm_link", { length: 500 }),
	parentAlmKey: varchar("parent_alm_key", { length: 255 }),
	projectKey: varchar("project_key", { length: 100 }),
	status: varchar({ length: 50 }),
	errorCode: varchar("error_code", { length: 100 }),
	errorMessage: text("error_message"),
	publishedBy: varchar("published_by", { length: 255 }),
	publishedAt: timestamp("published_at", { mode: 'string' }),
}, (table) => [
	index("idx_alm_history_artifact").using("btree", table.artifactType.asc().nullsLast().op("text_ops"), table.artifactId.asc().nullsLast().op("text_ops")),
	index("idx_alm_history_provider").using("btree", table.provider.asc().nullsLast().op("text_ops")),
	index("idx_alm_history_published_at").using("btree", table.publishedAt.asc().nullsLast().op("timestamp_ops")),
	index("idx_alm_history_published_by").using("btree", table.publishedBy.asc().nullsLast().op("text_ops")),
	index("idx_alm_history_status").using("btree", table.status.asc().nullsLast().op("text_ops")),
]);

export const competitiveAnalysisDocGeneration = product.table("competitive_analysis_doc_generation", {
	id: bigint({ mode: "number" }).default(sql`nextval('product.competitive_analysis_doc_generation_seq'::regclass)`).primaryKey().notNull(),
	focusArea: text("focus_area"),
	competitorIndustry: varchar("competitor_industry", { length: 255 }),
	knowledgeBaseIds: text("knowledge_base_ids"),
	comparingCompany: varchar("comparing_company", { length: 255 }),
	companyWebsite: text("company_website"),
	compareAgainst: text("compare_against"),
	status: varchar({ length: 50 }),
	errorMessage: text("error_message"),
	fullJson: jsonb("full_json").default({}),
	userEmail: varchar("user_email", { length: 255 }),
	executionId: varchar("execution_id", { length: 255 }),
	isDeleted: boolean("is_deleted").default(false),
	createdAt: timestamp("created_at", { mode: 'string' }).default(sql`CURRENT_TIMESTAMP`),
	updatedAt: timestamp("updated_at", { mode: 'string' }).default(sql`CURRENT_TIMESTAMP`),
	targetIndustry: varchar("target_industry", { length: 255 }),
	knowledgeBaseId: varchar("knowledge_base_id", { length: 255 }),
	title: varchar({ length: 255 }),
	mode: varchar({ length: 50 }),
	customFocusArea: text("custom_focus_area"),
	focusAreaSourceType: varchar("focus_area_source_type", { length: 100 }),
	focusAreaSourceId: varchar("focus_area_source_id", { length: 255 }),
	focusAreaContext: text("focus_area_context"),
	referenceCompetitors: text("reference_competitors"),
	competitorWebsite: varchar("competitor_website", { length: 255 }),
	inputSourceType: varchar("input_source_type", { length: 100 }),
	inputSourceId: varchar("input_source_id", { length: 255 }),
	inputSourceDescription: text("input_source_description"),
	salesContext: text("sales_context"),
	pptxTemplateId: varchar("pptx_template_id", { length: 255 }),
	fileName: text("file_name"),
	researchReport: text("research_report"),
	analyzingAt: timestamp("analyzing_at", { mode: 'string' }),
	completedAt: timestamp("completed_at", { mode: 'string' }),
	executiveSummary: text("executive_summary"),
	industryStandards: text("industry_standards"),
	bestPractices: text("best_practices"),
	commonPitfalls: text("common_pitfalls"),
	productGaps: text("product_gaps"),
	opportunities: text(),
	codeComparison: text("code_comparison"),
}, (table) => [
	index("idx_ca_doc_generation_execution_id").using("btree", table.executionId.asc().nullsLast().op("text_ops")),
	index("idx_ca_doc_generation_status").using("btree", table.status.asc().nullsLast().op("text_ops")),
	index("idx_ca_doc_generation_user_deleted").using("btree", table.userEmail.asc().nullsLast().op("text_ops"), table.isDeleted.asc().nullsLast().op("bool_ops")),
]);
