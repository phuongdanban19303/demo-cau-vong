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
export type {
  LearningMaterial,
  MaterialRelevanceFeedback,
  SolutionsContext,
  StudyTopicId,
  VideoChapter,
  VideoQuizQuestion,
  VisualCardItem,
} from './types/solution.types';
