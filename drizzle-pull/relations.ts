import { relations } from "drizzle-orm/relations";
import { epicInProduct, epicGoalsInProduct, epicSuccessMetricsInProduct, featureInProduct, documentGenerationInProduct, userStoryInProduct, acceptanceCriteriaInProduct, featureDependenciesInProduct, goalPlanGenerationInProduct, goalPlanKeyResultInProduct, goalPlanObjectiveInProduct, prdDocGenerationInProduct, prdPersonaInProduct, prdAcceptanceCriteriaInProduct, prdNonFunctionalRequirementInProduct, prdDependencyRiskInProduct, prdFunctionalRequirementInProduct, prdProblemStatementInProduct, prdScopeInProduct, prdSuccessMetricInProduct, teamMappingInProduct, teamSystemApiInProduct, prdSolutionInProduct, prdUserStoryInProduct, epicDependenciesInProduct, teamCapabilityInProduct, goalPlanGoalInProduct, ideationDocGenerationInProduct, ideaInProduct, competitiveAnalysisDocGenerationInProduct, competitiveAnalysisAuditInProduct } from "./schema";

export const epicGoalsInProductRelations = relations(epicGoalsInProduct, ({one}) => ({
	epicInProduct: one(epicInProduct, {
		fields: [epicGoalsInProduct.epicId],
		references: [epicInProduct.id]
	}),
}));

export const epicInProductRelations = relations(epicInProduct, ({one, many}) => ({
	epicGoalsInProducts: many(epicGoalsInProduct),
	epicSuccessMetricsInProducts: many(epicSuccessMetricsInProduct),
	featureInProducts: many(featureInProduct),
	documentGenerationInProduct: one(documentGenerationInProduct, {
		fields: [epicInProduct.documentGenerationId],
		references: [documentGenerationInProduct.id]
	}),
	epicDependenciesInProducts: many(epicDependenciesInProduct),
	userStoryInProducts: many(userStoryInProduct),
}));

export const epicSuccessMetricsInProductRelations = relations(epicSuccessMetricsInProduct, ({one}) => ({
	epicInProduct: one(epicInProduct, {
		fields: [epicSuccessMetricsInProduct.epicId],
		references: [epicInProduct.id]
	}),
}));

export const featureInProductRelations = relations(featureInProduct, ({one, many}) => ({
	epicInProduct: one(epicInProduct, {
		fields: [featureInProduct.epicId],
		references: [epicInProduct.id]
	}),
	documentGenerationInProduct: one(documentGenerationInProduct, {
		fields: [featureInProduct.documentGenerationId],
		references: [documentGenerationInProduct.id]
	}),
	acceptanceCriteriaInProducts: many(acceptanceCriteriaInProduct),
	featureDependenciesInProducts: many(featureDependenciesInProduct),
	userStoryInProducts: many(userStoryInProduct),
}));

export const documentGenerationInProductRelations = relations(documentGenerationInProduct, ({many}) => ({
	featureInProducts: many(featureInProduct),
	epicInProducts: many(epicInProduct),
	userStoryInProducts: many(userStoryInProduct),
}));

export const acceptanceCriteriaInProductRelations = relations(acceptanceCriteriaInProduct, ({one}) => ({
	userStoryInProduct: one(userStoryInProduct, {
		fields: [acceptanceCriteriaInProduct.storyId],
		references: [userStoryInProduct.id]
	}),
	featureInProduct: one(featureInProduct, {
		fields: [acceptanceCriteriaInProduct.featureId],
		references: [featureInProduct.id]
	}),
}));

export const userStoryInProductRelations = relations(userStoryInProduct, ({one, many}) => ({
	acceptanceCriteriaInProducts: many(acceptanceCriteriaInProduct),
	epicInProduct: one(epicInProduct, {
		fields: [userStoryInProduct.epicId],
		references: [epicInProduct.id]
	}),
	featureInProduct: one(featureInProduct, {
		fields: [userStoryInProduct.featureId],
		references: [featureInProduct.id]
	}),
	documentGenerationInProduct: one(documentGenerationInProduct, {
		fields: [userStoryInProduct.documentGenerationId],
		references: [documentGenerationInProduct.id]
	}),
}));

