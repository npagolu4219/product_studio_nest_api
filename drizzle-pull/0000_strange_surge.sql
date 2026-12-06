-- Current sql file was generated after introspecting the database
-- If you want to run this migration please uncomment this code before executing migrations
/*
CREATE SCHEMA "product";
--> statement-breakpoint
CREATE SEQUENCE "product"."acceptance_criteria_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1;--> statement-breakpoint
CREATE SEQUENCE "product"."artifact_audit_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1;--> statement-breakpoint
CREATE SEQUENCE "product"."capability_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1;--> statement-breakpoint
CREATE SEQUENCE "product"."document_generation_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1;--> statement-breakpoint
CREATE SEQUENCE "product"."epic_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1;--> statement-breakpoint
CREATE SEQUENCE "product"."epic_dependencies_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1;--> statement-breakpoint
CREATE SEQUENCE "product"."epic_goals_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1;--> statement-breakpoint
CREATE SEQUENCE "product"."epic_success_metrics_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1;--> statement-breakpoint
CREATE SEQUENCE "product"."feature_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1;--> statement-breakpoint
CREATE SEQUENCE "product"."feature_dependencies_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1;--> statement-breakpoint
CREATE SEQUENCE "product"."field_mapping_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1;--> statement-breakpoint
CREATE SEQUENCE "product"."goal_plan_artifact_audit_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1;--> statement-breakpoint
CREATE SEQUENCE "product"."goal_plan_generation_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1;--> statement-breakpoint
CREATE SEQUENCE "product"."goal_plan_goal_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1;--> statement-breakpoint
CREATE SEQUENCE "product"."goal_plan_key_result_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1;--> statement-breakpoint
CREATE SEQUENCE "product"."goal_plan_objective_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1;--> statement-breakpoint
CREATE SEQUENCE "product"."idea_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1;--> statement-breakpoint
CREATE SEQUENCE "product"."ideation_artifact_audit_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1;--> statement-breakpoint
CREATE SEQUENCE "product"."ideation_doc_generation_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1;--> statement-breakpoint
CREATE SEQUENCE "product"."market_research_audit_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1;--> statement-breakpoint
CREATE SEQUENCE "product"."market_research_doc_generation_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1;--> statement-breakpoint
CREATE SEQUENCE "product"."mr_artifact_audit_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1;--> statement-breakpoint
CREATE SEQUENCE "product"."mr_doc_generation_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1;--> statement-breakpoint
CREATE SEQUENCE "product"."prd_acceptance_criteria_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1;--> statement-breakpoint
CREATE SEQUENCE "product"."prd_artifact_audit_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1;--> statement-breakpoint
CREATE SEQUENCE "product"."prd_dependency_risk_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1;--> statement-breakpoint
CREATE SEQUENCE "product"."prd_doc_generation_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1;--> statement-breakpoint
CREATE SEQUENCE "product"."prd_functional_req_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1;--> statement-breakpoint
CREATE SEQUENCE "product"."prd_non_functional_req_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1;--> statement-breakpoint
CREATE SEQUENCE "product"."prd_persona_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1;--> statement-breakpoint
CREATE SEQUENCE "product"."prd_problem_statement_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1;--> statement-breakpoint
CREATE SEQUENCE "product"."prd_scope_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1;--> statement-breakpoint
CREATE SEQUENCE "product"."prd_solution_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1;--> statement-breakpoint
CREATE SEQUENCE "product"."prd_success_metric_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1;--> statement-breakpoint
CREATE SEQUENCE "product"."prd_user_story_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1;--> statement-breakpoint
CREATE SEQUENCE "product"."scope_artifact_audit_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1;--> statement-breakpoint
CREATE SEQUENCE "product"."scope_assumption_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1;--> statement-breakpoint
CREATE SEQUENCE "product"."scope_constraint_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1;--> statement-breakpoint
CREATE SEQUENCE "product"."scope_definition_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1;--> statement-breakpoint
CREATE SEQUENCE "product"."scope_deliverable_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1;--> statement-breakpoint
CREATE SEQUENCE "product"."scope_item_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1;--> statement-breakpoint
CREATE SEQUENCE "product"."system_api_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1;--> statement-breakpoint
CREATE SEQUENCE "product"."system_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1;--> statement-breakpoint
CREATE SEQUENCE "product"."team_capability_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1;--> statement-breakpoint
CREATE SEQUENCE "product"."team_configurator_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1;--> statement-breakpoint
CREATE SEQUENCE "product"."team_mapping_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1;--> statement-breakpoint
CREATE SEQUENCE "product"."team_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1;--> statement-breakpoint
CREATE SEQUENCE "product"."team_system_api_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1;--> statement-breakpoint
CREATE SEQUENCE "product"."teamcapability_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1;--> statement-breakpoint
CREATE SEQUENCE "product"."teamsystem_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1;--> statement-breakpoint
CREATE SEQUENCE "product"."user_story_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1;--> statement-breakpoint
CREATE SEQUENCE "product"."user_team_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1;--> statement-breakpoint
CREATE SEQUENCE "product"."competitive_analysis_doc_generation_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1;--> statement-breakpoint
CREATE SEQUENCE "product"."competitive_analysis_audit_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1;--> statement-breakpoint
CREATE TABLE "product"."artifact_audit" (
	"id" bigserial PRIMARY KEY NOT NULL,
	"artifact_type" varchar(20) NOT NULL,
	"artifact_id" bigint NOT NULL,
	"version" integer NOT NULL,
	"revision_data" text NOT NULL,
	"created_by" varchar(100) NOT NULL,
	"created_at" timestamp DEFAULT CURRENT_TIMESTAMP NOT NULL,
	"execution_id" varchar(255)
);
--> statement-breakpoint
CREATE TABLE "product"."document_generation" (
	"id" bigint PRIMARY KEY DEFAULT nextval('product.document_generation_seq'::regclass) NOT NULL,
	"prompt" text NOT NULL,
	"type" varchar(50) NOT NULL,
	"full_json" text NOT NULL,
	"tool_type" varchar(100),
	"team_recommendation" boolean DEFAULT false,
	"created_by" varchar(100) NOT NULL,
	"created_at" timestamp DEFAULT CURRENT_TIMESTAMP NOT NULL,
	"modified_by" varchar(100),
	"modified_at" timestamp,
	"is_deleted" boolean DEFAULT false NOT NULL,
	"files" text,
	"execution_id" varchar(255),
	"knowledgebase" text
);
--> statement-breakpoint
CREATE TABLE "product"."epic_goals" (
	"id" bigint PRIMARY KEY DEFAULT nextval('product.epic_goals_seq'::regclass) NOT NULL,
	"epic_id" bigint NOT NULL,
	"goal" text NOT NULL,
	"created_by" varchar(100) NOT NULL,
	"created_at" timestamp DEFAULT CURRENT_TIMESTAMP NOT NULL,
	"modified_by" varchar(100),
	"modified_at" timestamp,
	"is_deleted" boolean DEFAULT false NOT NULL
);
--> statement-breakpoint
CREATE TABLE "product"."epic_success_metrics" (
	"id" bigint PRIMARY KEY NOT NULL,
	"created_at" timestamp(6) NOT NULL,
	"created_by" varchar(100) NOT NULL,
	"is_deleted" boolean NOT NULL,
	"modified_at" timestamp(6),
	"modified_by" varchar(100),
	"metric" text NOT NULL,
	"epic_id" bigint NOT NULL
);
--> statement-breakpoint
CREATE TABLE "product"."feature" (
	"id" bigint PRIMARY KEY DEFAULT nextval('product.feature_seq'::regclass) NOT NULL,
	"epic_id" bigint,
	"document_generation_id" bigint,
	"logical_id" varchar(50),
	"title" varchar(500) NOT NULL,
	"feature_type" varchar(100),
	"purpose" text,
	"summary" text,
	"business_value" text,
	"functional_requirements" text,
	"non_functional_requirements" text,
	"dependencies_text" text,
	"assumptions" text,
	"created_by" varchar(100) NOT NULL,
	"created_at" timestamp DEFAULT CURRENT_TIMESTAMP NOT NULL,
	"modified_by" varchar(100),
	"modified_at" timestamp,
	"is_deleted" boolean DEFAULT false NOT NULL,
	"jira_id" varchar(50),
	"jira_link" varchar(1000),
	"ado_id" varchar(255),
	"ado_link" varchar(500)
);
--> statement-breakpoint
CREATE TABLE "product"."acceptance_criteria" (
	"id" bigint PRIMARY KEY DEFAULT nextval('product.acceptance_criteria_seq'::regclass) NOT NULL,
	"feature_id" bigint,
	"story_id" bigint,
	"scenario" text,
	"given_value" text,
	"when_value" text,
	"then_value" text,
	"created_by" varchar(100) NOT NULL,
	"created_at" timestamp DEFAULT CURRENT_TIMESTAMP NOT NULL,
	"modified_by" varchar(100),
	"modified_at" timestamp,
	"is_deleted" boolean DEFAULT false NOT NULL
);
--> statement-breakpoint
CREATE TABLE "product"."field_mapping" (
	"id" bigint PRIMARY KEY NOT NULL,
	"provider" varchar(50) NOT NULL,
	"instance_url" varchar(500) NOT NULL,
	"mapping_json" text NOT NULL,
	"created_by" varchar(100) NOT NULL,
	"created_at" timestamp NOT NULL,
	"modified_by" varchar(100),
	"modified_at" timestamp
);
--> statement-breakpoint
CREATE TABLE "product"."epic" (
	"id" bigint PRIMARY KEY DEFAULT nextval('product.epic_seq'::regclass) NOT NULL,
	"document_generation_id" bigint,
	"logical_id" varchar(50),
	"title" varchar(500) NOT NULL,
	"vision" text,
	"risks_and_dependencies" text,
	"execution_order" integer,
	"created_by" varchar(100) NOT NULL,
	"created_at" timestamp DEFAULT CURRENT_TIMESTAMP NOT NULL,
	"modified_by" varchar(100),
	"modified_at" timestamp,
	"is_deleted" boolean DEFAULT false NOT NULL,
	"jira_id" varchar(50),
	"jira_link" varchar(1000),
	"ado_id" varchar(255),
	"ado_link" varchar(500)
);
--> statement-breakpoint
CREATE TABLE "product"."feature_dependencies" (
	"id" bigint PRIMARY KEY DEFAULT nextval('product.feature_dependencies_seq'::regclass) NOT NULL,
	"feature_id" bigint NOT NULL,
	"depends_on_feature_logical_id" varchar(50) NOT NULL,
	"created_by" varchar(100) NOT NULL,
	"created_at" timestamp DEFAULT CURRENT_TIMESTAMP NOT NULL,
	"modified_by" varchar(100),
	"modified_at" timestamp,
	"is_deleted" boolean DEFAULT false NOT NULL
);
--> statement-breakpoint
CREATE TABLE "product"."goal_plan_key_result" (
	"id" bigint PRIMARY KEY DEFAULT nextval('product.goal_plan_key_result_seq'::regclass) NOT NULL,
	"goal_plan_generation_id" bigint NOT NULL,
	"goal_plan_objective_id" bigint NOT NULL,
	"full_json" text,
	"created_by" varchar(100) NOT NULL,
	"created_at" timestamp NOT NULL,
	"modified_by" varchar(100),
	"modified_at" timestamp,
	"is_deleted" boolean DEFAULT false NOT NULL
);
--> statement-breakpoint
CREATE TABLE "product"."goal_plan_artifact_audit" (
	"id" bigint PRIMARY KEY DEFAULT nextval('product.goal_plan_artifact_audit_seq'::regclass) NOT NULL,
	"artifact_type" varchar(50) NOT NULL,
	"artifact_id" bigint NOT NULL,
	"version" integer NOT NULL,
	"revision_data" text NOT NULL,
	"created_by" varchar(100) NOT NULL,
	"created_at" timestamp NOT NULL,
	"execution_id" varchar(255)
);
--> statement-breakpoint
CREATE TABLE "product"."goal_plan_generation" (
	"id" bigint PRIMARY KEY DEFAULT nextval('product.goal_plan_generation_seq'::regclass) NOT NULL,
	"prompt" text,
	"title" varchar(500),
	"full_json" text,
	"start_date" varchar(100),
	"end_date" varchar(100),
	"business_objective" text,
	"strategic_context" text,
	"metrics_measurement" text,
	"team_context" text,
	"file_name" text,
	"user_email" varchar(255),
	"created_by" varchar(100) NOT NULL,
	"created_at" timestamp NOT NULL,
	"modified_by" varchar(100),
	"modified_at" timestamp,
	"is_deleted" boolean DEFAULT false NOT NULL,
	"execution_id" varchar(255)
);
--> statement-breakpoint
CREATE TABLE "product"."ideation_artifact_audit" (
	"id" bigint PRIMARY KEY DEFAULT nextval('product.ideation_artifact_audit_seq'::regclass) NOT NULL,
	"artifact_type" varchar(50),
	"artifact_id" bigint,
	"version" integer,
	"revision_data" jsonb,
	"created_by" varchar(255),
	"created_at" timestamp DEFAULT now() NOT NULL,
	"execution_id" varchar(255)
);
--> statement-breakpoint
CREATE TABLE "product"."goal_plan_objective" (
	"id" bigint PRIMARY KEY DEFAULT nextval('product.goal_plan_objective_seq'::regclass) NOT NULL,
	"goal_plan_generation_id" bigint NOT NULL,
	"full_json" text,
	"created_by" varchar(100) NOT NULL,
	"created_at" timestamp NOT NULL,
	"modified_by" varchar(100),
	"modified_at" timestamp,
	"is_deleted" boolean DEFAULT false NOT NULL
);
--> statement-breakpoint
CREATE TABLE "product"."ideation_doc_generation" (
	"id" bigint PRIMARY KEY DEFAULT nextval('product.ideation_doc_generation_seq'::regclass) NOT NULL,
	"problem_statement" text,
	"constraints" text,
	"goals" text,
	"research_insights" text,
	"file_name" text,
	"full_json" jsonb,
	"execution_id" varchar(255),
	"user_email" varchar(255),
	"created_by" varchar(100) NOT NULL,
	"created_at" timestamp NOT NULL,
	"modified_by" varchar(100),
	"modified_at" timestamp,
	"is_deleted" boolean DEFAULT false NOT NULL
);
--> statement-breakpoint
CREATE TABLE "product"."market_research_doc_generation" (
	"id" bigint PRIMARY KEY DEFAULT nextval('product.market_research_doc_generation_seq'::regclass) NOT NULL,
	"problem_area" text,
	"industry_context" varchar(255),
	"focus_areas" text,
	"full_json" jsonb,
	"user_email" varchar(255),
	"is_deleted" boolean DEFAULT false NOT NULL,
	"created_at" timestamp DEFAULT CURRENT_TIMESTAMP NOT NULL,
	"updated_at" timestamp,
	"workflow_execution_id" varchar(255)
);
--> statement-breakpoint
CREATE TABLE "product"."prd_persona" (
	"id" bigint PRIMARY KEY NOT NULL,
	"created_at" timestamp(6) NOT NULL,
	"created_by" varchar(100) NOT NULL,
	"is_deleted" boolean NOT NULL,
	"modified_at" timestamp(6),
	"modified_by" varchar(100),
	"full_json" text,
	"prd_doc_generation_id" bigint NOT NULL
);
--> statement-breakpoint
CREATE TABLE "product"."prd_doc_generation" (
	"id" bigint PRIMARY KEY NOT NULL,
	"created_at" timestamp(6) NOT NULL,
	"created_by" varchar(100) NOT NULL,
	"is_deleted" boolean NOT NULL,
	"modified_at" timestamp(6),
	"modified_by" varchar(100),
	"full_json" text,
	"prompt" text,
	"title" varchar(255),
	"user_email" varchar(255),
	"file_name" text,
	"industry" varchar(255),
	"primary_goal" varchar(255),
	"target" varchar(255),
	"execution_id" varchar(255),
	"jira_id" varchar(255),
	"jira_link" varchar(1000),
	"ado_id" varchar(255),
	"ado_link" varchar(1000),
	"knowledgebase" text
);
--> statement-breakpoint
CREATE TABLE "product"."market_research_audit" (
	"id" bigint PRIMARY KEY DEFAULT nextval('product.market_research_audit_seq'::regclass) NOT NULL,
	"market_research_type" varchar(50),
	"market_research_doc_id" bigint,
	"version" integer,
	"revision_data" jsonb,
	"created_by" varchar(255),
	"created_at" timestamp DEFAULT CURRENT_TIMESTAMP NOT NULL,
	"execution_id" varchar(255)
);
--> statement-breakpoint
CREATE TABLE "product"."prd_acceptance_criteria" (
	"id" bigint PRIMARY KEY NOT NULL,
	"created_at" timestamp(6) NOT NULL,
	"created_by" varchar(100) NOT NULL,
	"is_deleted" boolean NOT NULL,
	"modified_at" timestamp(6),
	"modified_by" varchar(100),
	"full_json" text,
	"prd_doc_generation_id" bigint NOT NULL
);
--> statement-breakpoint
CREATE TABLE "product"."prd_non_functional_requirement" (
	"id" bigint PRIMARY KEY NOT NULL,
	"created_at" timestamp(6) NOT NULL,
	"created_by" varchar(100) NOT NULL,
	"is_deleted" boolean NOT NULL,
	"modified_at" timestamp(6),
	"modified_by" varchar(100),
	"full_json" text,
	"prd_doc_generation_id" bigint NOT NULL
);
--> statement-breakpoint
CREATE TABLE "product"."prd_dependency_risk" (
	"id" bigint PRIMARY KEY NOT NULL,
	"created_at" timestamp(6) NOT NULL,
	"created_by" varchar(100) NOT NULL,
	"is_deleted" boolean NOT NULL,
	"modified_at" timestamp(6),
	"modified_by" varchar(100),
	"full_json" text,
	"prd_doc_generation_id" bigint NOT NULL
);
--> statement-breakpoint
CREATE TABLE "product"."prd_functional_requirement" (
	"id" bigint PRIMARY KEY NOT NULL,
	"created_at" timestamp(6) NOT NULL,
	"created_by" varchar(100) NOT NULL,
	"is_deleted" boolean NOT NULL,
	"modified_at" timestamp(6),
	"modified_by" varchar(100),
	"full_json" text,
	"prd_doc_generation_id" bigint NOT NULL
);
--> statement-breakpoint
CREATE TABLE "product"."prd_artifact_audit" (
	"id" bigint PRIMARY KEY NOT NULL,
	"artifact_id" bigint NOT NULL,
	"artifact_type" varchar(50) NOT NULL,
	"created_at" timestamp(6) NOT NULL,
	"created_by" varchar(100) NOT NULL,
	"revision_data" text NOT NULL,
	"version" integer NOT NULL,
	"execution_id" varchar(255)
);
--> statement-breakpoint
CREATE TABLE "product"."prd_problem_statement" (
	"id" bigint PRIMARY KEY NOT NULL,
	"created_at" timestamp(6) NOT NULL,
	"created_by" varchar(100) NOT NULL,
	"is_deleted" boolean NOT NULL,
	"modified_at" timestamp(6),
	"modified_by" varchar(100),
	"full_json" text,
	"prd_doc_generation_id" bigint NOT NULL
);
--> statement-breakpoint
CREATE TABLE "product"."prd_scope" (
	"id" bigint PRIMARY KEY NOT NULL,
	"created_at" timestamp(6) NOT NULL,
	"created_by" varchar(100) NOT NULL,
	"is_deleted" boolean NOT NULL,
	"modified_at" timestamp(6),
	"modified_by" varchar(100),
	"full_json" text,
	"prd_doc_generation_id" bigint NOT NULL
);
--> statement-breakpoint
CREATE TABLE "product"."prd_success_metric" (
	"id" bigint PRIMARY KEY NOT NULL,
	"created_at" timestamp(6) NOT NULL,
	"created_by" varchar(100) NOT NULL,
	"is_deleted" boolean NOT NULL,
	"modified_at" timestamp(6),
	"modified_by" varchar(100),
	"full_json" text,
	"prd_doc_generation_id" bigint NOT NULL
);
--> statement-breakpoint
CREATE TABLE "product"."scope_assumption" (
	"id" bigint PRIMARY KEY DEFAULT nextval('product.scope_assumption_seq'::regclass) NOT NULL,
	"reference_id" bigint,
	"assumption" text,
	"risk_if_wrong" text,
	"full_json" text,
	"created_by" varchar(100),
	"created_at" timestamp,
	"modified_by" varchar(100),
	"modified_at" timestamp,
	"is_deleted" boolean DEFAULT false
);
--> statement-breakpoint
CREATE TABLE "product"."scope_constraint" (
	"id" bigint PRIMARY KEY DEFAULT nextval('product.scope_constraint_seq'::regclass) NOT NULL,
	"reference_id" bigint,
	"constraint_text" text,
	"category" varchar(100),
	"impact" text,
	"full_json" text,
	"created_by" varchar(100),
	"created_at" timestamp,
	"modified_by" varchar(100),
	"modified_at" timestamp,
	"is_deleted" boolean DEFAULT false
);
--> statement-breakpoint
CREATE TABLE "product"."scope_definition" (
	"id" bigint PRIMARY KEY DEFAULT nextval('product.scope_definition_seq'::regclass) NOT NULL,
	"project_name" varchar(255),
	"product_vision" text,
	"initial_requirements" text,
	"known_constraints" text,
	"stakeholder_needs" text,
	"target_users" text,
	"scope_statement" text,
	"executive_summary" text,
	"full_json" text,
	"created_by" varchar(100),
	"user_email" varchar(100),
	"created_at" timestamp,
	"modified_by" varchar(100),
	"modified_at" timestamp,
	"is_deleted" boolean DEFAULT false,
	"execution_id" varchar(255) DEFAULT NULL
);
--> statement-breakpoint
CREATE TABLE "product"."scope_deliverable" (
	"id" bigint PRIMARY KEY DEFAULT nextval('product.scope_deliverable_seq'::regclass) NOT NULL,
	"reference_id" bigint,
	"name" varchar(255),
	"description" text,
	"type" varchar(100),
	"acceptance_criteria" text,
	"full_json" text,
	"created_by" varchar(100),
	"created_at" timestamp,
	"modified_by" varchar(100),
	"modified_at" timestamp,
	"is_deleted" boolean DEFAULT false
);
--> statement-breakpoint
CREATE TABLE "product"."scope_item" (
	"id" bigint PRIMARY KEY DEFAULT nextval('product.scope_item_seq'::regclass) NOT NULL,
	"reference_id" bigint,
	"title" varchar(255),
	"description" text,
	"category" varchar(100),
	"scope_type" varchar(50),
	"full_json" text,
	"created_by" varchar(100),
	"created_at" timestamp,
	"modified_by" varchar(100),
	"modified_at" timestamp,
	"is_deleted" boolean DEFAULT false
);
--> statement-breakpoint
CREATE TABLE "product"."team_system_api" (
	"id" bigint PRIMARY KEY DEFAULT nextval('product.team_system_api_seq'::regclass) NOT NULL,
	"team_id" bigint NOT NULL,
	"system_name" varchar(255) NOT NULL,
	"category" varchar(100),
	"created_by" varchar(255) NOT NULL,
	"created_at" timestamp NOT NULL,
	"modified_by" varchar(255),
	"modified_at" timestamp,
	"is_deleted" boolean DEFAULT false NOT NULL
);
--> statement-breakpoint
CREATE TABLE "product"."team_configurator" (
	"id" bigint PRIMARY KEY DEFAULT nextval('product.team_configurator_seq'::regclass) NOT NULL,
	"provider" varchar(50) NOT NULL,
	"instance_url" varchar(500) NOT NULL,
	"mapping_type" varchar(100) NOT NULL,
	"team_data" text NOT NULL,
	"created_by" varchar(255) NOT NULL,
	"created_at" timestamp NOT NULL,
	"modified_at" timestamp
);
--> statement-breakpoint
CREATE TABLE "product"."scope_artifact_audit" (
	"id" bigint PRIMARY KEY DEFAULT nextval('product.scope_artifact_audit_seq'::regclass) NOT NULL,
	"artifact_type" varchar(100),
	"artifact_id" bigint,
	"version" integer,
	"revision_data" text,
	"created_by" varchar(100),
	"created_at" timestamp,
	"execution_id" varchar(255)
);
--> statement-breakpoint
CREATE TABLE "product"."prd_solution" (
	"id" bigint PRIMARY KEY NOT NULL,
	"created_at" timestamp(6) NOT NULL,
	"created_by" varchar(100) NOT NULL,
	"is_deleted" boolean NOT NULL,
	"modified_at" timestamp(6),
	"modified_by" varchar(100),
	"full_json" text,
	"prd_doc_generation_id" bigint NOT NULL
);
--> statement-breakpoint
CREATE TABLE "product"."prd_user_story" (
	"id" bigint PRIMARY KEY NOT NULL,
	"created_at" timestamp(6) NOT NULL,
	"created_by" varchar(100) NOT NULL,
	"is_deleted" boolean NOT NULL,
	"modified_at" timestamp(6),
	"modified_by" varchar(100),
	"full_json" text,
	"prd_doc_generation_id" bigint NOT NULL
);
--> statement-breakpoint
CREATE TABLE "product"."epic_dependencies" (
	"id" bigint PRIMARY KEY NOT NULL,
	"created_at" timestamp(6) NOT NULL,
	"created_by" varchar(100) NOT NULL,
	"is_deleted" boolean NOT NULL,
	"modified_at" timestamp(6),
	"modified_by" varchar(100),
	"depends_on_epic_logical_id" varchar(50) NOT NULL,
	"epic_id" bigint NOT NULL
);
--> statement-breakpoint
CREATE TABLE "product"."team_mapping" (
	"id" bigint PRIMARY KEY DEFAULT nextval('product.team_mapping_seq'::regclass) NOT NULL,
	"provider" varchar(50) NOT NULL,
	"instance_url" varchar(500) NOT NULL,
	"integration_type" varchar(100),
	"mapping_type" varchar(100) NOT NULL,
	"team_id" varchar(255) NOT NULL,
	"team_name" varchar(500),
	"source_type" varchar(100),
	"metadata_json" text,
	"created_by" varchar(100) NOT NULL,
	"created_at" timestamp NOT NULL,
	"modified_by" varchar(100),
	"modified_at" timestamp,
	"is_deleted" boolean DEFAULT false NOT NULL,
	CONSTRAINT "idx_team_mapping_unique" UNIQUE("provider","instance_url","mapping_type","team_id","created_by")
);
--> statement-breakpoint
CREATE TABLE "product"."team_capability" (
	"id" bigint PRIMARY KEY DEFAULT nextval('product.team_capability_seq'::regclass) NOT NULL,
	"team_id" bigint NOT NULL,
	"capability_name" varchar(255) NOT NULL,
	"category" varchar(100),
	"created_by" varchar(255) NOT NULL,
	"created_at" timestamp NOT NULL,
	"modified_by" varchar(255),
	"modified_at" timestamp,
	"is_deleted" boolean DEFAULT false NOT NULL
);
--> statement-breakpoint
CREATE TABLE "product"."goal_plan_goal" (
	"id" bigint PRIMARY KEY DEFAULT nextval('product.goal_plan_goal_seq'::regclass) NOT NULL,
	"goal_plan_generation_id" bigint NOT NULL,
	"full_json" text,
	"created_by" varchar(100) NOT NULL,
	"created_at" timestamp NOT NULL,
	"modified_by" varchar(100),
	"modified_at" timestamp,
	"is_deleted" boolean DEFAULT false NOT NULL
);
--> statement-breakpoint
CREATE TABLE "product"."idea" (
	"id" bigint PRIMARY KEY DEFAULT nextval('product.idea_seq'::regclass) NOT NULL,
	"ideation_doc_generation_id" bigint NOT NULL,
	"logical_id" varchar(255) NOT NULL,
	"category" varchar(255),
	"full_json" jsonb,
	"created_by" varchar(100) NOT NULL,
	"created_at" timestamp NOT NULL,
	"modified_by" varchar(100),
	"modified_at" timestamp,
	"is_deleted" boolean DEFAULT false NOT NULL
);
--> statement-breakpoint
CREATE TABLE "product"."competitive_analysis_audit" (
	"id" bigint PRIMARY KEY DEFAULT nextval('product.competitive_analysis_audit_seq'::regclass) NOT NULL,
	"competitive_analysis_type" varchar(100),
	"competitive_analysis_doc_id" bigint NOT NULL,
	"execution_id" varchar(255),
	"version" integer,
	"revision_data" jsonb DEFAULT '{}'::jsonb,
	"created_by" varchar(255),
	"created_at" timestamp DEFAULT CURRENT_TIMESTAMP
);
--> statement-breakpoint
CREATE TABLE "product"."user_story" (
	"id" bigint PRIMARY KEY DEFAULT nextval('product.user_story_seq'::regclass) NOT NULL,
	"feature_id" bigint,
	"epic_id" bigint,
	"document_generation_id" bigint,
	"title" varchar(500) NOT NULL,
	"user_stories" text NOT NULL,
	"created_by" varchar(100) NOT NULL,
	"created_at" timestamp DEFAULT CURRENT_TIMESTAMP NOT NULL,
	"modified_by" varchar(100),
	"modified_at" timestamp,
	"is_deleted" boolean DEFAULT false NOT NULL,
	"jira_id" varchar(50),
	"jira_link" varchar(1000),
	"ado_id" varchar(255),
	"ado_link" varchar(500)
);
--> statement-breakpoint
CREATE TABLE "product"."alm_publication_history" (
	"id" bigserial PRIMARY KEY NOT NULL,
	"artifact_type" varchar(50) NOT NULL,
	"artifact_id" bigint NOT NULL,
	"provider" varchar(50),
	"alm_id" varchar(255),
	"alm_key" varchar(255),
	"alm_link" varchar(500),
	"parent_alm_key" varchar(255),
	"project_key" varchar(100),
	"status" varchar(50),
	"error_code" varchar(100),
	"error_message" text,
	"published_by" varchar(255),
	"published_at" timestamp
);
--> statement-breakpoint
CREATE TABLE "product"."competitive_analysis_doc_generation" (
	"id" bigint PRIMARY KEY DEFAULT nextval('product.competitive_analysis_doc_generation_seq'::regclass) NOT NULL,
	"focus_area" text,
	"competitor_industry" varchar(255),
	"knowledge_base_ids" text,
	"comparing_company" varchar(255),
	"company_website" text,
	"compare_against" text,
	"status" varchar(50),
	"error_message" text,
	"full_json" jsonb DEFAULT '{}'::jsonb,
	"user_email" varchar(255),
	"execution_id" varchar(255),
	"is_deleted" boolean DEFAULT false,
	"created_at" timestamp DEFAULT CURRENT_TIMESTAMP,
	"updated_at" timestamp DEFAULT CURRENT_TIMESTAMP,
	"target_industry" varchar(255),
	"knowledge_base_id" varchar(255),
	"title" varchar(255),
	"mode" varchar(50),
	"custom_focus_area" text,
	"focus_area_source_type" varchar(100),
	"focus_area_source_id" varchar(255),
	"focus_area_context" text,
	"reference_competitors" text,
	"competitor_website" varchar(255),
	"input_source_type" varchar(100),
	"input_source_id" varchar(255),
	"input_source_description" text,
	"sales_context" text,
	"pptx_template_id" varchar(255),
	"file_name" text,
	"research_report" text,
	"analyzing_at" timestamp,
	"completed_at" timestamp,
	"executive_summary" text,
	"industry_standards" text,
	"best_practices" text,
	"common_pitfalls" text,
	"product_gaps" text,
	"opportunities" text,
	"code_comparison" text
);
--> statement-breakpoint
ALTER TABLE "product"."epic_goals" ADD CONSTRAINT "fk_epic_goal" FOREIGN KEY ("epic_id") REFERENCES "product"."epic"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "product"."epic_success_metrics" ADD CONSTRAINT "fk_epic_success_metric" FOREIGN KEY ("epic_id") REFERENCES "product"."epic"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "product"."feature" ADD CONSTRAINT "fk_feature_epic" FOREIGN KEY ("epic_id") REFERENCES "product"."epic"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "product"."feature" ADD CONSTRAINT "fkg9rr86vgdnalehukuipdb0w0v" FOREIGN KEY ("document_generation_id") REFERENCES "product"."document_generation"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "product"."acceptance_criteria" ADD CONSTRAINT "fkafv332yoxx7ts3ja9uk4ne40g" FOREIGN KEY ("story_id") REFERENCES "product"."user_story"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "product"."acceptance_criteria" ADD CONSTRAINT "fkh8njnamlmd5o7lbn2wwxjnjl6" FOREIGN KEY ("feature_id") REFERENCES "product"."feature"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "product"."epic" ADD CONSTRAINT "fk_epic_document" FOREIGN KEY ("document_generation_id") REFERENCES "product"."document_generation"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "product"."feature_dependencies" ADD CONSTRAINT "fk_feature_dependency" FOREIGN KEY ("feature_id") REFERENCES "product"."feature"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "product"."goal_plan_key_result" ADD CONSTRAINT "goal_plan_key_result_goal_plan_generation_id_fkey" FOREIGN KEY ("goal_plan_generation_id") REFERENCES "product"."goal_plan_generation"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "product"."goal_plan_key_result" ADD CONSTRAINT "goal_plan_key_result_goal_plan_objective_id_fkey" FOREIGN KEY ("goal_plan_objective_id") REFERENCES "product"."goal_plan_objective"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "product"."goal_plan_objective" ADD CONSTRAINT "goal_plan_objective_goal_plan_generation_id_fkey" FOREIGN KEY ("goal_plan_generation_id") REFERENCES "product"."goal_plan_generation"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "product"."prd_persona" ADD CONSTRAINT "fk7v2t3doacsgwlpptuxouppkao" FOREIGN KEY ("prd_doc_generation_id") REFERENCES "product"."prd_doc_generation"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "product"."prd_acceptance_criteria" ADD CONSTRAINT "fk7omln36ddd6mthaaugh8nmt7k" FOREIGN KEY ("prd_doc_generation_id") REFERENCES "product"."prd_doc_generation"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "product"."prd_non_functional_requirement" ADD CONSTRAINT "fkn1pro1kntnbq6a1t75c1c27pa" FOREIGN KEY ("prd_doc_generation_id") REFERENCES "product"."prd_doc_generation"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "product"."prd_dependency_risk" ADD CONSTRAINT "fkqqmu5n2porcof6arjb1a7ohed" FOREIGN KEY ("prd_doc_generation_id") REFERENCES "product"."prd_doc_generation"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "product"."prd_functional_requirement" ADD CONSTRAINT "fkm9j7l2kc5yy8t6kb7xn1whv1j" FOREIGN KEY ("prd_doc_generation_id") REFERENCES "product"."prd_doc_generation"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "product"."prd_problem_statement" ADD CONSTRAINT "fka81xeoqgs0g7c4ivfey49cgr6" FOREIGN KEY ("prd_doc_generation_id") REFERENCES "product"."prd_doc_generation"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "product"."prd_scope" ADD CONSTRAINT "fkp0a58tblru2ub6t2pjhmr02yl" FOREIGN KEY ("prd_doc_generation_id") REFERENCES "product"."prd_doc_generation"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "product"."prd_success_metric" ADD CONSTRAINT "fkm7x9wn42133u5w4vpyk0qq33b" FOREIGN KEY ("prd_doc_generation_id") REFERENCES "product"."prd_doc_generation"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "product"."team_system_api" ADD CONSTRAINT "fk_team_system_api_team" FOREIGN KEY ("team_id") REFERENCES "product"."team_mapping"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "product"."prd_solution" ADD CONSTRAINT "fk44ysb9p84q7nu9gq7biierssp" FOREIGN KEY ("prd_doc_generation_id") REFERENCES "product"."prd_doc_generation"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "product"."prd_user_story" ADD CONSTRAINT "fk8lyof1sq2l3r00p2ugmdm9ctt" FOREIGN KEY ("prd_doc_generation_id") REFERENCES "product"."prd_doc_generation"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "product"."epic_dependencies" ADD CONSTRAINT "fk_epic_dependency" FOREIGN KEY ("epic_id") REFERENCES "product"."epic"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "product"."team_capability" ADD CONSTRAINT "fk_team_capability_team" FOREIGN KEY ("team_id") REFERENCES "product"."team_mapping"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "product"."goal_plan_goal" ADD CONSTRAINT "goal_plan_goal_goal_plan_generation_id_fkey" FOREIGN KEY ("goal_plan_generation_id") REFERENCES "product"."goal_plan_generation"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "product"."idea" ADD CONSTRAINT "idea_ideation_doc_generation_id_fkey" FOREIGN KEY ("ideation_doc_generation_id") REFERENCES "product"."ideation_doc_generation"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "product"."competitive_analysis_audit" ADD CONSTRAINT "competitive_analysis_audit_doc_id_fkey" FOREIGN KEY ("competitive_analysis_doc_id") REFERENCES "product"."competitive_analysis_doc_generation"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "product"."user_story" ADD CONSTRAINT "fkd7pdcvsqyka7y7i6usss5awcy" FOREIGN KEY ("epic_id") REFERENCES "product"."epic"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "product"."user_story" ADD CONSTRAINT "fkk7k7cg7hw6jq9rg4mm0me35vb" FOREIGN KEY ("feature_id") REFERENCES "product"."feature"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "product"."user_story" ADD CONSTRAINT "fkkqsk1j4vtn2lsw1rdtlj9nk2p" FOREIGN KEY ("document_generation_id") REFERENCES "product"."document_generation"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "idx_art_audit_lookup" ON "product"."artifact_audit" USING btree ("artifact_type" int8_ops,"artifact_id" int8_ops);--> statement-breakpoint
CREATE INDEX "idx_doc_gen_is_deleted" ON "product"."document_generation" USING btree ("is_deleted" bool_ops);--> statement-breakpoint
CREATE INDEX "idx_doc_gen_type" ON "product"."document_generation" USING btree ("type" text_ops);--> statement-breakpoint
CREATE INDEX "idx_acceptance_feature" ON "product"."acceptance_criteria" USING btree ("feature_id" int8_ops);--> statement-breakpoint
CREATE INDEX "idx_acceptance_story" ON "product"."acceptance_criteria" USING btree ("story_id" int8_ops);--> statement-breakpoint
CREATE INDEX "idx_field_mapping_lookup" ON "product"."field_mapping" USING btree ("provider" text_ops,"instance_url" text_ops,"created_by" text_ops);--> statement-breakpoint
CREATE INDEX "idx_epic_doc_id" ON "product"."epic" USING btree ("document_generation_id" int8_ops);--> statement-breakpoint
CREATE INDEX "idx_goal_plan_key_result_gen_id" ON "product"."goal_plan_key_result" USING btree ("goal_plan_generation_id" int8_ops);--> statement-breakpoint
CREATE INDEX "idx_goal_plan_key_result_obj_id" ON "product"."goal_plan_key_result" USING btree ("goal_plan_objective_id" int8_ops);--> statement-breakpoint
CREATE INDEX "idx_goal_plan_audit_type_id" ON "product"."goal_plan_artifact_audit" USING btree ("artifact_type" int8_ops,"artifact_id" int8_ops);--> statement-breakpoint
CREATE INDEX "idx_goal_plan_generation_user" ON "product"."goal_plan_generation" USING btree ("user_email" text_ops);--> statement-breakpoint
CREATE INDEX "idx_ideation_audit_type_id" ON "product"."ideation_artifact_audit" USING btree ("artifact_type" int8_ops,"artifact_id" int8_ops);--> statement-breakpoint
CREATE INDEX "idx_goal_plan_objective_gen_id" ON "product"."goal_plan_objective" USING btree ("goal_plan_generation_id" int8_ops);--> statement-breakpoint
CREATE INDEX "idx_ideation_doc_gen_execution" ON "product"."ideation_doc_generation" USING btree ("execution_id" text_ops);--> statement-breakpoint
CREATE INDEX "idx_ideation_doc_gen_user" ON "product"."ideation_doc_generation" USING btree ("user_email" text_ops);--> statement-breakpoint
CREATE INDEX "idx_market_research_doc_user" ON "product"."market_research_doc_generation" USING btree ("user_email" text_ops);--> statement-breakpoint
CREATE INDEX "idx_market_research_audit_doc_id" ON "product"."market_research_audit" USING btree ("market_research_doc_id" int8_ops);--> statement-breakpoint
CREATE INDEX "idx_scope_assumption_is_deleted" ON "product"."scope_assumption" USING btree ("is_deleted" bool_ops);--> statement-breakpoint
CREATE INDEX "idx_scope_assumption_reference_id" ON "product"."scope_assumption" USING btree ("reference_id" int8_ops);--> statement-breakpoint
CREATE INDEX "idx_scope_constraint_is_deleted" ON "product"."scope_constraint" USING btree ("is_deleted" bool_ops);--> statement-breakpoint
CREATE INDEX "idx_scope_constraint_reference_id" ON "product"."scope_constraint" USING btree ("reference_id" int8_ops);--> statement-breakpoint
CREATE INDEX "idx_scope_definition_created_by" ON "product"."scope_definition" USING btree ("created_by" text_ops);--> statement-breakpoint
CREATE INDEX "idx_scope_definition_is_deleted" ON "product"."scope_definition" USING btree ("is_deleted" bool_ops);--> statement-breakpoint
CREATE INDEX "idx_scope_definition_user_email" ON "product"."scope_definition" USING btree ("user_email" text_ops);--> statement-breakpoint
CREATE INDEX "idx_scope_deliverable_is_deleted" ON "product"."scope_deliverable" USING btree ("is_deleted" bool_ops);--> statement-breakpoint
CREATE INDEX "idx_scope_deliverable_reference_id" ON "product"."scope_deliverable" USING btree ("reference_id" int8_ops);--> statement-breakpoint
CREATE INDEX "idx_scope_item_is_deleted" ON "product"."scope_item" USING btree ("is_deleted" bool_ops);--> statement-breakpoint
CREATE INDEX "idx_scope_item_reference_id" ON "product"."scope_item" USING btree ("reference_id" int8_ops);--> statement-breakpoint
CREATE INDEX "idx_team_system_api_name" ON "product"."team_system_api" USING btree ("team_id" bool_ops,"system_name" bool_ops,"is_deleted" text_ops);--> statement-breakpoint
CREATE INDEX "idx_team_system_api_team_deleted" ON "product"."team_system_api" USING btree ("team_id" bool_ops,"is_deleted" int8_ops);--> statement-breakpoint
CREATE INDEX "idx_team_system_api_team_id" ON "product"."team_system_api" USING btree ("team_id" int8_ops);--> statement-breakpoint
CREATE INDEX "idx_team_configurator_lookup" ON "product"."team_configurator" USING btree ("provider" text_ops,"instance_url" text_ops,"mapping_type" text_ops,"created_by" text_ops);--> statement-breakpoint
CREATE INDEX "idx_scope_artifact_audit_artifact_id" ON "product"."scope_artifact_audit" USING btree ("artifact_id" int8_ops);--> statement-breakpoint
CREATE INDEX "idx_scope_artifact_audit_type" ON "product"."scope_artifact_audit" USING btree ("artifact_type" text_ops);--> statement-breakpoint
CREATE INDEX "idx_scope_artifact_audit_type_id_version" ON "product"."scope_artifact_audit" USING btree ("artifact_type" int8_ops,"artifact_id" int8_ops,"version" text_ops);--> statement-breakpoint
CREATE INDEX "idx_team_mapping_mapping_type" ON "product"."team_mapping" USING btree ("mapping_type" text_ops);--> statement-breakpoint
CREATE INDEX "idx_team_mapping_provider_instance" ON "product"."team_mapping" USING btree ("provider" text_ops,"instance_url" text_ops);--> statement-breakpoint
CREATE INDEX "idx_team_capability_name" ON "product"."team_capability" USING btree ("team_id" bool_ops,"capability_name" bool_ops,"is_deleted" text_ops);--> statement-breakpoint
CREATE INDEX "idx_team_capability_team_deleted" ON "product"."team_capability" USING btree ("team_id" bool_ops,"is_deleted" int8_ops);--> statement-breakpoint
CREATE INDEX "idx_team_capability_team_id" ON "product"."team_capability" USING btree ("team_id" int8_ops);--> statement-breakpoint
CREATE INDEX "idx_goal_plan_goal_gen_id" ON "product"."goal_plan_goal" USING btree ("goal_plan_generation_id" int8_ops);--> statement-breakpoint
CREATE INDEX "idx_idea_doc_gen_id" ON "product"."idea" USING btree ("ideation_doc_generation_id" int8_ops);--> statement-breakpoint
CREATE INDEX "idx_idea_logical_id" ON "product"."idea" USING btree ("logical_id" int8_ops,"ideation_doc_generation_id" int8_ops);--> statement-breakpoint
CREATE INDEX "idx_ca_audit_doc_id" ON "product"."competitive_analysis_audit" USING btree ("competitive_analysis_doc_id" int8_ops);--> statement-breakpoint
CREATE INDEX "idx_ca_audit_execution_id" ON "product"."competitive_analysis_audit" USING btree ("execution_id" text_ops);--> statement-breakpoint
CREATE INDEX "idx_ca_audit_type_doc_execution" ON "product"."competitive_analysis_audit" USING btree ("competitive_analysis_type" text_ops,"competitive_analysis_doc_id" int8_ops,"execution_id" text_ops);--> statement-breakpoint
CREATE INDEX "idx_alm_history_artifact" ON "product"."alm_publication_history" USING btree ("artifact_type" text_ops,"artifact_id" text_ops);--> statement-breakpoint
CREATE INDEX "idx_alm_history_provider" ON "product"."alm_publication_history" USING btree ("provider" text_ops);--> statement-breakpoint
CREATE INDEX "idx_alm_history_published_at" ON "product"."alm_publication_history" USING btree ("published_at" timestamp_ops);--> statement-breakpoint
CREATE INDEX "idx_alm_history_published_by" ON "product"."alm_publication_history" USING btree ("published_by" text_ops);--> statement-breakpoint
CREATE INDEX "idx_alm_history_status" ON "product"."alm_publication_history" USING btree ("status" text_ops);--> statement-breakpoint
CREATE INDEX "idx_ca_doc_generation_execution_id" ON "product"."competitive_analysis_doc_generation" USING btree ("execution_id" text_ops);--> statement-breakpoint
CREATE INDEX "idx_ca_doc_generation_status" ON "product"."competitive_analysis_doc_generation" USING btree ("status" text_ops);--> statement-breakpoint
CREATE INDEX "idx_ca_doc_generation_user_deleted" ON "product"."competitive_analysis_doc_generation" USING btree ("user_email" text_ops,"is_deleted" bool_ops);
*/