import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { GOAL_DEFINITIONS } from '@/features/assessment';
import {
  applySchedulePreviewPreservingHistory,
  generatePersonalizedSchedule,
  generateSevenDayPreviewSchedule,
  getRoadmapStageForWeek,
} from './data/roadmaps.data';
import { SchedulePreview } from './components/SchedulePreview';
import type { TimetableTask } from './types/roadmap.types';

describe('Task 5 — SchedulePreview & 7-day proposal', () => {
  it('generates max 1 session per day across 7 days alternating 1-2 goals and honoring preferred slots only', () => {
    const goals = GOAL_DEFINITIONS.filter((g) =>
      ['goal-comm-choice-aac', 'goal-rep-match-transition'].includes(g.id)
    );

    const preview = generateSevenDayPreviewSchedule({
      goals,
      preferredSlots: ['evening'],
      weekNumber: 1,
    });

    expect(preview.length).toBeGreaterThan(0);
    expect(preview.length).toBeLessThanOrEqual(7);

    const uniqueDays = new Set(preview.map((item) => item.dayIndex));
    expect(uniqueDays.size).toBe(preview.length);
    expect(preview.every((item) => item.slot === 'evening')).toBe(true);
    expect(new Set(preview.map((item) => item.goalId)).size).toBe(2);
  });

  it('lets parent edit day, slot, and duration before clicking Áp dụng lịch', () => {
    const onApply = vi.fn();
    const goals = GOAL_DEFINITIONS.filter((g) => g.id === 'goal-comm-choice-aac');
    const initialTasks = generateSevenDayPreviewSchedule({
      goals,
      preferredSlots: ['morning', 'evening'],
      weekNumber: 1,
    });

    render(
      <SchedulePreview
        initialTasks={initialTasks}
        preferredSlots={['morning', 'evening']}
        onApply={onApply}
      />
    );

    fireEvent.click(screen.getAllByRole('button', { name: /Chỉnh buổi/i })[0]!);
    const slotSelect = screen.getByLabelText(/Khung giờ buổi/i) as HTMLSelectElement;
    fireEvent.change(slotSelect, { target: { value: 'evening' } });

    const durationInput = screen.getByLabelText(/Thời lượng \(phút\)/i) as HTMLInputElement;
    fireEvent.change(durationInput, { target: { value: '12' } });
    fireEvent.click(screen.getByRole('button', { name: /^Xong$/i }));

    fireEvent.click(screen.getByRole('button', { name: /Áp dụng lịch/i }));
    expect(onApply).toHaveBeenCalledTimes(1);
    const applied = onApply.mock.calls[0]?.[0] as TimetableTask[];
    expect(applied[0]?.slot).toBe('evening');
    expect(applied[0]?.durationMinutes).toBe(12);
  });

  it('preserves completed tasks and only updates future uncompleted tasks on re-assessment apply', () => {
    const existing: TimetableTask[] = [
      {
        id: 'done-1',
        problemId: 'communication',
        materialId: 'sol-comm-2',
        activityId: 'comm-what-to-play',
        weekNumber: 1,
        dayIndex: 0,
        slot: 'morning',
        title: 'Đã hoàn thành',
        goal: 'Goal',
        durationMinutes: 10,
        completed: true,
      },
      {
        id: 'future-old-1',
        problemId: 'communication',
        materialId: 'sol-comm-2',
        activityId: 'comm-what-to-play',
        weekNumber: 1,
        dayIndex: 5,
        slot: 'morning',
        title: 'Buổi cũ chưa tập',
        goal: 'Goal',
        durationMinutes: 10,
        completed: false,
      },
    ];
    const incoming: TimetableTask[] = [
      {
        id: 'new-1',
        problemId: 'sensory',
        materialId: 'sol-sen-1',
        activityId: 'sensory-rest-choice',
        weekNumber: 1,
        dayIndex: 4,
        slot: 'evening',
        title: 'Con chọn cách nghỉ',
        goal: 'Goal',
        durationMinutes: 10,
        completed: false,
      },
    ];

    const merged = applySchedulePreviewPreservingHistory(existing, incoming, 1, 2);
    expect(merged.some((t) => t.id === 'done-1' && t.completed)).toBe(true);
    expect(merged.some((t) => t.id === 'future-old-1')).toBe(false);
    expect(merged.some((t) => t.id === 'new-1')).toBe(true);
  });

  it('generates short daily micro-sessions (5–8m) across all 7 days covering every selected symptom domain without hardcoding feeding labels on general stages', () => {
    const goals = GOAL_DEFINITIONS.filter((g) =>
      ['goal-comm-choice-aac', 'goal-feeding-meal-comms'].includes(g.id)
    );
    const schedule = generatePersonalizedSchedule({
      goals,
      selectedProblemIds: ['communication', 'repetitive', 'sensory', 'feeding-gi', 'emotion-sleep'],
      preferredSlots: ['morning', 'evening'],
      duration: '1m',
      childName: 'Bé Bi',
    });

    const week1 = schedule.filter((t) => t.weekNumber === 1);
    // Covers all 7 days of the week with short 5-8 minute daily micro-sessions
    expect(new Set(week1.map((t) => t.dayIndex)).size).toBe(7);
    expect(week1.length).toBeGreaterThanOrEqual(14);
    expect(week1.every((t) => t.durationMinutes >= 5 && t.durationMinutes <= 8)).toBe(true);

    // Covers ALL 5 selected symptom domains in week 1, not just priority goals
    const domainsInWeek1 = new Set(week1.map((t) => t.problemId));
    expect(domainsInWeek1.has('communication')).toBe(true);
    expect(domainsInWeek1.has('repetitive')).toBe(true);
    expect(domainsInWeek1.has('sensory')).toBe(true);
    expect(domainsInWeek1.has('feeding-gi')).toBe(true);
    expect(domainsInWeek1.has('emotion-sleep')).toBe(true);

    // General stage labels are personalized for all symptoms rather than hardcoded to Khay 80/20
    expect(getRoadmapStageForWeek(1).label).not.toMatch(/Khay 80\/20/i);
    expect(getRoadmapStageForWeek(2).label).not.toMatch(/Food Chaining/i);

    // Feeding tasks still evolve across weeks 1 -> 2 -> 4 as proof-case progression
    const week1Feeding = week1.find((t) => t.problemId === 'feeding-gi');
    const week2Feeding = schedule.find((t) => t.weekNumber === 2 && t.problemId === 'feeding-gi');
    const week4Feeding = schedule.find((t) => t.weekNumber === 4 && t.problemId === 'feeding-gi');
    expect(week1Feeding?.title).toMatch(/Khay 80\/20/i);
    expect(week2Feeding?.title).toMatch(/Food Chaining/i);
    expect(week4Feeding?.title).toMatch(/90–90–90|đa dạng/i);
  });

  it('supports 4-week preview week filters and blocks confirmation when all sessions are deleted', () => {
    const onApply = vi.fn();
    const goals = GOAL_DEFINITIONS.filter((g) => g.id === 'goal-comm-choice-aac');
    const week1 = generateSevenDayPreviewSchedule({
      goals,
      preferredSlots: ['evening'],
      weekNumber: 1,
    });
    const week2 = generateSevenDayPreviewSchedule({
      goals,
      preferredSlots: ['evening'],
      weekNumber: 2,
    }).map((t, idx) => ({ ...t, id: `w2-${idx}` }));

    render(
      <SchedulePreview
        initialTasks={[...week1.slice(0, 1), ...week2.slice(0, 1)]}
        preferredSlots={['evening']}
        weeksCount={4}
        confirmLabel="Xác nhận & kích hoạt lộ trình 4 tuần"
        onApply={onApply}
      />
    );

    expect(screen.getByRole('heading', { name: /Bản nháp lộ trình 4 tuần/i })).toBeInTheDocument();
    expect(screen.getByRole('region', { name: /Thời khóa biểu Tuần 1/i })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: /Tuần 2 \(1\)/i })).toBeInTheDocument();

    // Delete Week 1 session, then switch to Tuần 2 timetable and delete Week 2 session
    fireEvent.click(screen.getByRole('button', { name: /Xóa buổi/i }));
    fireEvent.click(screen.getByRole('tab', { name: /Tuần 2/i }));
    expect(screen.getByRole('region', { name: /Thời khóa biểu Tuần 2/i })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Xóa buổi/i }));

    expect(
      screen.getByRole('button', { name: /Xác nhận & kích hoạt lộ trình 4 tuần/i })
    ).toBeDisabled();
    expect(screen.getByText(/Không thể kích hoạt lịch trống/i)).toBeInTheDocument();
  });
});
