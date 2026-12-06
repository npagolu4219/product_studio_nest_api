import { eq, type Column } from 'drizzle-orm';

/**
 * Tables whose Hibernate entity carries `@Where(clause = "is_deleted = false")`. In the Java service every query
 * on them silently skips deleted rows. Drizzle has no such hidden filter, so every query on these tables must
 * add `notDeleted(table.isDeleted)` itself.
 *
 * The three team_* tables also have is_deleted, but the Java service filters them explicitly in each query
 * (e.g. findByTeamIdAndCapabilityNameAndIsDeletedFalse), so they're not listed here.
 * test/schema-contract.e2e-spec.ts checks each of these has the column.
 */
export const SOFT_DELETE_FILTERED_TABLES = [
  'acceptance_criteria',
  'competitive_analysis_doc_generation',
  'document_generation',
  'epic',
  'epic_dependencies',
  'epic_goals',
  'epic_success_metrics',
  'feature',
  'feature_dependencies',
  'goal_plan_generation',
  'goal_plan_goal',
  'goal_plan_key_result',
  'goal_plan_objective',
  'idea',
  'ideation_doc_generation',
  'market_research_doc_generation',
  'prd_acceptance_criteria',
  'prd_dependency_risk',
  'prd_doc_generation',
  'prd_functional_requirement',
  'prd_non_functional_requirement',
  'prd_persona',
  'prd_problem_statement',
  'prd_scope',
  'prd_solution',
  'prd_success_metric',
  'prd_user_story',
  'scope_assumption',
  'scope_constraint',
  'scope_definition',
  'scope_deliverable',
  'scope_item',
  'user_story'
] as const;

/** The condition Hibernate's @Where adds: `is_deleted = false`. */
export function notDeleted(isDeleted: Column) {
  return eq(isDeleted, false);
}
