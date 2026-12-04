import { describe, expect, it } from 'vitest';
import {
  getActivityById,
  getAgePracticeLessons,
  type ActivitySessionLog,
} from '@/features/activities';
import type { TimetableTask } from '@/features/roadmap';
import type { ChildAgeGroup } from '@/types/care';
import { createInitialFamilyState, normalizeToFamilyState } from './familyStateStorage';
import {
  getPracticeAssessment,
  getPracticeLevel,
  getPracticeSuggestion,
  reviewPracticeSuggestion,
} from './practiceLevel';

const now = new Date(2026, 11, 4, 10);

function task(id: string, weekNumber = 1, dayIndex = 1): TimetableTask {
  return {
    id,
    weekNumber,
    dayIndex,
    problemId: 'communication',
    activityId: 'comm-what-to-play',
    materialId: 'sol-comm-2',
    slot: 'evening',
    title: 'Chọn đồ chơi',
    goal: 'Bày tỏ lựa chọn',
    durationMinutes: 5,
    completed: false,
  };
}

function family(level: ChildAgeGroup, result: ActivitySessionLog['supportLevel']) {
  const state = createInitialFamilyState();
  state.childProfile.ageGroup = level;
  state.roadmapStartDate = '2026-11-30';
  state.tasks = [task('a'), task('b'), task('c'), task('future', 2)];
  state.activityLogs = state.tasks.slice(0, 3).map((item, index) => ({
    id: item.id,
    taskId: item.id,
    activityId: 'comm-what-to-play',
    activityTitle: item.title,
    source: 'roadmap',
    groupId: 'comm-language',
    groupTitle: 'Giao tiếp',
    completedAt: `2026-12-0${index + 1}T09:00:00Z`,
    confirmedAt: `2026-12-0${index + 1}T09:01:00Z`,
    supportLevel: result,
    summaryText: 'Bố mẹ ghi nhận',
  }));
  return state;
}

describe('bài tập theo độ tuổi', () => {
  it('covers five skills per age with different activities and instructions', () => {
    const levels = ['2-4', '4-6', '6-8'] as const;
    const sets = levels.map((level) =>
      getAgePracticeLessons(level).map((item) => getActivityById(item.activityId)?.groupId)
    );
    expect(sets).toEqual(
      levels.map(() => ['comm-language', 'cognition', 'motor', 'self-care', 'social-play'])
    );
    expect(getAgePracticeLessons('2-4')).not.toEqual(getAgePracticeLessons('6-8'));
  });

  it('starts from birth date and suggests only one nearby level after three distinct results', () => {
    const state = family('4-6', 'independent');
    expect(getPracticeSuggestion(state, now)?.target).toBe('6-8');
    state.activityLogs[2] = { ...state.activityLogs[2]!, taskId: 'a' };
    expect(getPracticeSuggestion(state, now)).toBeNull();
    state.childProfile.birthDate = '2020-12-04';
    expect(getPracticeLevel(state, now)).toBe('6-8');
    expect(getPracticeSuggestion(family('6-8', 'independent'), now)).toBeNull();
    expect(getPracticeSuggestion(family('2-4', 'not-done'), now)).toBeNull();
    expect(getPracticeSuggestion(family('4-6', 'prompted'), now)).toBeNull();
  });

  it('lowers the schedule level while preserving goals, hours, history and profile age', () => {
    const state = family('4-6', 'not-done');
    const suggestion = getPracticeSuggestion(state, now)!;
    expect(suggestion.target).toBe('2-4');
    const applied = reviewPracticeSuggestion(state, suggestion, true, now);
    const restored = normalizeToFamilyState(JSON.parse(JSON.stringify(applied)));
    expect(getPracticeLevel(restored, now)).toBe('2-4');
    expect(restored.childProfile.ageGroup).toBe('4-6');
    expect(restored.tasks.slice(0, 3)).toEqual(state.tasks.slice(0, 3));
    expect(restored.tasks[3]).toEqual({ ...state.tasks[3], practiceAgeGroup: '2-4' });
    expect(restored.activityLogs).toEqual(state.activityLogs);
    expect(getPracticeSuggestion(restored, now)).toBeNull();
  });

  it('dismisses past evidence without lowering the current level', () => {
    const state = family('4-6', 'not-done');
    const suggestion = getPracticeSuggestion(state, now)!;
    const dismissed = reviewPracticeSuggestion(state, suggestion, false, now);
    expect(getPracticeLevel(dismissed, now)).toBe('4-6');
    expect(getPracticeSuggestion(dismissed, now)).toBeNull();
    expect(dismissed.tasks).toBe(state.tasks);
    expect(reviewPracticeSuggestion(dismissed, suggestion, true, now)).toBe(dismissed);
  });

  it('counts parent-confirmed child catalog practice recorded at the active level', () => {
    const state = family('4-6', 'independent');
    state.activityLogs = state.activityLogs.map((log) => ({
      ...log,
      taskId: undefined,
      source: 'child-home',
      activityId: 'comm-point-need',
      practiceAgeGroup: '4-6',
    }));
    expect(getPracticeSuggestion(state, now)?.target).toBe('6-8');
    state.activityLogs[2] = { ...state.activityLogs[2]!, practiceAgeGroup: '2-4' };
    expect(getPracticeSuggestion(state, now)).toBeNull();
  });

  it('counts older matching child activities and reports good results at the highest level', () => {
    const state = family('6-8', 'independent');
    state.activityLogs = state.activityLogs.map((log) => ({
      ...log,
      taskId: undefined,
      source: 'child-home',
      activityId: 'comm-greet-wave',
    }));
    expect(getPracticeAssessment(state, now)).toEqual({ kind: 'limit', direction: 'up' });

    state.activityLogs[2] = { ...state.activityLogs[2]!, activityId: 'emotion-bedtime-sequence' };
    expect(getPracticeAssessment(state, now)).toEqual({ kind: 'collecting', count: 2 });
  });
});
