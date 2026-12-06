// GENERATED from the product schema by `npm run db:pull` (drizzle-kit pull + scripts/db/sync-schema.mjs).
// Do not edit by hand: change the Liquibase scripts, reload the local DB, and pull again.
// Relations between product tables (from foreign keys).
/* eslint-disable */
import { relations } from "drizzle-orm/relations";
import { epic, epicGoals, epicSuccessMetrics, feature, documentGeneration, userStory, acceptanceCriteria, featureDependencies, goalPlanGeneration, goalPlanKeyResult, goalPlanObjective, prdDocGeneration, prdPersona, prdAcceptanceCriteria, prdNonFunctionalRequirement, prdDependencyRisk, prdFunctionalRequirement, prdProblemStatement, prdScope, prdSuccessMetric, teamMapping, teamSystemApi, prdSolution, prdUserStory, epicDependencies, teamCapability, goalPlanGoal, ideationDocGeneration, idea, competitiveAnalysisDocGeneration, competitiveAnalysisAudit } from "./product.schema";

export const epicGoalsRelations = relations(epicGoals, ({one}) => ({
	epic: one(epic, {
		fields: [epicGoals.epicId],
		references: [epic.id]
	}),
}));

export const epicRelations = relations(epic, ({one, many}) => ({
	epicGoals: many(epicGoals),
	epicSuccessMetrics: many(epicSuccessMetrics),
	features: many(feature),
	documentGeneration: one(documentGeneration, {
		fields: [epic.documentGenerationId],
		references: [documentGeneration.id]
	}),
	epicDependencies: many(epicDependencies),
	userStories: many(userStory),
}));

export const epicSuccessMetricsRelations = relations(epicSuccessMetrics, ({one}) => ({
	epic: one(epic, {
		fields: [epicSuccessMetrics.epicId],
		references: [epic.id]
	}),
}));

export const featureRelations = relations(feature, ({one, many}) => ({
	epic: one(epic, {
		fields: [feature.epicId],
		references: [epic.id]
	}),
	documentGeneration: one(documentGeneration, {
		fields: [feature.documentGenerationId],
		references: [documentGeneration.id]
	}),
	acceptanceCriteria: many(acceptanceCriteria),
	featureDependencies: many(featureDependencies),
	userStories: many(userStory),
}));

export const documentGenerationRelations = relations(documentGeneration, ({many}) => ({
	features: many(feature),
	epics: many(epic),
	userStories: many(userStory),
}));

export const acceptanceCriteriaRelations = relations(acceptanceCriteria, ({one}) => ({
	userStory: one(userStory, {
		fields: [acceptanceCriteria.storyId],
		references: [userStory.id]
	}),
	feature: one(feature, {
		fields: [acceptanceCriteria.featureId],
		references: [feature.id]
	}),
}));

export const userStoryRelations = relations(userStory, ({one, many}) => ({
	acceptanceCriteria: many(acceptanceCriteria),
	epic: one(epic, {
		fields: [userStory.epicId],
		references: [epic.id]
	}),
	feature: one(feature, {
		fields: [userStory.featureId],
		references: [feature.id]
	}),
	documentGeneration: one(documentGeneration, {
		fields: [userStory.documentGenerationId],
		references: [documentGeneration.id]
	}),
}));

export const featureDependenciesRelations = relations(featureDependencies, ({one}) => ({
	feature: one(feature, {
		fields: [featureDependencies.featureId],
		references: [feature.id]
	}),
}));

export const goalPlanKeyResultRelations = relations(goalPlanKeyResult, ({one}) => ({
	goalPlanGeneration: one(goalPlanGeneration, {
		fields: [goalPlanKeyResult.goalPlanGenerationId],
		references: [goalPlanGeneration.id]
	}),
	goalPlanObjective: one(goalPlanObjective, {
		fields: [goalPlanKeyResult.goalPlanObjectiveId],
		references: [goalPlanObjective.id]
	}),
}));

export const goalPlanGenerationRelations = relations(goalPlanGeneration, ({many}) => ({
	goalPlanKeyResults: many(goalPlanKeyResult),
	goalPlanObjectives: many(goalPlanObjective),
	goalPlanGoals: many(goalPlanGoal),
}));

export const goalPlanObjectiveRelations = relations(goalPlanObjective, ({one, many}) => ({
	goalPlanKeyResults: many(goalPlanKeyResult),
	goalPlanGeneration: one(goalPlanGeneration, {
		fields: [goalPlanObjective.goalPlanGenerationId],
		references: [goalPlanGeneration.id]
	}),
}));

export const prdPersonaRelations = relations(prdPersona, ({one}) => ({
	prdDocGeneration: one(prdDocGeneration, {
		fields: [prdPersona.prdDocGenerationId],
		references: [prdDocGeneration.id]
	}),
}));

