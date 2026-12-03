import { fireEvent, render, screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { buildTrainingPlanFromSurvey } from '../data/roadmaps.data';
import type { TimetableTask } from '../types/roadmap.types';
import { RoadmapView } from './RoadmapView';

describe('RoadmapView (Method 1: Tiimo/Structured Timeline, Week Dropdown, Collapsible Flexible & Action Menu)', () => {
  it('renders single-row week/month controls, vertical scheduled timeline with clock rail, and collapsible flexible drawer without custom creation buttons', () => {
    const plan = buildTrainingPlanFromSurvey({
      symptoms: ['Kén ăn theo màu/vị', 'Chậm nói / nhại lời'],
      preferredSlots: ['evening'],
      slotTimeWindows: { evening: { start: '19:30', end: '20:15' } },
      childName: 'Bé Na',
    });

    render(
      <RoadmapView
        selectedProblemIds={['feeding-gi', 'communication']}
        observedSymptoms={['Kén ăn theo màu/vị', 'Chậm nói / nhại lời']}
        presetTitle={plan.presetTitle}
        duration="1m"
        tasks={plan.tasks}
        stars={3}
        childProfile={{
          name: 'Bé Na',
          companionName: 'Bố mẹ',
          preferredSlots: ['evening'],
          slotTimeWindows: { evening: { start: '19:30', end: '20:15' } },
        }}
        onToggleTask={vi.fn()}
        onOpenSurveySetup={vi.fn()}
        onUpdateTask={vi.fn()}
        onDeleteTask={vi.fn()}
        onBack={vi.fn()}
        onNext={vi.fn()}
      />
    );

    expect(
      screen.queryByRole('button', {
        name: /Tùy chỉnh & thêm lịch|Thêm buổi tập|Tạo bài riêng/i,
      })
    ).not.toBeInTheDocument();

    // Week dropdown + 7-column day strip
    expect(screen.getByLabelText(/Chọn tuần/i)).toBeInTheDocument();
    const dayStrip = screen.getByRole('group', { name: /Chọn ngày trong tuần/i });
    expect(within(dayStrip).getAllByRole('button')).toHaveLength(7);

    // Scheduled vertical timeline renders explicit time range
    const scheduledSection = screen.getByRole('region', { name: /Việc hẹn giờ cùng con/i });
    expect(within(scheduledSection).getAllByText(/19:30–20:15/i).length).toBeGreaterThanOrEqual(1);

    // Collapsible flexible routines section toggles cleanly
    const flexibleSection = screen.getByRole('region', { name: /Việc linh hoạt trong ngày/i });
    expect(
      within(flexibleSection).getAllByText(/Linh hoạt trong bữa ăn/i).length
    ).toBeGreaterThanOrEqual(1);
    const flexToggle = screen.getByRole('button', { name: /Việc linh hoạt trong ngày/i });
    expect(flexToggle).toHaveAttribute('aria-expanded', 'true');
    fireEvent.click(flexToggle);
    expect(flexToggle).toHaveAttribute('aria-expanded', 'false');
    expect(within(flexibleSection).queryByText(/Khay 80\/20/i)).not.toBeInTheDocument();
  });

  it('supports compact Week dropdown (Tuần 1..4), Cả tuần, and Month switch seamlessly', () => {
    const tasks: TimetableTask[] = [
      {
        id: 'w1-task',
        problemId: 'communication',
        materialId: 'sol-comm-1',
        timingMode: 'scheduled',
        weekNumber: 1,
        dayIndex: 0,
        slot: 'morning',
        timeWindow: { start: '08:00', end: '08:20' },
        title: 'Bài Tuần 1 chờ ánh mắt',
        goal: 'Mục tiêu tuần 1',
        durationMinutes: 5,
        completed: false,
      },
      {
        id: 'w2-task',
        problemId: 'loud-force',
        materialId: 'sol-loud-1',
        timingMode: 'scheduled',
        weekNumber: 2,
        dayIndex: 0,
        slot: 'evening',
        timeWindow: { start: '19:30', end: '19:50' },
        title: 'Bài Tuần 2 đẩy tường Heavy Work',
        goal: 'Mục tiêu tuần 2',
        durationMinutes: 6,
        completed: false,
      },
    ];

    render(
      <RoadmapView
        selectedProblemIds={['communication', 'loud-force']}
        duration="1m"
        currentWeek={1}
        tasks={tasks}
        stars={1}
        onToggleTask={vi.fn()}
        onUpdateTask={vi.fn()}
        onDeleteTask={vi.fn()}
        onBack={vi.fn()}
        onNext={vi.fn()}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: /^T2/i }));
    expect(screen.getByText('Bài Tuần 1 chờ ánh mắt')).toBeInTheDocument();
    expect(screen.queryByText('Bài Tuần 2 đẩy tường Heavy Work')).not.toBeInTheDocument();

    // Switch via compact Week dropdown to Tuần 2
    fireEvent.change(screen.getByLabelText(/Chọn tuần/i), { target: { value: '2' } });
    expect(screen.getByText('Bài Tuần 2 đẩy tường Heavy Work')).toBeInTheDocument();
    expect(screen.queryByText('Bài Tuần 1 chờ ánh mắt')).not.toBeInTheDocument();

    // Switch to Theo tháng -> shows both weeks chronologically
    fireEvent.click(screen.getByRole('button', { name: /^Tháng$/i }));
    expect(screen.getByText('Bài Tuần 1 chờ ánh mắt')).toBeInTheDocument();
    expect(screen.getByText('Bài Tuần 2 đẩy tường Heavy Work')).toBeInTheDocument();
  });

  it('keeps cards uncluttered and groups Chỉnh giờ + Xóa cleanly inside [⋯] options sheet alongside 3-level evaluation', () => {
    const onUpdateTask = vi.fn();
    const onDeleteTask = vi.fn();
    const onSaveTaskEvaluation = vi.fn();

    const tasks: TimetableTask[] = [
      {
        id: 't-sched-1',
        problemId: 'communication',
        materialId: 'sol-comm-1',
        activityId: 'comm-what-to-play',
        weekNumber: 1,
        dayIndex: 0,
        slot: 'evening',
        timeWindow: { start: '19:30', end: '20:00' },
        timingMode: 'scheduled',
        title: 'Chơi 1-1 chờ ánh mắt 3s',
        goal: 'Tăng ánh mắt',
        durationMinutes: 5,
        completed: false,
      },
    ];

    render(
      <RoadmapView
        selectedProblemIds={['communication']}
        duration="1m"
        currentWeek={1}
        tasks={tasks}
        stars={0}
        onToggleTask={vi.fn()}
        onSaveTaskEvaluation={onSaveTaskEvaluation}
        onUpdateTask={onUpdateTask}
        onDeleteTask={onDeleteTask}
        onBack={vi.fn()}
        onNext={vi.fn()}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: /^T2/i }));

    // Edit time via [⋯] action sheet
    fireEvent.click(screen.getByRole('button', { name: /Tùy chọn: Chơi 1-1 chờ ánh mắt 3s/i }));
    const actionSheet = screen.getByRole('dialog');
    fireEvent.click(within(actionSheet).getByRole('button', { name: /Chỉnh giờ/i }));

    const timeDialog = screen.getByRole('dialog', { name: /Chỉnh thời gian tập/i });
    fireEvent.click(within(timeDialog).getByRole('button', { name: /Buổi Trưa/i }));
    fireEvent.change(within(timeDialog).getByLabelText(/Giờ bắt đầu/i), {
      target: { value: '12:30' },
    });
    fireEvent.change(within(timeDialog).getByLabelText(/Giờ kết thúc/i), {
      target: { value: '13:00' },
    });
    fireEvent.click(within(timeDialog).getByRole('button', { name: /Lưu thời gian/i }));

    expect(onUpdateTask).toHaveBeenCalledWith(
      expect.objectContaining({
        id: 't-sched-1',
        slot: 'noon',
        timeWindow: { start: '12:30', end: '13:00' },
      })
    );

    // 3-level evaluation works in 1 tap from card
    fireEvent.click(screen.getByRole('button', { name: /Đánh giá buổi tập/i }));
    const evalDialog = screen.getByRole('dialog');
    fireEvent.click(within(evalDialog).getByRole('button', { name: /Con chủ động tốt/i }));
    fireEvent.click(within(evalDialog).getByRole('button', { name: /Lưu đánh giá/i }));
    expect(onSaveTaskEvaluation).toHaveBeenCalledWith(
      expect.objectContaining({ taskId: 't-sched-1', supportLevel: 'independent' })
    );

    // Delete via [⋯] action sheet
    fireEvent.click(screen.getByRole('button', { name: /Tùy chọn: Chơi 1-1 chờ ánh mắt 3s/i }));
    const deleteSheet = screen.getByRole('dialog');
    fireEvent.click(within(deleteSheet).getByRole('button', { name: /Xóa khỏi lịch/i }));
    expect(onDeleteTask).toHaveBeenCalledWith('t-sched-1');
  });
});
