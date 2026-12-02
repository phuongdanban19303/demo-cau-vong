import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { generateTimetable, getTodayDayIndex } from '../data/roadmaps.data';
import { RoadmapView } from './RoadmapView';

describe('RoadmapView', () => {
  it('renders weekly timetable grid with 7 days, 3 time slots, and week switcher', () => {
    const onChangeDuration = vi.fn();
    const tasks = generateTimetable(['communication', 'sensory'], '1m');

    render(
      <RoadmapView
        selectedProblemIds={['communication', 'sensory']}
        duration="1m"
        tasks={tasks}
        stars={3}
        onChangeDuration={onChangeDuration}
        onToggleTask={vi.fn()}
        onCompleteWeekSample={vi.fn()}
        onBack={vi.fn()}
        onNext={vi.fn()}
      />
    );

    expect(screen.getByRole('table', { name: /Thời khóa biểu đồng hành/i })).toBeInTheDocument();
    for (const day of ['Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6', 'Thứ 7', 'CN']) {
      expect(screen.getByText(day)).toBeInTheDocument();
    }
    expect(screen.getByText('Sáng')).toBeInTheDocument();
    expect(screen.getByText('Chiều')).toBeInTheDocument();
    expect(screen.getByText('Tối')).toBeInTheDocument();

    expect(screen.getByRole('button', { name: 'Tuần 1' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Tuần 4' })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: '2 tháng' }));
    expect(onChangeDuration).toHaveBeenCalledWith('2m');
  });

  it('opens task detail modal from PC card and completes task inside modal', () => {
    const onToggleTask = vi.fn();
    const tasks = generateTimetable(['emotion-sleep'], '1w');

    render(
      <RoadmapView
        selectedProblemIds={['emotion-sleep']}
        duration="1w"
        tasks={tasks}
        stars={0}
        onChangeDuration={vi.fn()}
        onToggleTask={onToggleTask}
        onCompleteWeekSample={vi.fn()}
        onBack={vi.fn()}
        onNext={vi.fn()}
      />
    );

    const guideButtons = screen.getAllByRole('button', { name: /Xem cách làm/i });
    fireEvent.click(guideButtons[0]!);

    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Phát video mô phỏng/i })).toBeInTheDocument();
    expect(screen.getByText(/Các bước thực hành/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Đánh dấu hoàn thành buổi này/i }));
    expect(onToggleTask).toHaveBeenCalledTimes(1);
  });

  it('renders mobile dot/icon buttons that open task detail modal on tap', () => {
    const tasks = generateTimetable(['communication'], '1w');

    render(
      <RoadmapView
        selectedProblemIds={['communication']}
        duration="1w"
        tasks={tasks}
        stars={0}
        onChangeDuration={vi.fn()}
        onToggleTask={vi.fn()}
        onCompleteWeekSample={vi.fn()}
        onBack={vi.fn()}
        onNext={vi.fn()}
      />
    );

    const mobileDotButtons = screen.getAllByRole('button', { name: /Mở chi tiết:/i });
    expect(mobileDotButtons.length).toBe(tasks.length);

    fireEvent.click(mobileDotButtons[0]!);
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.getByText(/Mục tiêu buổi tập/i)).toBeInTheDocument();
  });

  it('triggers onToggleTask directly from schedule card', () => {
    const onToggleTask = vi.fn();
    const tasks = generateTimetable(['emotion-sleep'], '1w');

    render(
      <RoadmapView
        selectedProblemIds={['emotion-sleep']}
        duration="1w"
        tasks={tasks}
        stars={0}
        onChangeDuration={vi.fn()}
        onToggleTask={onToggleTask}
        onCompleteWeekSample={vi.fn()}
        onBack={vi.fn()}
        onNext={vi.fn()}
      />
    );

    const completeButtons = screen.getAllByRole('button', { name: 'Hoàn thành' });
    fireEvent.click(completeButtons[0]!);
    expect(onToggleTask).toHaveBeenCalled();
    expect(screen.queryByRole('button', { name: /SOS Meltdown/i })).not.toBeInTheDocument();
  });

  it('triggers onStartActivity from linked communication timetable task', () => {
    const onStartActivity = vi.fn();
    const tasks = generateTimetable(['communication'], '1w');

    render(
      <RoadmapView
        selectedProblemIds={['communication']}
        duration="1w"
        tasks={tasks}
        stars={0}
        onChangeDuration={vi.fn()}
        onToggleTask={vi.fn()}
        onCompleteWeekSample={vi.fn()}
        onStartActivity={onStartActivity}
        onBack={vi.fn()}
        onNext={vi.fn()}
      />
    );

    fireEvent.click(screen.getAllByRole('button', { name: /Bắt đầu cùng con/i })[0]!);
    expect(onStartActivity).toHaveBeenCalledWith('comm-what-to-play', expect.any(String));
  });

  it('schedules any activity into today via onScheduleToday', () => {
    const onScheduleToday = vi.fn();
    const tasks = generateTimetable(['communication'], '1w');

    render(
      <RoadmapView
        selectedProblemIds={['communication']}
        duration="1w"
        tasks={tasks}
        stars={0}
        onChangeDuration={vi.fn()}
        onToggleTask={vi.fn()}
        onCompleteWeekSample={vi.fn()}
        onScheduleToday={onScheduleToday}
        onBack={vi.fn()}
        onNext={vi.fn()}
      />
    );

    fireEvent.change(screen.getByLabelText(/Chọn bài thực hành cho tuần/i), {
      target: { value: 'self-care-shoes' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Thêm vào hôm nay/i }));
    expect(onScheduleToday).toHaveBeenCalledWith(
      'self-care-shoes',
      'morning',
      getTodayDayIndex(),
      1
    );
  });

  it('highlights today column, displays daily fixed routines, supports drag-and-drop rescheduling, deletion, and adaptive pace adjustment', () => {
    const onMoveTask = vi.fn();
    const onDeleteTask = vi.fn();
    const onAdjustWeekPace = vi.fn();
    const tasks = generateTimetable(['communication'], '1w');
    const firstTask = tasks[0]!;

    const { container } = render(
      <RoadmapView
        selectedProblemIds={['communication']}
        duration="1w"
        tasks={tasks}
        stars={1}
        onChangeDuration={vi.fn()}
        onToggleTask={vi.fn()}
        onCompleteWeekSample={vi.fn()}
        onMoveTask={onMoveTask}
        onDeleteTask={onDeleteTask}
        onAdjustWeekPace={onAdjustWeekPace}
        onBack={vi.fn()}
        onNext={vi.fn()}
      />
    );

    expect(screen.getByText(/Hôm nay/i)).toBeInTheDocument();
    expect(screen.getByText(/Nếp sinh hoạt lặp đều mỗi ngày/i)).toBeInTheDocument();

    // Drag first task card onto Thứ 5 (dayIndex = 3), Buổi Tối ('evening')
    const draggableCard = container.querySelector(`[data-task-id="${firstTask.id}"]`)!;
    const targetCell = container.querySelector('td[data-day-index="3"][data-slot="evening"]')!;
    expect(draggableCard).toHaveAttribute('draggable', 'true');

    fireEvent.dragStart(draggableCard);
    fireEvent.dragOver(targetCell);
    fireEvent.drop(targetCell);

    expect(onMoveTask).toHaveBeenCalledWith(firstTask.id, 3, 'evening');

    // Adjust pace on 'Còn khó khăn'
    fireEvent.click(screen.getByRole('button', { name: /Còn khó khăn/i }));
    expect(onAdjustWeekPace).toHaveBeenCalledWith(1, 'challenging');

    // Open task modal & delete task
    fireEvent.click(screen.getAllByRole('button', { name: /Xem cách làm/i })[0]!);
    fireEvent.click(screen.getByRole('button', { name: /Xóa khỏi lịch/i }));
    expect(onDeleteTask).toHaveBeenCalledWith(firstTask.id);
  });

  it('opens 3-level feeding outcome modal when completing a feeding task and supports custom feeding task creation', () => {
    const onRecordFeedingOutcome = vi.fn();
    const onAddCustomTask = vi.fn();
    const feedingTasks = generateTimetable(['feeding-gi'], '1w');

    render(
      <RoadmapView
        selectedProblemIds={['feeding-gi']}
        duration="1w"
        tasks={feedingTasks}
        stars={0}
        onChangeDuration={vi.fn()}
        onToggleTask={vi.fn()}
        onCompleteWeekSample={vi.fn()}
        onRecordFeedingOutcome={onRecordFeedingOutcome}
        onAddCustomTask={onAddCustomTask}
        onBack={vi.fn()}
        onNext={vi.fn()}
      />
    );

    // Completing a feeding-gi task opens the 3-level outcome modal
    fireEvent.click(screen.getAllByRole('button', { name: 'Hoàn thành' })[0]!);
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Con thích ăn/i }));
    fireEvent.click(screen.getByRole('button', { name: /Lưu đánh giá/i }));

    expect(onRecordFeedingOutcome).toHaveBeenCalledWith(
      expect.objectContaining({
        taskId: feedingTasks[0]!.id,
        rating: 'liked',
      })
    );

    // Add custom feeding task
    fireEvent.click(screen.getByRole('button', { name: /Tự lên kế hoạch cá nhân/i }));
    fireEvent.change(screen.getByLabelText(/Tên hoạt động hoặc món làm quen/i), {
      target: { value: 'Thử 2 miếng bí đỏ hấp' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Lưu hoạt động vào lịch/i }));
    expect(onAddCustomTask).toHaveBeenCalledWith(
      expect.objectContaining({
        title: 'Thử 2 miếng bí đỏ hấp',
        problemId: 'feeding-gi',
      })
    );
  });
});
