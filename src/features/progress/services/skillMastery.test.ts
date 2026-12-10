import { describe, expect, it } from 'vitest';
import type { ActivitySessionLog } from '@/features/activities';
import type { DailyCheckIn } from '@/features/family-records';
import type { TimetableTask } from '@/features/roadmap';
import { buildSkillMasterySummary } from './skillMastery';

const NOW = new Date('2026-12-10T10:00:00.000Z');

describe('buildSkillMasterySummary (100% real data)', () => {
  it('returns 5 domains with 0% not-started and null baseline/delta when there is no evidence yet', () => {
    const result = buildSkillMasterySummary({
      activityLogs: [],
      tasks: [],
      dailyCheckIns: [],
      completedSocialStoryIds: [],
      roadmapStartDate: '2026-12-10',
      now: NOW,
    });

    expect(result.domains).toHaveLength(5);
    expect(
      result.domains.every(
        (d) =>
          d.percent === 0 &&
          d.baselinePercent === null &&
          d.deltaPercent === null &&
          d.stage === 'not-started'
      )
    ).toBe(true);
    expect(result.hasAnyBaseline).toBe(false);
    expect(result.reassessment.daysElapsed).toBe(1);
    expect(result.reassessment.currentWeek).toBe(1);
    expect(result.reassessment.isDue).toBe(false);
  });

  it('does not fabricate a baseline when a domain only has 1 real observation', () => {
    const logs: ActivitySessionLog[] = [
      {
        id: 'log-single',
        activityId: 'act-comm-1',
        activityTitle: 'Chỉ thẻ xin nước',
        groupId: 'comm-language',
        groupTitle: 'Giao tiếp',
        summaryText: 'Con chủ động chỉ thẻ',
        completedAt: '2026-12-10T08:00:00.000Z',
        supportLevel: 'independent',
        source: 'roadmap',
      },
    ];

    const result = buildSkillMasterySummary({
      activityLogs: logs,
      tasks: [],
      dailyCheckIns: [],
      completedSocialStoryIds: [],
      roadmapStartDate: '2026-12-10',
      now: NOW,
    });

    const comm = result.domains.find((d) => d.id === 'communication');
    expect(comm?.percent).toBe(100);
    expect(comm?.baselinePercent).toBeNull();
    expect(comm?.deltaPercent).toBeNull();
    expect(result.hasAnyBaseline).toBe(false);
  });

  it('computes positive, negative, and zero deltas strictly from real chronological data', () => {
    const logs: ActivitySessionLog[] = [
      // Communication improves: 30% -> 100% (+70%)
      {
        id: 'c-1',
        activityId: 'act-comm-1',
        activityTitle: 'Chỉ thẻ xin nước',
        groupId: 'comm-language',
        groupTitle: 'Giao tiếp',
        summaryText: 'Còn khó',
        completedAt: '2026-11-28T08:00:00.000Z',
        supportLevel: 'not-done',
        source: 'roadmap',
      },
      {
        id: 'c-2',
        activityId: 'act-comm-2',
        activityTitle: 'Gọi tên đồ vật',
        groupId: 'comm-language',
        groupTitle: 'Giao tiếp',
        summaryText: 'Chủ động',
        completedAt: '2026-12-09T08:00:00.000Z',
        supportLevel: 'independent',
        source: 'roadmap',
      },
      // Sensory decreases: 100% -> 30% (-70%)
      {
        id: 's-1',
        activityId: 'act-sens-1',
        activityTitle: 'Hít thở bình tĩnh',
        groupId: 'cognition',
        groupTitle: 'Giác quan',
        summaryText: 'Chủ động',
        completedAt: '2026-11-28T09:00:00.000Z',
        supportLevel: 'independent',
        source: 'roadmap',
      },
      {
        id: 's-2',
        activityId: 'act-sens-2',
        activityTitle: 'Hít thở bình tĩnh',
        groupId: 'cognition',
        groupTitle: 'Giác quan',
        summaryText: 'Quá tải tiếng ồn',
        completedAt: '2026-12-09T09:00:00.000Z',
        supportLevel: 'not-done',
        source: 'roadmap',
      },
      // Social stays flat: 65% -> 65% (0%)
      {
        id: 'soc-1',
        activityId: 'act-soc-1',
        activityTitle: 'Chơi luân phiên',
        groupId: 'social-play',
        groupTitle: 'Tương tác',
        summaryText: 'Nhắc nhẹ',
        completedAt: '2026-11-29T09:00:00.000Z',
        supportLevel: 'prompted',
        source: 'roadmap',
      },
      {
        id: 'soc-2',
        activityId: 'act-soc-2',
        activityTitle: 'Chơi luân phiên',
        groupId: 'social-play',
        groupTitle: 'Tương tác',
        summaryText: 'Nhắc nhẹ',
        completedAt: '2026-12-09T09:00:00.000Z',
        supportLevel: 'prompted',
        source: 'roadmap',
      },
    ];

    const result = buildSkillMasterySummary({
      activityLogs: logs,
      tasks: [],
      dailyCheckIns: [],
      completedSocialStoryIds: [],
      roadmapStartDate: '2026-11-26',
      now: NOW,
    });

    const comm = result.domains.find((d) => d.id === 'communication');
    const sensory = result.domains.find((d) => d.id === 'sensory');
    const social = result.domains.find((d) => d.id === 'social');

    expect(comm?.baselinePercent).toBe(30);
    expect(comm?.percent).toBe(100);
    expect(comm?.deltaPercent).toBe(70);
    expect(comm?.stageLabel).toBe('Vững hơn rõ');

    expect(sensory?.baselinePercent).toBe(100);
    expect(sensory?.percent).toBe(30);
    expect(sensory?.deltaPercent).toBe(-70);
    expect(sensory?.stage).toBe('declining');
    expect(sensory?.stageLabel).toBe('Cần hỗ trợ thêm');

    expect(social?.baselinePercent).toBe(65);
    expect(social?.percent).toBe(65);
    expect(social?.deltaPercent).toBe(0);
    expect(social?.stageLabel).toBe('Đang luyện đều');
    expect(result.hasAnyBaseline).toBe(true);
  });

  it('scores structured DailyCheckIn payloads accurately across improvement and decline', () => {
    const checkIns: DailyCheckIn[] = [
      // Mood worsened from calm (92) to overloaded+slow (20)
      {
        id: 'm-1',
        category: 'mood',
        observation: 'Bình tĩnh',
        note: '',
        recordedAt: '2026-12-01T08:00:00.000Z',
        mood: { emotion: 'calm', recoverySpeed: 'fast' },
      },
      {
        id: 'm-2',
        category: 'mood',
        observation: 'Quá tải',
        note: '',
        recordedAt: '2026-12-09T08:00:00.000Z',
        mood: { emotion: 'overloaded', recoverySpeed: 'slow' },
      },
      // Independence (food) improved from zero (20) to all+independent (98)
      {
        id: 'f-1',
        category: 'food',
        observation: 'Không ăn',
        note: '',
        recordedAt: '2026-12-01T12:00:00.000Z',
        meal: { mealType: 'lunch', amount: 'zero', feedingSupport: 'fed' },
      },
      {
        id: 'f-2',
        category: 'food',
        observation: 'Ăn hết',
        note: '',
        recordedAt: '2026-12-09T12:00:00.000Z',
        meal: { mealType: 'lunch', amount: 'all', feedingSupport: 'independent' },
      },
    ];

    const tasks: TimetableTask[] = [
      {
        id: 't-1',
        weekNumber: 1,
        dayIndex: 0,
        slot: 'morning',
        title: 'Giờ đi ngủ ổn định',
        problemId: 'emotion-sleep',
        materialId: 'm-1',
        goal: 'Ngủ đúng giờ',
        durationMinutes: 10,
        completed: true,
      },
    ];

    const result = buildSkillMasterySummary({
      activityLogs: [],
      tasks,
      dailyCheckIns: checkIns,
      completedSocialStoryIds: [],
      roadmapStartDate: '2026-11-30',
      now: NOW,
    });

    const sensory = result.domains.find((d) => d.id === 'sensory');
    const independence = result.domains.find((d) => d.id === 'independence');
    const routine = result.domains.find((d) => d.id === 'routine');

    expect(sensory?.deltaPercent).toBeLessThan(0);
    expect(independence?.deltaPercent).toBeGreaterThan(0);
    expect(routine?.percent).toBe(100);
  });

  it('marks 4-week reassessment as due when 28 or more days have elapsed', () => {
    const result = buildSkillMasterySummary({
      activityLogs: [],
      tasks: [],
      dailyCheckIns: [],
      completedSocialStoryIds: [],
      roadmapStartDate: '2026-11-10',
      now: NOW,
    });

    expect(result.reassessment.daysElapsed).toBeGreaterThanOrEqual(28);
    expect(result.reassessment.daysRemaining).toBe(0);
    expect(result.reassessment.currentWeek).toBe(4);
    expect(result.reassessment.progressPercent).toBe(100);
    expect(result.reassessment.isDue).toBe(true);
  });
});