export const featureDependenciesInProductRelations = relations(featureDependenciesInProduct, ({one}) => ({
	featureInProduct: one(featureInProduct, {
		fields: [featureDependenciesInProduct.featureId],
		references: [featureInProduct.id]
	}),
}));

export const goalPlanKeyResultInProductRelations = relations(goalPlanKeyResultInProduct, ({one}) => ({
	goalPlanGenerationInProduct: one(goalPlanGenerationInProduct, {
		fields: [goalPlanKeyResultInProduct.goalPlanGenerationId],
		references: [goalPlanGenerationInProduct.id]
	}),
	goalPlanObjectiveInProduct: one(goalPlanObjectiveInProduct, {
		fields: [goalPlanKeyResultInProduct.goalPlanObjectiveId],
		references: [goalPlanObjectiveInProduct.id]
	}),
}));

export const goalPlanGenerationInProductRelations = relations(goalPlanGenerationInProduct, ({many}) => ({
	goalPlanKeyResultInProducts: many(goalPlanKeyResultInProduct),
	goalPlanObjectiveInProducts: many(goalPlanObjectiveInProduct),
	goalPlanGoalInProducts: many(goalPlanGoalInProduct),
}));

export const goalPlanObjectiveInProductRelations = relations(goalPlanObjectiveInProduct, ({one, many}) => ({
	goalPlanKeyResultInProducts: many(goalPlanKeyResultInProduct),
	goalPlanGenerationInProduct: one(goalPlanGenerationInProduct, {
		fields: [goalPlanObjectiveInProduct.goalPlanGenerationId],
		references: [goalPlanGenerationInProduct.id]
	}),
}));

export const prdPersonaInProductRelations = relations(prdPersonaInProduct, ({one}) => ({
	prdDocGenerationInProduct: one(prdDocGenerationInProduct, {
		fields: [prdPersonaInProduct.prdDocGenerationId],
		references: [prdDocGenerationInProduct.id]
	}),
}));

export const prdDocGenerationInProductRelations = relations(prdDocGenerationInProduct, ({many}) => ({
	prdPersonaInProducts: many(prdPersonaInProduct),
	prdAcceptanceCriteriaInProducts: many(prdAcceptanceCriteriaInProduct),
	prdNonFunctionalRequirementInProducts: many(prdNonFunctionalRequirementInProduct),
	prdDependencyRiskInProducts: many(prdDependencyRiskInProduct),
	prdFunctionalRequirementInProducts: many(prdFunctionalRequirementInProduct),
	prdProblemStatementInProducts: many(prdProblemStatementInProduct),
	prdScopeInProducts: many(prdScopeInProduct),
	prdSuccessMetricInProducts: many(prdSuccessMetricInProduct),
	prdSolutionInProducts: many(prdSolutionInProduct),
	prdUserStoryInProducts: many(prdUserStoryInProduct),
}));

export const prdAcceptanceCriteriaInProductRelations = relations(prdAcceptanceCriteriaInProduct, ({one}) => ({
	prdDocGenerationInProduct: one(prdDocGenerationInProduct, {
		fields: [prdAcceptanceCriteriaInProduct.prdDocGenerationId],
		references: [prdDocGenerationInProduct.id]
	}),
}));

export const prdNonFunctionalRequirementInProductRelations = relations(prdNonFunctionalRequirementInProduct, ({one}) => ({
	prdDocGenerationInProduct: one(prdDocGenerationInProduct, {
		fields: [prdNonFunctionalRequirementInProduct.prdDocGenerationId],
		references: [prdDocGenerationInProduct.id]
	}),
}));

export const prdDependencyRiskInProductRelations = relations(prdDependencyRiskInProduct, ({one}) => ({
	prdDocGenerationInProduct: one(prdDocGenerationInProduct, {
		fields: [prdDependencyRiskInProduct.prdDocGenerationId],
		references: [prdDocGenerationInProduct.id]
	}),
}));

export const prdFunctionalRequirementInProductRelations = relations(prdFunctionalRequirementInProduct, ({one}) => ({
	prdDocGenerationInProduct: one(prdDocGenerationInProduct, {
		fields: [prdFunctionalRequirementInProduct.prdDocGenerationId],
		references: [prdDocGenerationInProduct.id]
	}),
}));

