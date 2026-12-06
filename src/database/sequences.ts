import { sql } from 'drizzle-orm';
import type { Database } from './database.types';

/**
 * Which sequence each product table takes its ids from, exactly as the Java service's Hibernate entities
 * declare them (@SequenceGenerator, all with allocationSize = 1).
 *
 * Always insert with an explicit id from here. Never rely on the column default: for `artifact_audit` the
 * default uses `artifact_audit_id_seq`, while Hibernate uses `artifact_audit_seq`, so mixing the two would
 * hand out duplicate ids once both services write to the same database. 15 tables have no default at all.
 *
 * `alm_publication_history` is the one IDENTITY entity in Hibernate; it uses the column's own sequence.
 * test/schema-contract.e2e-spec.ts checks this map against the live database.
 */
export const ID_SEQUENCES = {
  acceptance_criteria: 'acceptance_criteria_seq',
  alm_publication_history: 'alm_publication_history_id_seq',
  artifact_audit: 'artifact_audit_seq',
  competitive_analysis_audit: 'competitive_analysis_audit_seq',
  competitive_analysis_doc_generation: 'competitive_analysis_doc_generation_seq',
  document_generation: 'document_generation_seq',
  epic: 'epic_seq',
  epic_dependencies: 'epic_dependencies_seq',
  epic_goals: 'epic_goals_seq',
  epic_success_metrics: 'epic_success_metrics_seq',
  feature: 'feature_seq',
  feature_dependencies: 'feature_dependencies_seq',
  field_mapping: 'field_mapping_seq',
  goal_plan_artifact_audit: 'goal_plan_artifact_audit_seq',
  goal_plan_generation: 'goal_plan_generation_seq',
  goal_plan_goal: 'goal_plan_goal_seq',
  goal_plan_key_result: 'goal_plan_key_result_seq',
  goal_plan_objective: 'goal_plan_objective_seq',
  idea: 'idea_seq',
  ideation_artifact_audit: 'ideation_artifact_audit_seq',
  ideation_doc_generation: 'ideation_doc_generation_seq',
  market_research_audit: 'market_research_audit_seq',
  market_research_doc_generation: 'market_research_doc_generation_seq',
  prd_acceptance_criteria: 'prd_acceptance_criteria_seq',
  prd_artifact_audit: 'prd_artifact_audit_seq',
  prd_dependency_risk: 'prd_dependency_risk_seq',
  prd_doc_generation: 'prd_doc_generation_seq',
  prd_functional_requirement: 'prd_functional_req_seq',
  prd_non_functional_requirement: 'prd_non_functional_req_seq',
  prd_persona: 'prd_persona_seq',
  prd_problem_statement: 'prd_problem_statement_seq',
  prd_scope: 'prd_scope_seq',
  prd_solution: 'prd_solution_seq',
  prd_success_metric: 'prd_success_metric_seq',
  prd_user_story: 'prd_user_story_seq',
  scope_artifact_audit: 'scope_artifact_audit_seq',
  scope_assumption: 'scope_assumption_seq',
  scope_constraint: 'scope_constraint_seq',
  scope_definition: 'scope_definition_seq',
  scope_deliverable: 'scope_deliverable_seq',
  scope_item: 'scope_item_seq',
  team_capability: 'team_capability_seq',
  team_configurator: 'team_configurator_seq',
  team_mapping: 'team_mapping_seq',
  team_system_api: 'team_system_api_seq',
  user_story: 'user_story_seq'
} as const;

export type ProductTable = keyof typeof ID_SEQUENCES;

/** Next id for a product table, from the same sequence the Java service uses. Pass the transaction when inside one. */
export async function nextId(db: Pick<Database, 'execute'>, table: ProductTable): Promise<number> {
  const seq = ID_SEQUENCES[table];
  const result = await db.execute<{ id: string }>(sql`select nextval(${`product.${seq}`}::regclass) as id`);
  const id = Number(result.rows[0]?.id);
  if (!Number.isSafeInteger(id)) throw new Error(`Sequence product.${seq} returned an id outside the safe integer range`);
  return id;
}
