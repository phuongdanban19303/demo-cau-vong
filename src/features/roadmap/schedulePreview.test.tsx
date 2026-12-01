import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { GOAL_DEFINITIONS } from '@/features/assessment';
import {
  applySchedulePreviewPreservingHistory,
  generateSevenDayPreviewSchedule,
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

    const slotSelect = screen.getAllByLabelText(/Khung giờ buổi/i)[0] as HTMLSelectElement;
    fireEvent.change(slotSelect, { target: { value: 'evening' } });

    const durationInput = screen.getAllByLabelText(/Thời lượng \(phút\)/i)[0] as HTMLInputElement;
    fireEvent.change(durationInput, { target: { value: '12' } });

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
});
