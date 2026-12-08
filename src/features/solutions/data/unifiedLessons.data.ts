import type { UnifiedLesson } from '../types/studyLesson.types';
import { LESSONS_COGNITION_SENSORY } from './lessonsCognitionSensory.data';
import { LESSONS_COMMUNICATION } from './lessonsCommunication.data';
import { LESSONS_EMOTION_SAFETY } from './lessonsEmotionSafety.data';

export const UNIFIED_LESSONS: UnifiedLesson[] = [
  ...LESSONS_COMMUNICATION,
  ...LESSONS_COGNITION_SENSORY,
  ...LESSONS_EMOTION_SAFETY,
];
