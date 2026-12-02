import { buildFeedingPresetTasks, FEEDING_SYMPTOM_OPTIONS } from '../data/feedingDemo.data';
import type {
  DailyFeedingOutcomeRecord,
  FeedingDemoState,
  FeedingDemoStep,
  FeedingMealSlot,
  FeedingMethodTag,
  FeedingOutcomeRating,
  FeedingPlanDuration,
  FeedingPlanTask,
  FeedingSymptomId,
} from '../types/feedingDemo.types';

export const FEEDING_DEMO_STORAGE_KEY = 'app-cau-vong-feeding-demo-v1';

const VALID_SYMPTOMS = new Set<string>(FEEDING_SYMPTOM_OPTIONS.map((s) => s.id));
const VALID_METHODS = new Set<string>([
  'sos-6-steps',
  'food-chaining',
  'tray-80-20-posture',
  'bristol-hydration',
]);
const VALID_SLOTS = new Set<string>(['morning', 'noon', 'evening']);
const VALID_RATINGS = new Set<string>(['not-eaten', 'eaten', 'liked']);
const VALID_DURATIONS = new Set<string>(['1w', '1m', '2m']);

export function createDefaultFeedingDemoState(): FeedingDemoState {
  return {
    schemaVersion: 1,
    activeStep: 1,
    selectedSymptoms: [],
    viewedLessonIds: [],
    quizAnswers: {},
    quizSubmitted: false,
    quizScore: 0,
    passedQuiz: false,
    usedQuickDemoUnlock: false,
    planDuration: '1w',
    tasks: buildFeedingPresetTasks('1w'),
    records: [],
  };
}

function sanitizeTasks(raw: unknown, fallbackDuration: FeedingPlanDuration): FeedingPlanTask[] {
  if (!Array.isArray(raw)) {
    return buildFeedingPresetTasks(fallbackDuration);
  }
  const result: FeedingPlanTask[] = [];
  for (const item of raw) {
    if (!item || typeof item !== 'object') continue;
    const obj = item as Record<string, unknown>;
    if (
      typeof obj.id === 'string' &&
      typeof obj.title === 'string' &&
      typeof obj.methodTag === 'string' &&
      VALID_METHODS.has(obj.methodTag) &&
      typeof obj.dayIndex === 'number' &&
      obj.dayIndex >= 0 &&
      obj.dayIndex <= 6 &&
      typeof obj.mealSlot === 'string' &&
      VALID_SLOTS.has(obj.mealSlot) &&
      typeof obj.durationMinutes === 'number'
    ) {
      result.push({
        id: obj.id,
        title: obj.title,
        methodTag: obj.methodTag as FeedingMethodTag,
        dayIndex: obj.dayIndex,
        mealSlot: obj.mealSlot as FeedingMealSlot,
        durationMinutes: obj.durationMinutes,
        isCustom: Boolean(obj.isCustom),
      });
    }
  }
  return result.length > 0 ? result : buildFeedingPresetTasks(fallbackDuration);
}

function sanitizeRecords(raw: unknown): DailyFeedingOutcomeRecord[] {
  if (!Array.isArray(raw)) {
    return [];
  }
  const result: DailyFeedingOutcomeRecord[] = [];
  for (const item of raw) {
    if (!item || typeof item !== 'object') continue;
    const obj = item as Record<string, unknown>;
    if (
      typeof obj.id === 'string' &&
      typeof obj.taskId === 'string' &&
      typeof obj.activityTitle === 'string' &&
      typeof obj.methodTag === 'string' &&
      VALID_METHODS.has(obj.methodTag) &&
      typeof obj.date === 'string' &&
      /^\d{4}-\d{2}-\d{2}$/.test(obj.date) &&
      typeof obj.mealSlot === 'string' &&
      VALID_SLOTS.has(obj.mealSlot) &&
      typeof obj.rating === 'string' &&
      VALID_RATINGS.has(obj.rating)
    ) {
      result.push({
        id: obj.id,
        taskId: obj.taskId,
        activityTitle: obj.activityTitle,
        methodTag: obj.methodTag as FeedingMethodTag,
        date: obj.date,
        mealSlot: obj.mealSlot as FeedingMealSlot,
        rating: obj.rating as FeedingOutcomeRating,
        note: typeof obj.note === 'string' ? obj.note : undefined,
        createdAt: typeof obj.createdAt === 'string' ? obj.createdAt : new Date().toISOString(),
      });
    }
  }
  return result;
}

export function loadFeedingDemoState(): FeedingDemoState {
  const defaults = createDefaultFeedingDemoState();
  try {
    const raw = localStorage.getItem(FEEDING_DEMO_STORAGE_KEY);
    if (!raw) {
      return defaults;
    }
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') {
      return defaults;
    }
    const obj = parsed as Record<string, unknown>;
    const planDuration: FeedingPlanDuration =
      typeof obj.planDuration === 'string' && VALID_DURATIONS.has(obj.planDuration)
        ? (obj.planDuration as FeedingPlanDuration)
        : '1w';
    const passedQuiz = Boolean(obj.passedQuiz);
    const usedQuickDemoUnlock = Boolean(obj.usedQuickDemoUnlock);
    const unlocked = passedQuiz || usedQuickDemoUnlock;
    const rawStep = typeof obj.activeStep === 'number' ? obj.activeStep : 1;
    const clampedStep: FeedingDemoStep =
      rawStep >= 1 && rawStep <= 5 ? (rawStep as FeedingDemoStep) : 1;
    const safeStep: FeedingDemoStep = !unlocked && clampedStep >= 4 ? 3 : clampedStep;

    const selectedSymptoms = Array.isArray(obj.selectedSymptoms)
      ? obj.selectedSymptoms.filter(
          (id): id is FeedingSymptomId => typeof id === 'string' && VALID_SYMPTOMS.has(id)
        )
      : [];

    const viewedLessonIds = Array.isArray(obj.viewedLessonIds)
      ? obj.viewedLessonIds.filter((id): id is string => typeof id === 'string')
      : [];

    const quizAnswers: Record<string, number> = {};
    if (obj.quizAnswers && typeof obj.quizAnswers === 'object') {
      for (const [k, v] of Object.entries(obj.quizAnswers as Record<string, unknown>)) {
        if (typeof v === 'number' && Number.isInteger(v) && v >= 0) {
          quizAnswers[k] = v;
        }
      }
    }

    return {
      schemaVersion: 1,
      activeStep: safeStep,
      selectedSymptoms,
      viewedLessonIds,
      quizAnswers,
      quizSubmitted: Boolean(obj.quizSubmitted),
      quizScore: typeof obj.quizScore === 'number' ? obj.quizScore : 0,
      passedQuiz,
      usedQuickDemoUnlock,
      planDuration,
      tasks: sanitizeTasks(obj.tasks, planDuration),
      records: sanitizeRecords(obj.records),
    };
  } catch {
    return defaults;
  }
}

export function saveFeedingDemoState(state: FeedingDemoState): void {
  try {
    localStorage.setItem(FEEDING_DEMO_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Keep runtime state intact if storage quota is temporarily full.
  }
}
