import { describe, expect, it } from 'vitest';
import type { ActivitySessionLog } from '@/features/activities';
import type { BehaviorObservation } from '@/types/care';
import {
  buildGoalProgressSummaries,
  filterTasksByTimeRange,
  summarizeBehaviorObservations,
} from './progressCalculator';
import type { TimetableTask } from '@/features/roadmap';

function makeLog(overrides: Partial<ActivitySessionLog>): ActivitySessionLog {
  return {
    id: 'log-1',
    activityId: 'comm-what-to-play',
    activityTitle: 'Con muốn chơi gì?',
    groupId: 'comm-language',
    groupTitle: 'Giao tiếp và ngôn ngữ',
    source: 'roadmap',
    goalId: 'goal-comm-choice-aac',
    goalVersion: 1,
    difficultyLabel: 'Cơ bản (2 lựa chọn)',
    usualSupportCondition: 'Đặt tối đa 2 thẻ ảnh rõ trước mặt, chờ 3 giây.',
    completedAt: '2026-11-25T09:00:00.000Z',
    confirmedAt: '2026-11-25T09:10:00.000Z',
    supportLevel: 'prompted',
    summaryText: 'Ghi nhận',
    ...overrides,
  };
}

describe('Task 7 — Goal progress & behavior observation calculations', () => {
  it('compares 4/10 vs 6/10 (+20 percentage points) under same version and keeps baseline label temporary', () => {
    const logs: ActivitySessionLog[] = [
      makeLog({
        id: 'l1',
        completedAt: '2026-11-25T09:00:00.000Z',
        measurement: {
          mode: 'counts',
          unitLabel: 'lượt',
          independent: 4,
          supported: 4,
          notYet: 2,
          source: 'parent-confirmed',
        },
      }),
      makeLog({
        id: 'l2',
        completedAt: '2026-11-27T09:00:00.000Z',
        confirmedAt: '2026-11-28T08:00:00.000Z',
        measurement: {
          mode: 'counts',
          unitLabel: 'lượt',
          independent: 6,
          supported: 3,
          notYet: 1,
          source: 'parent-confirmed',
        },
      }),
    ];

    const summaries = buildGoalProgressSummaries(logs);
    expect(summaries).toHaveLength(1);
    const goal = summaries[0]!;
    expect(goal.baselineRate).toBe(40);
    expect(goal.latestRate).toBe(60);
    expect(goal.deltaFromPrevious).toBe(20);
    expect(goal.deltaFromBaseline).toBe(20);
    expect(goal.sessions[1]?.confirmedAt).toBe('2026-11-28T08:00:00.000Z');
  });

  it('aggregates 1/2 and 9/10 across sessions as 10/12 (83.3%), not average of 50% and 90%', () => {
    const logs: ActivitySessionLog[] = [
      makeLog({
        id: 'l1',
        completedAt: '2026-11-25T09:00:00.000Z',
        measurement: {
          mode: 'counts',
          unitLabel: 'lượt',
          independent: 1,
          supported: 0,
          notYet: 1,
          source: 'parent-confirmed',
        },
      }),
      makeLog({
        id: 'l2',
        completedAt: '2026-11-26T09:00:00.000Z',
        measurement: {
          mode: 'counts',
          unitLabel: 'lượt',
          independent: 9,
          supported: 0,
          notYet: 1,
          source: 'parent-confirmed',
        },
      }),
    ];

    const summaries = buildGoalProgressSummaries(logs);
    expect(summaries[0]?.aggregated.independentCount).toBe(10);
    expect(summaries[0]?.aggregated.validCount).toBe(12);
    expect(summaries[0]?.aggregated.independentRate).toBe(83.3);
  });

  it('separates measurement versions when difficulty/version changes and leaves legacy denominator-free logs out of percentages', () => {
    const logs: ActivitySessionLog[] = [
      makeLog({
        id: 'legacy-1',
        measurement: undefined,
      }),
      makeLog({
        id: 'v1',
        goalVersion: 1,
        difficultyLabel: 'Cơ bản (2 lựa chọn)',
        completedAt: '2026-11-25T09:00:00.000Z',
        measurement: {
          mode: 'counts',
          unitLabel: 'lượt',
          independent: 5,
          supported: 2,
          notYet: 3,
          source: 'parent-confirmed',
        },
      }),
      makeLog({
        id: 'v2',
        goalVersion: 2,
        difficultyLabel: 'Nâng cao (3 lựa chọn)',
        completedAt: '2026-11-27T09:00:00.000Z',
        measurement: {
          mode: 'counts',
          unitLabel: 'lượt',
          independent: 3,
          supported: 4,
          notYet: 3,
          source: 'parent-confirmed',
        },
      }),
    ];

    const summaries = buildGoalProgressSummaries(logs);
    expect(summaries).toHaveLength(2);
    expect(summaries[0]?.hasVersionChangeWarning).toBe(true);
    expect(summaries[1]?.hasVersionChangeWarning).toBe(true);
    expect(summaries.every((s) => s.sessions.every((pt) => pt.logId !== 'legacy-1'))).toBe(true);
  });

  it('summarizes behavior observations with recorded days and scope without treating unrecorded days as absent', () => {
    const observations: BehaviorObservation[] = [
      {
        id: 'obs-1',
        problemId: 'sensory',
        status: 'observed',
        observedAt: '2026-11-25T10:00:00.000Z',
        dateKey: '2026-11-25',
        observationScope: 'Buổi sáng ở nhà',
        contextNote: 'Bịt tai khi bật máy xay',
        count: 2,
      },
      {
        id: 'obs-2',
        problemId: 'sensory',
        status: 'observed-absent',
        observedAt: '2026-11-26T16:00:00.000Z',
        dateKey: '2026-11-26',
        observationScope: 'Buổi chiều ở phòng khách',
        contextNote: 'Không thấy bịt tai',
      },
      {
        id: 'obs-3',
        problemId: 'sensory',
        status: 'not-observed',
        observedAt: '2026-11-27T18:00:00.000Z',
        dateKey: '2026-11-27',
        observationScope: 'Chưa có thời gian theo dõi',
        contextNote: 'Đi vắng cả ngày',
      },
    ];

    const summary = summarizeBehaviorObservations(observations);
    expect(summary.totalRecordedDays).toBe(3);
    expect(summary.observedDays).toBe(1);
    expect(summary.observedAbsentDays).toBe(1);
    expect(summary.notObservedRecords).toBe(1);
    expect(summary.records).toHaveLength(3);
  });

  it('filters timetable tasks by week and month relative to roadmapStartDate', () => {
    const tasks: TimetableTask[] = [
      {
        id: 't-w1',
        weekNumber: 1,
        dayIndex: 0,
        slot: 'morning',
        title: 'Tuần 1',
        problemId: 'communication',
        materialId: 'm1',
        goal: 'G1',
        durationMinutes: 5,
        completed: true,
      },
      {
        id: 't-w2',
        weekNumber: 2,
        dayIndex: 1,
        slot: 'morning',
        title: 'Tuần 2',
        problemId: 'communication',
        materialId: 'm2',
        goal: 'G2',
        durationMinutes: 5,
        completed: true,
      },
    ];
    const nowMs = Date.parse('2026-12-10T10:00:00.000Z');
    const start = '2026-12-01'; // Dec 10 is Day 10 -> Tuần 2

    expect(filterTasksByTimeRange(tasks, 'all', start, nowMs)).toHaveLength(2);
    expect(filterTasksByTimeRange(tasks, 'week', start, nowMs).map((t) => t.id)).toEqual(['t-w2']);
    expect(filterTasksByTimeRange(tasks, 'month', start, nowMs)).toHaveLength(2);
  });
});
