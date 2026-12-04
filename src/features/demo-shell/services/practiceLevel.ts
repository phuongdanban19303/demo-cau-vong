import {
  getAgePracticeLessons,
  PRACTICE_AGE_GROUPS,
  type ActivitySessionLog,
} from '@/features/activities';
import { calculateChildAgeFromBirthDate } from '@/features/auth';
import {
  getRoadmapWeek,
  getTaskPracticeInstruction,
  getTodayDayIndex,
  type TimetableTask,
} from '@/features/roadmap';
import type { ChildAgeGroup } from '@/types/care';
import type { FamilyState } from '../types/familyState.types';

const SUGGESTION_SESSION_COUNT = 3;

export interface PracticeSuggestion {
  target: ChildAgeGroup;
  direction: 'up' | 'down';
  key: string;
}

export type PracticeAssessment =
  | { kind: 'collecting'; count: number }
  | { kind: 'steady'; independentCount: number; promptedCount: number; notDoneCount: number }
  | { kind: 'limit'; direction: PracticeSuggestion['direction'] }
  | { kind: 'suggestion'; suggestion: PracticeSuggestion };

export function getPracticeLevel(state: FamilyState, now = new Date()): ChildAgeGroup | undefined {
  const profile = state.childProfile;
  const draft = state.onboardingState.profileDraft;
  const birthDate = profile.birthDate ?? draft.birthDate;
  const age = birthDate ? calculateChildAgeFromBirthDate(birthDate, now) : undefined;
  return (
    state.practiceAgeGroup ??
    (age?.valid ? (age.ageGroup ?? undefined) : (profile.ageGroup ?? draft.ageGroup))
  );
}

export function getPracticeAssessment(
  state: FamilyState,
  now = new Date()
): PracticeAssessment | null {
  const level = getPracticeLevel(state, now);
  if (!level) {
    return null;
  }

  const cutoff = state.practiceReviewedAt ? Date.parse(state.practiceReviewedAt) : -Infinity;
  const eligible = new Set(
    state.tasks.filter((task) => getTaskPracticeInstruction(task, level)).map((task) => task.id)
  );
  const lessonIds = new Set(getAgePracticeLessons(level).map((lesson) => lesson.activityId));
  const latestBySession = new Map<string, ActivitySessionLog>();
  for (const log of state.activityLogs) {
    const matchesLevel = log.practiceAgeGroup === undefined || log.practiceAgeGroup === level;
    const eligibleSession = log.taskId
      ? eligible.has(log.taskId) && matchesLevel
      : log.source === 'child-home' && matchesLevel && lessonIds.has(log.activityId);
    if (!eligibleSession || !log.confirmedAt || !(Date.parse(log.completedAt) > cutoff)) {
      continue;
    }
    const sessionKey = log.taskId ? `task:${log.taskId}` : `lesson:${log.id}`;
    const previous = latestBySession.get(sessionKey);
    if (
      !previous ||
      Date.parse(log.confirmedAt) >= Date.parse(previous.confirmedAt ?? previous.completedAt)
    ) {
      latestBySession.set(sessionKey, log);
    }
  }
  const recent = [...latestBySession.values()]
    .sort((a, b) => Date.parse(b.completedAt) - Date.parse(a.completedAt))
    .slice(0, SUGGESTION_SESSION_COUNT);
  if (recent.length < SUGGESTION_SESSION_COUNT) {
    return { kind: 'collecting', count: recent.length };
  }

  const currentIndex = PRACTICE_AGE_GROUPS.indexOf(level);
  const independentCount = recent.filter((log) => log.supportLevel === 'independent').length;
  const notDoneCount = recent.filter((log) => log.supportLevel === 'not-done').length;
  const direction =
    independentCount === recent.length ? 'up' : notDoneCount === recent.length ? 'down' : null;
  if (!direction) {
    return {
      kind: 'steady',
      independentCount,
      promptedCount: recent.length - independentCount - notDoneCount,
      notDoneCount,
    };
  }
  const target = PRACTICE_AGE_GROUPS[currentIndex + (direction === 'up' ? 1 : -1)];
  if (!target) {
    return { kind: 'limit', direction };
  }
  return {
    kind: 'suggestion',
    suggestion: {
      target,
      direction,
      key: JSON.stringify([level, target, recent.map((log) => log.id)]),
    },
  };
}

export function getPracticeSuggestion(
  state: FamilyState,
  now = new Date()
): PracticeSuggestion | null {
  const assessment = getPracticeAssessment(state, now);
  return assessment?.kind === 'suggestion' ? assessment.suggestion : null;
}

export function getAgePracticeTasks(
  state: FamilyState,
  level: ChildAgeGroup | undefined,
  now = new Date()
): TimetableTask[] {
  if (!level) {
    return state.tasks;
  }
  const currentWeek = getRoadmapWeek(state.roadmapStartDate, now);
  const currentDay = getTodayDayIndex(now);
  const protectedIds = new Set([
    ...state.activityLogs.map((log) => log.taskId),
    ...state.pendingSessions.map((session) => session.taskId),
    state.pausedChildSession?.taskId,
  ]);

  return state.tasks.map((task) => {
    const isUpcoming =
      task.weekNumber > currentWeek ||
      (task.weekNumber === currentWeek && task.dayIndex >= currentDay);
    if (
      !isUpcoming ||
      task.completed ||
      protectedIds.has(task.id) ||
      task.practiceAgeGroup === level ||
      !getTaskPracticeInstruction(task, level)
    ) {
      return task;
    }
    return { ...task, practiceAgeGroup: level };
  });
}

export function reviewPracticeSuggestion(
  state: FamilyState,
  suggestion: PracticeSuggestion,
  apply: boolean,
  now = new Date()
): FamilyState {
  const current = getPracticeSuggestion(state, now);
  if (current?.key !== suggestion.key) {
    return state;
  }
  const practiceReviewedAt = now.toISOString();
  if (!apply) {
    return { ...state, practiceReviewedAt };
  }
  return {
    ...state,
    practiceAgeGroup: current.target,
    practiceReviewedAt,
    tasks: getAgePracticeTasks(state, current.target, now),
  };
}
