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

    // Schedule-level roadmap controls (weeks, duration, per-week pace) are directly accessible on the timetable
    expect(screen.getByRole('button', { name: 'Tuần 1' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Tuần 4' })).toBeInTheDocument();
    expect(screen.getAllByText(/Giai đoạn 1:/i).length).toBeGreaterThanOrEqual(1);

    // Setting Week 1 pace to 'Còn khó khăn' must NOT leak into Week 2 or Week 3
    fireEvent.click(screen.getByRole('button', { name: /Còn khó khăn/i }));
    expect(screen.getByRole('button', { name: /Còn khó khăn/i })).toHaveAttribute(
      'aria-pressed',
      'true'
    );
    expect(screen.getByRole('status')).toHaveTextContent(/Tự điều chỉnh nhịp tuần 1/i);

    fireEvent.click(screen.getByRole('button', { name: 'Tuần 2' }));
    expect(screen.getAllByText(/Giai đoạn 2:/i).length).toBeGreaterThanOrEqual(1);
    expect(screen.getByRole('button', { name: /Còn khó khăn/i })).toHaveAttribute(
      'aria-pressed',
      'false'
    );
    expect(screen.getByRole('button', { name: /Bình thường/i })).toHaveAttribute(
      'aria-pressed',
      'true'
    );
    expect(screen.queryByRole('status')).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Tuần 4' }));
    expect(screen.getAllByText(/Giai đoạn 3:/i).length).toBeGreaterThanOrEqual(1);

    fireEvent.click(screen.getByRole('button', { name: '2 tháng' }));
    expect(onChangeDuration).toHaveBeenCalledWith('2m');

    // Profile & quick-add tools stay tucked inside Tùy chỉnh & thêm lịch modal
    fireEvent.click(screen.getByRole('button', { name: /Tùy chỉnh & thêm lịch/i }));
    expect(screen.getByRole('dialog', { name: /Tùy chỉnh & thêm lịch/i })).toHaveClass(
      'ui-modal-backdrop--sheet'
    );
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

  it('schedules any activity into today via bottom-sheet modal and onScheduleToday', () => {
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

    expect(screen.queryByLabelText(/Chọn bài thực hành cho tuần/i)).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Tùy chỉnh & thêm lịch/i }));
    fireEvent.click(screen.getByRole('button', { name: /Thêm buổi tập/i }));
    expect(screen.getByRole('dialog', { name: /Thêm buổi tập vào lịch/i })).toHaveClass(
      'ui-modal-backdrop--sheet'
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

    // Drag first task card onto Thứ 5 (dayIndex = 3), Buổi Tối ('evening')
    const draggableCard = container.querySelector(`[data-task-id="${firstTask.id}"]`)!;
    const targetCell = container.querySelector('td[data-day-index="3"][data-slot="evening"]')!;
    expect(draggableCard).toHaveAttribute('draggable', 'true');

    fireEvent.dragStart(draggableCard);
    fireEvent.dragOver(targetCell);
    fireEvent.drop(targetCell);

    expect(onMoveTask).toHaveBeenCalledWith(firstTask.id, 3, 'evening');

    // Open control sheet -> check daily routines & adjust pace on 'Còn khó khăn'
    fireEvent.click(screen.getByRole('button', { name: /Tùy chỉnh & thêm lịch/i }));
    expect(screen.getByText(/Nếp sinh hoạt lặp đều mỗi ngày/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Còn khó khăn/i }));
    expect(onAdjustWeekPace).toHaveBeenCalledWith(1, 'challenging');
    fireEvent.click(screen.getByRole('button', { name: /Đóng/i }));

    // Open task modal & delete task
    fireEvent.click(screen.getAllByRole('button', { name: /Xem cách làm/i })[0]!);
    fireEvent.click(screen.getByRole('button', { name: /Xóa khỏi lịch/i }));
    expect(onDeleteTask).toHaveBeenCalledWith(firstTask.id);
  });

  it('supports mobile day-strip and slot-list view without relying on 7-column table or drag-and-drop', () => {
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

    fireEvent.click(screen.getByRole('button', { name: /^Theo ngày$/i }));
    expect(screen.getByRole('region', { name: /Lịch theo ngày/i })).toBeInTheDocument();
    expect(
      screen.queryByRole('table', { name: /Thời khóa biểu đồng hành/i })
    ).not.toBeInTheDocument();

    // Select Thứ 4 (dayIndex 2) where comm-what-to-play sits in afternoon
    fireEvent.click(screen.getByRole('button', { name: /^T4/i }));
    fireEvent.click(screen.getByRole('button', { name: /Bắt đầu cùng con/i }));
    expect(onStartActivity).toHaveBeenCalledWith('comm-what-to-play', expect.any(String));
  });

  it('supports inline evaluation (what child did + %) directly inside each scheduled task card', () => {
    const onSaveTaskEvaluation = vi.fn();
    const tasks = [
      {
        id: 'task-teacch-1',
        problemId: 'communication' as const,
        materialId: 'sol-comm-2',
        weekNumber: 1,
        dayIndex: 0,
        slot: 'morning' as const,
        title: 'Dán lịch thẻ TEACCH',
        goal: 'Nhận biết trình tự sáng',
        durationMinutes: 10,
        completed: false,
      },
      {
        id: 'task-choice-2',
        problemId: 'communication' as const,
        materialId: 'sol-comm-1',
        activityId: 'comm-what-to-play',
        weekNumber: 1,
        dayIndex: 0,
        slot: 'morning' as const,
        title: 'Con muốn chơi gì?',
        goal: 'Chọn 1 trong 2 đồ chơi',
        durationMinutes: 10,
        completed: true,
      },
    ];

    const existingLogs = [
      {
        id: 'task-eval-task-choice-2',
        activityId: 'comm-what-to-play',
        activityTitle: 'Con muốn chơi gì?',
        groupId: 'comm-language' as const,
        groupTitle: 'Giao tiếp và ngôn ngữ',
        source: 'roadmap' as const,
        taskId: 'task-choice-2',
        completedAt: '2026-12-01T08:30:00.000Z',
        confirmedAt: '2026-12-01T08:31:00.000Z',
        supportLevel: 'prompted' as const,
        summaryText: 'Con tự chỉ đúng quả bóng 3/4 lượt',
        note: 'Con tự chỉ đúng quả bóng 3/4 lượt',
        measurement: {
          mode: 'counts' as const,
          unitLabel: 'lượt',
          independent: 3,
          supported: 1,
          notYet: 0,
          source: 'parent-confirmed' as const,
        },
      },
    ];

    render(
      <RoadmapView
        selectedProblemIds={['communication']}
        duration="1w"
        currentWeek={1}
        tasks={tasks}
        activityLogs={existingLogs}
        stars={1}
        onChangeDuration={vi.fn()}
        onToggleTask={vi.fn()}
        onCompleteWeekSample={vi.fn()}
        onSaveTaskEvaluation={onSaveTaskEvaluation}
        onBack={vi.fn()}
        onNext={vi.fn()}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: /^Theo ngày$/i }));
    fireEvent.click(screen.getByRole('button', { name: /^T2/i }));

    // Existing evaluated task shows what child did + % inline
    expect(screen.getByText(/Tự làm: 75%/i)).toBeInTheDocument();
    expect(screen.getByText(/Con tự chỉ đúng quả bóng 3\/4 lượt/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Sửa đánh giá/i })).toBeInTheDocument();

    // Unevaluated reference task opens evaluation in a bottom-sheet dialog
    fireEvent.click(screen.getByRole('button', { name: /Đánh giá buổi tập/i }));
    const evalDialog = screen.getByRole('dialog', { name: /Đánh giá buổi tập/i });
    expect(evalDialog).toHaveClass('ui-modal-backdrop--sheet');
    fireEvent.change(screen.getByLabelText(/Con đã làm được gì trong buổi này/i), {
      target: { value: 'Con tự dán 2 thẻ đầu, thẻ cuối mẹ chỉ tay' },
    });
    fireEvent.change(screen.getByLabelText('Con tự làm'), { target: { value: '2' } });
    fireEvent.change(screen.getByLabelText('Đạt có hỗ trợ'), { target: { value: '1' } });
    fireEvent.change(screen.getByLabelText('Chưa đạt'), { target: { value: '1' } });

    expect(screen.getByText(/Tự làm: 50% \(2\/4 lượt\)/i)).toBeInTheDocument();
    expect(screen.getByText(/Đạt gồm hỗ trợ: 75% \(3\/4 lượt\)/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Lưu đánh giá/i }));

    expect(onSaveTaskEvaluation).toHaveBeenCalledWith(
      expect.objectContaining({
        taskId: 'task-teacch-1',
        note: 'Con tự dán 2 thẻ đầu, thẻ cuối mẹ chỉ tay',
        measurement: expect.objectContaining({
          mode: 'counts',
          independent: 2,
          supported: 1,
          notYet: 1,
        }),
      })
    );
  });

  it('supports touch/pointer drag-and-drop via drag handle across slots and days', () => {
    const onMoveTask = vi.fn();
    const tasks = [
      {
        id: 'task-drag-1',
        problemId: 'communication' as const,
        materialId: 'sol-comm-1',
        activityId: 'comm-what-to-play',
        weekNumber: 1,
        dayIndex: 0,
        slot: 'morning' as const,
        title: 'Con muốn chơi gì?',
        goal: 'Chọn 1 trong 2 đồ chơi',
        durationMinutes: 10,
        completed: false,
      },
    ];

    const { container } = render(
      <RoadmapView
        selectedProblemIds={['communication']}
        duration="1w"
        currentWeek={1}
        tasks={tasks}
        stars={0}
        onChangeDuration={vi.fn()}
        onToggleTask={vi.fn()}
        onCompleteWeekSample={vi.fn()}
        onMoveTask={onMoveTask}
        onBack={vi.fn()}
        onNext={vi.fn()}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: /^Bảng tuần$/i }));
    const targetCell = container.querySelector(
      'td[data-drop-day="2"][data-drop-slot="afternoon"]'
    ) as HTMLElement;
    expect(targetCell).toBeTruthy();

    const originalElementsFromPoint = document.elementsFromPoint;
    document.elementsFromPoint = vi.fn(() => [targetCell]);

    try {
      const handle = screen.getByRole('button', {
        name: /Kéo thả để đổi lịch: Con muốn chơi gì\?/i,
      });
      fireEvent.pointerDown(handle, { clientX: 50, clientY: 50, pointerId: 1 });
      fireEvent.pointerMove(window, { clientX: 200, clientY: 180, pointerId: 1 });
      fireEvent.pointerUp(window, { clientX: 200, clientY: 180, pointerId: 1 });

      expect(onMoveTask).toHaveBeenCalledWith('task-drag-1', 2, 'afternoon');
    } finally {
      document.elementsFromPoint = originalElementsFromPoint;
    }
  });

  it('personalizes schedule header with child profile, preferred slots, priority goals, custom task creation, and per-task adaptation editing', () => {
    const onAddCustomTask = vi.fn();
    const onUpdateTask = vi.fn();
    const onUpdateChildInterests = vi.fn();
    const tasks = [
      {
        id: 'task-pers-1',
        problemId: 'communication' as const,
        materialId: 'sol-comm-1',
        activityId: 'comm-what-to-play',
        goalId: 'goal-comm-request',
        isPriorityGoal: true,
        weekNumber: 1,
        dayIndex: 0,
        slot: 'evening' as const,
        title: 'Con muốn chơi gì?',
        goal: 'Chọn 1 trong 2 đồ chơi bằng chỉ tay hoặc chạm thẻ',
        durationMinutes: 10,
        completed: false,
      },
    ];

    render(
      <RoadmapView
        selectedProblemIds={['communication']}
        duration="1w"
        currentWeek={1}
        tasks={tasks}
        stars={2}
        childProfile={{
          name: 'Bé Na',
          companionName: 'Mẹ',
          preferredSlots: ['evening'],
          favoriteNote: 'Xe buýt vàng, nho xanh',
        }}
        selectedGoals={[
          {
            goalId: 'goal-comm-request',
            version: 1,
            problemId: 'communication',
            selectedAt: '2026-12-01',
            sourceSnapshotId: 'snap-1',
            sourceSymptoms: ['Chậm nói / nhại lời'],
            usualSupportCondition: 'Gợi ý 2 thẻ hình quen thuộc',
            difficultyLabel: 'Cơ bản',
            isPriority: true,
          },
        ]}
        onChangeDuration={vi.fn()}
        onToggleTask={vi.fn()}
        onCompleteWeekSample={vi.fn()}
        onAddCustomTask={onAddCustomTask}
        onUpdateTask={onUpdateTask}
        onUpdateChildInterests={onUpdateChildInterests}
        onBack={vi.fn()}
        onNext={vi.fn()}
      />
    );

    // Personalized header shows child's name; 3 control panels open via Tùy chỉnh & thêm lịch modal
    expect(screen.getByRole('heading', { name: /Lịch tập riêng cho Bé Na/i })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Tùy chỉnh & thêm lịch/i }));
    expect(screen.getByText(/Cùng Mẹ/i)).toBeInTheDocument();
    expect(screen.queryByDisplayValue('Xe buýt vàng, nho xanh')).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Mục tiêu & sở thích/i }));
    expect(screen.getByRole('dialog', { name: /Mục tiêu & sở thích/i })).toHaveClass(
      'ui-modal-backdrop--sheet'
    );
    expect(screen.getByDisplayValue('Xe buýt vàng, nho xanh')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Đóng/i }));

    // Closing sub-modal automatically returns to Tùy chỉnh & thêm lịch without needing another tap
    expect(screen.getByRole('dialog', { name: /Tùy chỉnh & thêm lịch/i })).toBeInTheDocument();
    expect(screen.queryByText(/Cất giày khi về nhà/i)).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Xem 3 nếp/i }));
    expect(screen.getByRole('dialog', { name: /Nếp sinh hoạt mỗi ngày/i })).toHaveClass(
      'ui-modal-backdrop--sheet'
    );
    expect(screen.getByText(/Cất giày khi về nhà/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Đóng/i }));

    // Automatically back inside Tùy chỉnh & thêm lịch -> open Tạo bài riêng directly
    expect(screen.getByRole('dialog', { name: /Tùy chỉnh & thêm lịch/i })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Tạo bài riêng/i }));
    expect(screen.getByRole('dialog', { name: /Tạo bài riêng cho bé/i })).toHaveClass(
      'ui-modal-backdrop--sheet'
    );
    fireEvent.change(screen.getByLabelText(/Tên bài tập riêng của con/i), {
      target: { value: 'Bé Na xin mở hộp nho xanh' },
    });
    fireEvent.change(screen.getByLabelText(/Mục tiêu cụ thể của buổi này/i), {
      target: { value: 'Con nói hoặc chạm thẻ Mở giúp con' },
    });
    fireEvent.change(screen.getByLabelText(/Gợi ý \/ đồ vật quen dùng/i), {
      target: { value: 'Dùng hộp nho xanh con thích' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Thêm bài riêng vào lịch/i }));

    expect(onAddCustomTask).toHaveBeenCalledWith(
      expect.objectContaining({
        title: 'Bé Na xin mở hộp nho xanh',
        goal: 'Con nói hoặc chạm thẻ Mở giúp con',
        personalNote: 'Dùng hộp nho xanh con thích',
        isCustom: true,
      })
    );

    // Parent customizes an existing scheduled task inside bottom-sheet modal
    fireEvent.click(screen.getByRole('button', { name: /^Theo ngày$/i }));
    fireEvent.click(screen.getByRole('button', { name: /^T2/i }));
    // Favorite note from profile immediately shows as live reinforcer cue on task card & detail modal
    expect(screen.getByText(/Khích lệ: Xe buýt vàng, nho xanh/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Xem cách làm/i }));
    expect(screen.getByRole('dialog')).toHaveTextContent(
      /Mồi khích lệ cho Bé Na:\s*Xe buýt vàng, nho xanh/i
    );
    fireEvent.click(screen.getByRole('button', { name: /Đóng/i }));
    fireEvent.click(screen.getByRole('button', { name: /^Tùy chỉnh$/i }));
    expect(screen.getByRole('dialog', { name: /Tùy chỉnh bài tập/i })).toHaveClass(
      'ui-modal-backdrop--sheet'
    );
    fireEvent.change(screen.getByLabelText(/Gợi ý riêng cho Bé Na/i), {
      target: { value: 'Đưa xe buýt vàng và bóng xanh để con chọn' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Lưu tùy chỉnh/i }));

    expect(onUpdateTask).toHaveBeenCalledWith(
      expect.objectContaining({
        id: 'task-pers-1',
        personalNote: 'Đưa xe buýt vàng và bóng xanh để con chọn',
      })
    );
  });

  it('lets parent toggle preferred slots and regenerate a personalized suggested schedule while keeping manual edit/move', () => {
    const onTogglePreferredSlot = vi.fn();
    const onRegeneratePersonalizedSchedule = vi.fn();

    render(
      <RoadmapView
        selectedProblemIds={['communication']}
        duration="1w"
        currentWeek={1}
        tasks={[]}
        stars={0}
        childProfile={{
          name: 'Bé Na',
          companionName: 'Mẹ',
          preferredSlots: ['evening'],
          favoriteNote: 'Xe buýt vàng',
        }}
        onChangeDuration={vi.fn()}
        onToggleTask={vi.fn()}
        onCompleteWeekSample={vi.fn()}
        onTogglePreferredSlot={onTogglePreferredSlot}
        onRegeneratePersonalizedSchedule={onRegeneratePersonalizedSchedule}
        onBack={vi.fn()}
        onNext={vi.fn()}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: /Tùy chỉnh & thêm lịch/i }));
    fireEvent.click(screen.getByRole('button', { name: /^Buổi Sáng$/i }));
    expect(onTogglePreferredSlot).toHaveBeenCalledWith('morning');

    fireEvent.click(screen.getByRole('button', { name: /Gợi ý lại lịch/i }));
    expect(onRegeneratePersonalizedSchedule).toHaveBeenCalledTimes(1);
  });

  it('lets parent switch priority goals inside a bottom-sheet modal without redoing full assessment', () => {
    const onChangeSelectedGoals = vi.fn();

    render(
      <RoadmapView
        selectedProblemIds={['communication', 'sensory']}
        duration="1w"
        currentWeek={1}
        tasks={[]}
        stars={1}
        childProfile={{
          name: 'Bé Na',
          companionName: 'Mẹ',
          preferredSlots: ['evening'],
        }}
        selectedGoals={[
          {
            goalId: 'goal-comm-choice-aac',
            version: 1,
            problemId: 'communication',
            selectedAt: '2026-12-01',
            sourceSnapshotId: 'snap-1',
            sourceSymptoms: [],
            usualSupportCondition: 'Gợi ý 2 thẻ',
            difficultyLabel: 'Cơ bản',
            isPriority: true,
          },
          {
            goalId: 'goal-rep-transition',
            version: 1,
            problemId: 'repetitive',
            selectedAt: '2026-12-01',
            sourceSnapshotId: 'snap-1',
            sourceSymptoms: [],
            usualSupportCondition: 'Báo trước 1 phút',
            difficultyLabel: 'Cơ bản',
            isPriority: true,
          },
          {
            goalId: 'goal-sensory-rest',
            version: 1,
            problemId: 'sensory',
            selectedAt: '2026-12-01',
            sourceSnapshotId: 'snap-1',
            sourceSymptoms: [],
            usualSupportCondition: 'Chọn thẻ nghỉ',
            difficultyLabel: 'Cơ bản',
            isPriority: false,
          },
        ]}
        onChangeDuration={vi.fn()}
        onToggleTask={vi.fn()}
        onCompleteWeekSample={vi.fn()}
        onChangeSelectedGoals={onChangeSelectedGoals}
        onBack={vi.fn()}
        onNext={vi.fn()}
      />
    );

    // Unified Mục tiêu & sở thích bottom-sheet modal handles both interests and switching priority goals
    fireEvent.click(screen.getByRole('button', { name: /Tùy chỉnh & thêm lịch/i }));
    expect(screen.queryByRole('button', { name: /^Đổi mục tiêu$/i })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Mục tiêu & sở thích/i }));
    expect(screen.getByRole('dialog', { name: /Mục tiêu & sở thích/i })).toHaveClass(
      'ui-modal-backdrop--sheet'
    );
    fireEvent.click(screen.getAllByRole('button', { name: /Đưa lên ưu tiên/i })[0]!);

    // Choose to replace Priority #1 -> keeps Priority #2 ('goal-rep-transition') as priority!
    fireEvent.click(screen.getByRole('button', { name: /Thay cho Ưu tiên #1/i }));

    expect(onChangeSelectedGoals).toHaveBeenCalledTimes(1);
    const updatedGoals = onChangeSelectedGoals.mock.calls[0]![0];
    expect(updatedGoals[0].isPriority).toBe(true);
    expect(updatedGoals[1].goalId).toBe('goal-rep-transition');
    expect(updatedGoals[1].isPriority).toBe(true);
    expect(updatedGoals.filter((g: { isPriority: boolean }) => g.isPriority)).toHaveLength(2);
    expect(
      updatedGoals.some(
        (g: { goalId: string; isPriority: boolean }) =>
          g.goalId === 'goal-comm-choice-aac' && !g.isPriority
      )
    ).toBe(true);
  });
});