export const prdProblemStatementInProductRelations = relations(prdProblemStatementInProduct, ({one}) => ({
	prdDocGenerationInProduct: one(prdDocGenerationInProduct, {
		fields: [prdProblemStatementInProduct.prdDocGenerationId],
		references: [prdDocGenerationInProduct.id]
	}),
}));

export const prdScopeInProductRelations = relations(prdScopeInProduct, ({one}) => ({
	prdDocGenerationInProduct: one(prdDocGenerationInProduct, {
		fields: [prdScopeInProduct.prdDocGenerationId],
		references: [prdDocGenerationInProduct.id]
	}),
}));

export const prdSuccessMetricInProductRelations = relations(prdSuccessMetricInProduct, ({one}) => ({
	prdDocGenerationInProduct: one(prdDocGenerationInProduct, {
		fields: [prdSuccessMetricInProduct.prdDocGenerationId],
		references: [prdDocGenerationInProduct.id]
	}),
}));

export const teamSystemApiInProductRelations = relations(teamSystemApiInProduct, ({one}) => ({
	teamMappingInProduct: one(teamMappingInProduct, {
		fields: [teamSystemApiInProduct.teamId],
		references: [teamMappingInProduct.id]
	}),
}));

export const teamMappingInProductRelations = relations(teamMappingInProduct, ({many}) => ({
	teamSystemApiInProducts: many(teamSystemApiInProduct),
	teamCapabilityInProducts: many(teamCapabilityInProduct),
}));

export const prdSolutionInProductRelations = relations(prdSolutionInProduct, ({one}) => ({
	prdDocGenerationInProduct: one(prdDocGenerationInProduct, {
		fields: [prdSolutionInProduct.prdDocGenerationId],
		references: [prdDocGenerationInProduct.id]
	}),
}));

export const prdUserStoryInProductRelations = relations(prdUserStoryInProduct, ({one}) => ({
	prdDocGenerationInProduct: one(prdDocGenerationInProduct, {
		fields: [prdUserStoryInProduct.prdDocGenerationId],
		references: [prdDocGenerationInProduct.id]
	}),
}));

export const epicDependenciesInProductRelations = relations(epicDependenciesInProduct, ({one}) => ({
	epicInProduct: one(epicInProduct, {
		fields: [epicDependenciesInProduct.epicId],
		references: [epicInProduct.id]
	}),
}));

export const teamCapabilityInProductRelations = relations(teamCapabilityInProduct, ({one}) => ({
	teamMappingInProduct: one(teamMappingInProduct, {
		fields: [teamCapabilityInProduct.teamId],
		references: [teamMappingInProduct.id]
	}),
}));

export const goalPlanGoalInProductRelations = relations(goalPlanGoalInProduct, ({one}) => ({
	goalPlanGenerationInProduct: one(goalPlanGenerationInProduct, {
		fields: [goalPlanGoalInProduct.goalPlanGenerationId],
		references: [goalPlanGenerationInProduct.id]
	}),
}));

export const ideaInProductRelations = relations(ideaInProduct, ({one}) => ({
	ideationDocGenerationInProduct: one(ideationDocGenerationInProduct, {
		fields: [ideaInProduct.ideationDocGenerationId],
		references: [ideationDocGenerationInProduct.id]
	}),
}));

export const ideationDocGenerationInProductRelations = relations(ideationDocGenerationInProduct, ({many}) => ({
	ideaInProducts: many(ideaInProduct),
}));

export const competitiveAnalysisAuditInProductRelations = relations(competitiveAnalysisAuditInProduct, ({one}) => ({
	competitiveAnalysisDocGenerationInProduct: one(competitiveAnalysisDocGenerationInProduct, {
		fields: [competitiveAnalysisAuditInProduct.competitiveAnalysisDocId],
		references: [competitiveAnalysisDocGenerationInProduct.id]
	}),
}));

export const competitiveAnalysisDocGenerationInProductRelations = relations(competitiveAnalysisDocGenerationInProduct, ({many}) => ({
	competitiveAnalysisAuditInProducts: many(competitiveAnalysisAuditInProduct),
}));