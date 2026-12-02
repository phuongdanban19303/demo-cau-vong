import { describe, expect, it } from 'vitest';
import type { DailyOutcomeRecord, TimetableTask } from '@/features/roadmap';
import { analyzeFeedingOutcomes } from './feedingOutcomeAnalyzer';

const now = new Date(2026, 11, 2, 18, 0); // 2026-12-02 (Wed)

const baseTasks: TimetableTask[] = [
  {
    id: 't1',
    problemId: 'feeding-gi',
    materialId: 'sol-gi-2',
    methodId: 'sos-6-steps',
    weekNumber: 1,
    dayIndex: 0,
    slot: 'morning',
    title: 'Làm quen rau',
    goal: 'Tiếp xúc nhẹ',
    durationMinutes: 10,
    completed: true,
  },
  {
    id: 't2',
    problemId: 'feeding-gi',
    materialId: 'sol-gi-3',
    methodId: 'food-chaining',
    weekNumber: 1,
    dayIndex: 2,
    slot: 'evening',
    title: 'Cà rốt nướng que',
    goal: 'Giữ kết cấu giòn',
    durationMinutes: 15,
    completed: true,
  },
];

function makeRecord(
  id: string,
  date: string,
  rating: DailyOutcomeRecord['rating'],
  methodId: DailyOutcomeRecord['methodId'] = 'food-chaining',
  recordedAt = `${date}T18:00:00`
): DailyOutcomeRecord {
  return {
    id,
    taskId: 't1',
    date,
    activityTitle: 'Làm quen rau củ',
    methodId,
    methodLabel:
      methodId === 'food-chaining'
        ? 'Nối chuỗi thực phẩm (Food Chaining)'
        : 'SOS 6 nấc & Khay 80/20',
    rating,
    recordedAt,
  };
}

describe('feedingOutcomeAnalyzer', () => {
  it('filters records accurately across day, week, month, and year timeframes', () => {
    const records: DailyOutcomeRecord[] = [
      makeRecord('r-today', '2026-12-02', 'liked', 'food-chaining', '2026-12-02T17:30:00'),
      makeRecord('r-mon', '2026-11-30', 'eaten', 'sos-6-steps', '2026-11-30T11:30:00'),
      makeRecord('r-nov', '2026-11-15', 'not-eaten', 'sos-6-steps', '2026-11-15T18:00:00'),
    ];

    const daySummary = analyzeFeedingOutcomes({
      timeframe: 'day',
      records,
      tasks: baseTasks,
      roadmapStartDate: '2026-11-30',
      now,
    });
    expect(daySummary.totalEvaluations).toBe(1);
    expect(daySummary.likedCount).toBe(1);
    expect(daySummary.acceptanceRate).toBe(100);

    const weekSummary = analyzeFeedingOutcomes({
      timeframe: 'week',
      records,
      tasks: baseTasks,
      roadmapStartDate: '2026-11-30',
      now,
    });
    expect(weekSummary.totalEvaluations).toBe(2);
    expect(weekSummary.eatenCount).toBe(1);
    expect(weekSummary.likedCount).toBe(1);

    const monthSummary = analyzeFeedingOutcomes({
      timeframe: 'month',
      records,
      tasks: baseTasks,
      roadmapStartDate: '2026-11-30',
      now,
    });
    expect(monthSummary.totalEvaluations).toBe(1);

    const yearSummary = analyzeFeedingOutcomes({
      timeframe: 'year',
      records,
      tasks: baseTasks,
      roadmapStartDate: '2026-11-30',
      now,
    });
    expect(yearSummary.totalEvaluations).toBe(3);
  });

  it('concludes Cải thiện rõ rệt when ratings progress from not-eaten to eaten/liked and Chưa cải thiện rõ when repeatedly not-eaten', () => {
    const improvingRecords: DailyOutcomeRecord[] = [
      makeRecord('r1', '2026-11-28', 'not-eaten', 'sos-6-steps'),
      makeRecord('r2', '2026-11-29', 'not-eaten', 'sos-6-steps'),
      makeRecord('r3', '2026-11-30', 'eaten', 'food-chaining'),
      makeRecord('r4', '2026-12-01', 'liked', 'food-chaining'),
      makeRecord('r5', '2026-12-02', 'liked', 'food-chaining'),
    ];

    const improved = analyzeFeedingOutcomes({
      timeframe: 'year',
      records: improvingRecords,
      tasks: baseTasks,
      roadmapStartDate: '2026-11-30',
      now,
    });
    expect(improved.conclusionStatus).toBe('improved');
    expect(improved.conclusionTitle).toMatch(/Cải thiện rõ rệt/i);
    expect(improved.acceptanceRate).toBe(60);
    expect(improved.acceptanceDelta).toBeGreaterThan(0);
    expect(improved.methodBreakdown[0]?.methodId).toBe('food-chaining');

    const stagnantRecords: DailyOutcomeRecord[] = [
      makeRecord('s1', '2026-11-28', 'not-eaten', 'sos-6-steps'),
      makeRecord('s2', '2026-11-29', 'not-eaten', 'sos-6-steps'),
      makeRecord('s3', '2026-11-30', 'not-eaten', 'sos-6-steps'),
      makeRecord('s4', '2026-12-01', 'not-eaten', 'sos-6-steps'),
      makeRecord('s5', '2026-12-02', 'not-eaten', 'sos-6-steps'),
    ];

    const stagnant = analyzeFeedingOutcomes({
      timeframe: 'year',
      records: stagnantRecords,
      tasks: baseTasks,
      roadmapStartDate: '2026-11-30',
      now,
    });
    expect(stagnant.conclusionStatus).toBe('not-yet');
    expect(stagnant.conclusionTitle).toMatch(/Chưa cải thiện rõ/i);
    expect(stagnant.acceptanceRate).toBe(0);
  });
});
