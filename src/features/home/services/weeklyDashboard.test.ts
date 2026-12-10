import { describe, expect, it } from 'vitest';
import type { ActivitySessionLog } from '@/features/activities';
import type { DailyCheckIn } from '@/features/family-records';
import type { TimetableTask } from '@/features/roadmap';
import {
  buildWeeklyParentDashboard,
  toggleMicroMissionState,
} from '@/features/home/services/weeklyDashboard';

describe('buildWeeklyParentDashboard', () => {
  const now = new Date(2026, 11, 10, 10, 0, 0); // 2026-12-10

  it('computes real 7-day metrics across practice, check-ins, independence, and communication/health', () => {
    const activityLogs: ActivitySessionLog[] = [
      {
        id: 'log-1',
        activityId: 'act-1',
        activityTitle: 'Cất giày gọn gàng',
        groupId: 'self-care',
        groupTitle: 'Tự phục vụ',
        completedAt: new Date(2026, 11, 10, 8, 30).toISOString(),
        supportLevel: 'independent',
        summaryText: 'Tự làm gọn gàng',
        source: 'roadmap',
      },
      {
        id: 'log-2',
        activityId: 'act-2',
        activityTitle: 'Ghép thẻ màu',
        groupId: 'cognition',
        groupTitle: 'Nhận thức',
        completedAt: new Date(2026, 11, 9, 15, 0).toISOString(),
        supportLevel: 'prompted',
        summaryText: 'Nhắc nhẹ 1 lần',
        source: 'child-home',
      },
      {
        id: 'log-3',
        activityId: 'act-3',
        activityTitle: 'Cất giày gọn gàng',
        groupId: 'self-care',
        groupTitle: 'Tự phục vụ',
        completedAt: new Date(2026, 11, 7, 9, 0).toISOString(),
        supportLevel: 'independent',
        summaryText: 'Tự làm',
        source: 'roadmap',
      },
      // Old entry > 7 days ago -> ignored in 7-day counts
      {
        id: 'log-old',
        activityId: 'act-old',
        activityTitle: 'Bài cũ',
        groupId: 'comm-language',
        groupTitle: 'Giao tiếp',
        completedAt: new Date(2026, 11, 1, 9, 0).toISOString(),
        supportLevel: 'not-done',
        summaryText: 'Cần thêm thời gian',
        source: 'roadmap',
      },
    ];

    const dailyCheckIns: DailyCheckIn[] = [
      {
        id: 'ci-1',
        category: 'food',
        observation: 'Sáng · Hết',
        note: '',
        recordedAt: new Date(2026, 11, 10, 7, 45).toISOString(),
        meal: { mealType: 'breakfast', amount: 'all' },
      },
      {
        id: 'ci-2',
        category: 'communication',
        observation: 'Cụm 2–3 từ · Con tự phát',
        note: '',
        recordedAt: new Date(2026, 11, 10, 8, 20).toISOString(),
        communication: { level: 'phrase_2_3', initiation: 'spontaneous' },
      },
      {
        id: 'ci-3',
        category: 'bowel',
        observation: 'Đã đi tiêu · Bristol 3–4 (Mềm chuẩn)',
        note: '',
        recordedAt: new Date(2026, 11, 8, 9, 0).toISOString(),
        bowel: { status: 'passed', bristolGroup: 'normal_3_4' },
      },
      {
        id: 'ci-4',
        category: 'sleep',
        observation: 'Tổng 24 giờ · 10.5 giờ',
        note: '',
        recordedAt: new Date(2026, 11, 8, 20, 0).toISOString(),
        sleep: { recordType: 'daily_total', durationMinutes: 630, ageYearsAtRecord: 4 },
      },
    ];

    const tasks: TimetableTask[] = [
      {
        id: 't-1',
        problemId: 'sensory',
        materialId: 'mat-1',
        goal: 'Cất giày vào kệ',
        durationMinutes: 10,
        weekNumber: 2,
        dayIndex: 0,
        slot: 'morning',
        title: 'Bài 1',
        activityId: 'act-1',
        completed: true,
      },
      {
        id: 't-2',
        problemId: 'communication',
        materialId: 'mat-2',
        goal: 'Ghép thẻ giao tiếp',
        durationMinutes: 10,
        weekNumber: 2,
        dayIndex: 1,
        slot: 'evening',
        title: 'Bài 2',
        activityId: 'act-2',
        completed: false,
      },
    ];

    const summary = buildWeeklyParentDashboard({
      childName: 'Bé Bông',
      tasks,
      roadmapStartDate: '2026-11-30', // Dec 10 is week 2
      activityLogs,
      dailyCheckIns,
      microMissions: {
        dateKey: '2026-12-10',
        completedIds: ['mindful-pause'],
      },
      now,
    });

    expect(summary.weekNumber).toBe(2);
    expect(summary.practiceCount).toBe(3);
    expect(summary.scheduledCompletedCount).toBe(1);
    expect(summary.scheduledTotalCount).toBe(2);
    expect(summary.checkInDaysCount).toBe(2); // Dec 10 and Dec 8
    expect(summary.checkInTotalCount).toBe(4);
    expect(summary.todayCheckInTiles).toEqual(['food', 'communication']);
    expect(summary.independentCount).toBe(2);
    expect(summary.evaluatedLogsCount).toBe(3);
    expect(summary.independentRate).toBe(67);
    expect(summary.communicationCount).toBe(1);
    expect(summary.spontaneousCommCount).toBe(1);
    expect(summary.bristolNormalCount).toBe(1);
    expect(summary.avgSleepHours).toBe(10.5);

    // Missions: checkin-today (auto), mindful-pause (manual), connect-play (auto via log-1 today)
    expect(summary.completedMissionsCount).toBe(3);
    expect(summary.missions.map((m) => m.completed)).toEqual([true, true, true]);
    expect(summary.encouragementLine).toContain('Bé Bông');
  });

  it('handles empty workspace gently without fake numbers and resets stale dateKey missions', () => {
    const summary = buildWeeklyParentDashboard({
      tasks: [],
      activityLogs: [],
      dailyCheckIns: [],
      microMissions: {
        dateKey: '2026-12-09', // yesterday -> must reset today!
        completedIds: ['mindful-pause', 'checkin-today'],
      },
      now,
    });

    expect(summary.practiceCount).toBe(0);
    expect(summary.checkInDaysCount).toBe(0);
    expect(summary.independentRate).toBeNull();
    expect(summary.avgSleepHours).toBeNull();
    expect(summary.completedMissionsCount).toBe(0);
    expect(summary.missions.every((m) => !m.completed)).toBe(true);
  });

  it('allows toggling manual and auto-completed missions cleanly without breaking persistence', () => {
    const step1 = toggleMicroMissionState(undefined, 'mindful-pause', false, false, '2026-12-10');
    expect(step1).toEqual({
      dateKey: '2026-12-10',
      completedIds: ['mindful-pause'],
      dismissedAutoIds: [],
    });

    // Dismissing an auto-completed mission keeps it unchecked today
    const step2 = toggleMicroMissionState(step1, 'checkin-today', true, true, '2026-12-10');
    expect(step2.dismissedAutoIds).toEqual(['checkin-today']);

    // Re-checking removes it from dismissedAutoIds
    const step3 = toggleMicroMissionState(step2, 'checkin-today', false, true, '2026-12-10');
    expect(step3.dismissedAutoIds).toEqual([]);
  });
});
