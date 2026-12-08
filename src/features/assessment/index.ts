export {
  AssessmentFlow,
  type AssessmentCompletionPayload,
  type AssessmentFlowProps,
} from './components/AssessmentFlow';
export {
  AssessmentResultView,
  type AssessmentResultViewProps,
} from './components/AssessmentResultView';
export { ProblemSelector, type ProblemSelectorProps } from './components/ProblemSelector';
export {
  ADULT_SUPPORT_OPTIONS,
  COMMUNICATION_LEVEL_OPTIONS,
  OBSERVATION_ANSWER_OPTIONS,
  OBSERVATION_QUESTIONS,
  VISUAL_SUPPORT_OPTIONS,
  deriveAssessmentSummary,
  getSelectedCommunicationLevels,
  isCapabilitiesStarted,
  toggleCommunicationLevel,
  type ObservationQuestion,
} from './data/assessmentQuestions.data';
export { DEMO_PRESETS, PROBLEM_DOMAINS } from './data/problems.data';
export {
  GOAL_DEFINITIONS,
  RECOMMENDATION_RULES,
  REFERENCE_ONLY_MATERIAL_IDS,
  getGoalDefinitionById,
  getRecommendationsForAssessment,
  getRecommendedActivityIds,
  getRecommendedMaterialIds,
  isReferenceOnlyMaterial,
} from './data/recommendations.data';
export type {
  DemoPreset,
  PriorityLevel,
  ProblemDomain,
  ProblemId,
  SelectedProblem,
} from './types/problem.types';
