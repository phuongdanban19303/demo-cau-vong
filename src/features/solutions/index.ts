export {
  SolutionsView,
  type SolutionsRoadmapPayload,
  type SolutionsViewProps,
} from './components/SolutionsView';
export { clearStudyLesson, useStudyLessonId } from './services/studyLessonRoute';
export {
  LearningMaterialDetail,
  type LearningMaterialDetailProps,
} from './components/LearningMaterialDetail';
export {
  LEARNING_MATERIALS,
  MATERIAL_CARD_COPY,
  MATERIAL_VIDEO_TESTS,
  getMaterialCardCopy,
} from './data/solutions.data';
export { SHEET_EXERCISES, SHEET_EXERCISE_QUIZZES } from './data/sheetExercises.data';
export { STUDY_TOPICS, type StudyTopicOption } from './data/studyTopics.data';
export { UNIFIED_LESSONS } from './data/unifiedLessons.data';
export { LEGACY_SOURCE_TARGETS, LEGACY_SOURCE_BY_ID } from './data/legacySourceMap.data';
export {
  consolidateSavedLessonIds,
  computeUnifiedProgress,
  lessonMatchesAge,
  resolveTargetLessonId,
  resolveUnifiedLessonTarget,
  toggleSavedLessonIds,
} from './services/unifiedCatalog';
export {
  evaluateUnifiedLessonSuitability,
  type ChildMaterialMatchInput,
  type MaterialSuitabilityResult,
} from './services/materialSuitability';
export { resolveChildStudyAge } from './services/studyCatalog';
export { StudyLessonPage, type StudyLessonPageProps } from './components/StudyLessonPage';
export { StudyIcon3D, type StudyIconVariant } from './components/StudyIcon3D';
export type {
  LearningMaterial,
  MaterialRelevanceFeedback,
  SolutionsContext,
  StudyTopicId,
  VideoChapter,
  VideoQuizQuestion,
  VisualCardItem,
} from './types/solution.types';
export type {
  LessonExample,
  LessonSourceCitation,
  LegacySourceTarget,
  StudyAge,
  UnifiedLesson,
} from './types/studyLesson.types';
