import { LEGACY_SOURCE_BY_ID, LEGACY_SOURCE_TARGETS } from '../data/legacySourceMap.data';
import { STUDY_TOPICS } from '../data/studyTopics.data';
import { UNIFIED_LESSONS } from '../data/unifiedLessons.data';
import type { LegacySectionTarget, StudyAge, UnifiedLesson } from '../types/studyLesson.types';

export interface ResolvedLessonTarget {
  lesson: UnifiedLesson;
  targetSection: LegacySectionTarget;
  exampleId?: string;
  matchedLegacyId?: string;
}

export function normalizeVietnameseSearch(text: string): string {
  return text
    .toLowerCase()
    .replace(/đ/g, 'd')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export function buildLessonSearchHaystack(lesson: UnifiedLesson): string {
  const topic = STUDY_TOPICS.find((item) => item.id === lesson.topicId);
  const legacyItems = LEGACY_SOURCE_TARGETS.filter((item) => item.lessonId === lesson.id);

  const parts: string[] = [
    lesson.id,
    lesson.title,
    lesson.shortDescription,
    lesson.methodTag,
    topic?.shortTitle ?? '',
    topic?.description ?? '',
    lesson.reading.goal,
    lesson.reading.understand.summary,
    ...lesson.reading.understand.details,
    lesson.reading.practice.startNow,
    ...lesson.reading.practice.steps,
    ...lesson.reading.observations.items,
    ...(lesson.reading.observations.redFlags ?? []),
    ...lesson.reading.sources.map((s) => `${s.document} ${s.location}`),
    ...lesson.sourceIds,
    ...legacyItems.flatMap((item) => [
      item.sourceId,
      item.legacyTitle,
      item.sourceCode ?? '',
      item.activityId ?? '',
    ]),
    ...lesson.reading.examples.flatMap((ex) => [
      ex.id,
      ex.title,
      ex.levelBadge ?? '',
      ex.sourceCode ?? '',
      ex.summary,
      ...(ex.objectsToPrepare ?? []),
      ...ex.steps,
      ex.cueText ?? '',
    ]),
  ];

  return normalizeVietnameseSearch(parts.join(' '));
}

const HAYSTACK_CACHE = new WeakMap<UnifiedLesson, string>();

export function lessonMatchesSearch(lesson: UnifiedLesson, query: string): boolean {
  const normalizedQuery = normalizeVietnameseSearch(query);
  if (!normalizedQuery) return true;

  let haystack = HAYSTACK_CACHE.get(lesson);
  if (!haystack) {
    haystack = buildLessonSearchHaystack(lesson);
    HAYSTACK_CACHE.set(lesson, haystack);
  }
  return haystack.includes(normalizedQuery);
}

export function resolveUnifiedLessonTarget(
  rawId: string | null,
  lessons: readonly UnifiedLesson[] = UNIFIED_LESSONS
): ResolvedLessonTarget | null {
  if (!rawId) return null;

  const direct = lessons.find((lesson) => lesson.id === rawId);
  if (direct) {
    return {
      lesson: direct,
      targetSection: 'video',
    };
  }

  const legacy = LEGACY_SOURCE_BY_ID[rawId];
  if (!legacy) return null;

  const targetLesson = lessons.find((lesson) => lesson.id === legacy.lessonId);
  if (!targetLesson) return null;

  return {
    lesson: targetLesson,
    targetSection: legacy.targetSection,
    exampleId: legacy.exampleId,
    matchedLegacyId: legacy.sourceId,
  };
}

export function getLessonAllIds(lessonId: string): string[] {
  const legacyIds = LEGACY_SOURCE_TARGETS.filter((item) => item.lessonId === lessonId).map(
    (item) => item.sourceId
  );
  return [lessonId, ...legacyIds];
}

export function resolveTargetLessonId(idOrLegacy: string): string {
  const legacy = LEGACY_SOURCE_BY_ID[idOrLegacy];
  return legacy ? legacy.lessonId : idOrLegacy;
}

export function consolidateSavedLessonIds(
  savedIds: readonly string[],
  lessons: readonly UnifiedLesson[] = UNIFIED_LESSONS
): Set<string> {
  const validLessonIds = new Set(lessons.map((lesson) => lesson.id));
  const result = new Set<string>();

  for (const id of savedIds) {
    const resolved = resolveTargetLessonId(id);
    if (validLessonIds.has(resolved)) {
      result.add(resolved);
    }
  }

  return result;
}

export function toggleSavedLessonIds(
  currentSavedIds: readonly string[],
  idOrLegacy: string
): string[] {
  const targetLessonId = resolveTargetLessonId(idOrLegacy);
  const allRelatedIds = new Set(getLessonAllIds(targetLessonId));
  const isCurrentlySaved = currentSavedIds.some((id) => allRelatedIds.has(id));

  const cleaned = currentSavedIds.filter((id) => !allRelatedIds.has(id));
  return isCurrentlySaved ? cleaned : [...cleaned, targetLessonId];
}

export function lessonMatchesAge(lesson: UnifiedLesson, ageFilter: StudyAge | 'all'): boolean {
  if (ageFilter === 'all') return true;
  return lesson.ages.includes(ageFilter);
}

export function computeUnifiedProgress(
  lessons: readonly UnifiedLesson[],
  completedVideoIds: readonly string[],
  completedReadingIds: readonly string[],
  passedQuizIds: readonly string[]
): {
  learnedCount: number;
  passedCount: number;
} {
  const videoSet = new Set(completedVideoIds);
  const readingSet = new Set(completedReadingIds);
  const quizSet = new Set(passedQuizIds);

  let learnedCount = 0;
  let passedCount = 0;

  for (const lesson of lessons) {
    const passed = quizSet.has(lesson.id);
    const learned = passed || videoSet.has(lesson.id) || readingSet.has(lesson.id);
    if (learned) learnedCount += 1;
    if (passed) passedCount += 1;
  }

  return { learnedCount, passedCount };
}