export const prdDocGenerationRelations = relations(prdDocGeneration, ({many}) => ({
	prdPersonas: many(prdPersona),
	prdAcceptanceCriteria: many(prdAcceptanceCriteria),
	prdNonFunctionalRequirements: many(prdNonFunctionalRequirement),
	prdDependencyRisks: many(prdDependencyRisk),
	prdFunctionalRequirements: many(prdFunctionalRequirement),
	prdProblemStatements: many(prdProblemStatement),
	prdScopes: many(prdScope),
	prdSuccessMetrics: many(prdSuccessMetric),
	prdSolutions: many(prdSolution),
	prdUserStories: many(prdUserStory),
}));

export const prdAcceptanceCriteriaRelations = relations(prdAcceptanceCriteria, ({one}) => ({
	prdDocGeneration: one(prdDocGeneration, {
		fields: [prdAcceptanceCriteria.prdDocGenerationId],
		references: [prdDocGeneration.id]
	}),
}));

export const prdNonFunctionalRequirementRelations = relations(prdNonFunctionalRequirement, ({one}) => ({
	prdDocGeneration: one(prdDocGeneration, {
		fields: [prdNonFunctionalRequirement.prdDocGenerationId],
		references: [prdDocGeneration.id]
	}),
}));

export const prdDependencyRiskRelations = relations(prdDependencyRisk, ({one}) => ({
	prdDocGeneration: one(prdDocGeneration, {
		fields: [prdDependencyRisk.prdDocGenerationId],
		references: [prdDocGeneration.id]
	}),
}));

export const prdFunctionalRequirementRelations = relations(prdFunctionalRequirement, ({one}) => ({
	prdDocGeneration: one(prdDocGeneration, {
		fields: [prdFunctionalRequirement.prdDocGenerationId],
		references: [prdDocGeneration.id]
	}),
}));

export const prdProblemStatementRelations = relations(prdProblemStatement, ({one}) => ({
	prdDocGeneration: one(prdDocGeneration, {
		fields: [prdProblemStatement.prdDocGenerationId],
		references: [prdDocGeneration.id]
	}),
}));

export const prdScopeRelations = relations(prdScope, ({one}) => ({
	prdDocGeneration: one(prdDocGeneration, {
		fields: [prdScope.prdDocGenerationId],
		references: [prdDocGeneration.id]
	}),
}));

export const prdSuccessMetricRelations = relations(prdSuccessMetric, ({one}) => ({
	prdDocGeneration: one(prdDocGeneration, {
		fields: [prdSuccessMetric.prdDocGenerationId],
		references: [prdDocGeneration.id]
	}),
}));

export const teamSystemApiRelations = relations(teamSystemApi, ({one}) => ({
	teamMapping: one(teamMapping, {
		fields: [teamSystemApi.teamId],
		references: [teamMapping.id]
	}),
}));

export const teamMappingRelations = relations(teamMapping, ({many}) => ({
	teamSystemApis: many(teamSystemApi),
	teamCapabilities: many(teamCapability),
}));

export const prdSolutionRelations = relations(prdSolution, ({one}) => ({
	prdDocGeneration: one(prdDocGeneration, {
		fields: [prdSolution.prdDocGenerationId],
		references: [prdDocGeneration.id]
	}),
}));

export const prdUserStoryRelations = relations(prdUserStory, ({one}) => ({
	prdDocGeneration: one(prdDocGeneration, {
		fields: [prdUserStory.prdDocGenerationId],
		references: [prdDocGeneration.id]
	}),
}));

export const epicDependenciesRelations = relations(epicDependencies, ({one}) => ({
	epic: one(epic, {
		fields: [epicDependencies.epicId],
		references: [epic.id]
	}),
}));

export const teamCapabilityRelations = relations(teamCapability, ({one}) => ({
	teamMapping: one(teamMapping, {
		fields: [teamCapability.teamId],
		references: [teamMapping.id]
	}),
}));

export const goalPlanGoalRelations = relations(goalPlanGoal, ({one}) => ({
	goalPlanGeneration: one(goalPlanGeneration, {
		fields: [goalPlanGoal.goalPlanGenerationId],
		references: [goalPlanGeneration.id]
	}),
}));

export const ideaRelations = relations(idea, ({one}) => ({
	ideationDocGeneration: one(ideationDocGeneration, {
		fields: [idea.ideationDocGenerationId],
		references: [ideationDocGeneration.id]
	}),
}));

export const ideationDocGenerationRelations = relations(ideationDocGeneration, ({many}) => ({
	ideas: many(idea),
}));

export const competitiveAnalysisAuditRelations = relations(competitiveAnalysisAudit, ({one}) => ({
	competitiveAnalysisDocGeneration: one(competitiveAnalysisDocGeneration, {
		fields: [competitiveAnalysisAudit.competitiveAnalysisDocId],
		references: [competitiveAnalysisDocGeneration.id]
	}),
}));

export const competitiveAnalysisDocGenerationRelations = relations(competitiveAnalysisDocGeneration, ({many}) => ({
	competitiveAnalysisAudits: many(competitiveAnalysisAudit),
}));