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
        name: /Tùy chỉnh & thêm lịch|Thêm buổi tập|Tạo bài riêng|Về Học liệu|Xem Tiến bộ của bé/i,
      })
    ).not.toBeInTheDocument();

    // Week dropdown + 7-column day strip
    expect(
      screen.getByRole('heading', { name: /Lịch học của bố mẹ với Bé Na/i })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: /Lịch học của bố mẹ với Bé Na/i })
    ).toBeInTheDocument();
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

  it('supports compact Week dropdown (Tuần 1..4) and Bảng tuần (Buổi × T2..CN matrix) without Cả tuần/Tháng buttons', () => {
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

    expect(screen.queryByRole('button', { name: /^Cả tuần$/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /^Tháng$/i })).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /^T2/i }));
    expect(screen.getByText('Bài Tuần 1 chờ ánh mắt')).toBeInTheDocument();
    expect(screen.queryByText('Bài Tuần 2 đẩy tường Heavy Work')).not.toBeInTheDocument();

    // Switch via compact Week dropdown to Tuần 2
    fireEvent.change(screen.getByLabelText(/Chọn tuần/i), { target: { value: '2' } });
    expect(screen.getByText('Bài Tuần 2 đẩy tường Heavy Work')).toBeInTheDocument();
    expect(screen.queryByText('Bài Tuần 1 chờ ánh mắt')).not.toBeInTheDocument();

    // Switch to Bảng tuần -> renders Buổi × T2..CN weekly timetable matrix for selected week
    fireEvent.click(screen.getByRole('button', { name: /^Bảng tuần$/i }));
    const boardRegion = screen.getByRole('region', { name: /Thời khóa biểu bảng tuần/i });
    expect(within(boardRegion).getByText(/Thời khóa biểu Tuần 2/i)).toBeInTheDocument();
    expect(within(boardRegion).getByRole('columnheader', { name: /^Buổi$/i })).toBeInTheDocument();
    expect(within(boardRegion).getByText('Bài Tuần 2 đẩy tường Heavy Work')).toBeInTheDocument();

    // Clicking a day header in Bảng tuần returns to day detail view
    fireEvent.click(within(boardRegion).getByRole('button', { name: /Xem chi tiết Thứ 2/i }));
    expect(
      screen.queryByRole('region', { name: /Thời khóa biểu bảng tuần/i })
    ).not.toBeInTheDocument();
    expect(screen.getByRole('region', { name: /Việc hẹn giờ cùng con/i })).toBeInTheDocument();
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

    // Edit time via [⋯] action sheet — keeps only Week + clock start/end (day & slot moved via drag-drop)
    fireEvent.click(screen.getByRole('button', { name: /Tùy chọn: Chơi 1-1 chờ ánh mắt 3s/i }));
    const actionSheet = screen.getByRole('dialog');
    fireEvent.click(within(actionSheet).getByRole('button', { name: /Chỉnh giờ/i }));

    const timeDialog = screen.getByRole('dialog', { name: /Chỉnh thời gian tập/i });
    expect(
      within(timeDialog).queryByRole('group', { name: /Chọn ngày tập/i })
    ).not.toBeInTheDocument();
    expect(
      within(timeDialog).queryByRole('group', { name: /Chọn buổi tập/i })
    ).not.toBeInTheDocument();
    fireEvent.click(within(timeDialog).getByRole('button', { name: /^Tuần 2$/i }));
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
        weekNumber: 2,
        dayIndex: 0,
        slot: 'evening',
        timeWindow: { start: '12:30', end: '13:00' },
      })
    );

    // Switch back to Tuần 1 and test pointer drag-and-drop onto another (day, slot) cell in Bảng tuần
    fireEvent.change(screen.getByLabelText(/Chọn tuần/i), { target: { value: '1' } });
    fireEvent.click(screen.getByRole('button', { name: /^Bảng tuần$/i }));
    const boardRegion = screen.getByRole('region', { name: /Thời khóa biểu bảng tuần/i });
    const dragArea = within(boardRegion)
      .getByText('Chơi 1-1 chờ ánh mắt 3s')
      .closest('.roadmap-matrix-card__drag-area');
    expect(dragArea).not.toBeNull();
    const targetCell = boardRegion.querySelector('td[data-slot="noon"][data-day-index="2"]');
    expect(targetCell).not.toBeNull();

    const originalElementsFromPoint = document.elementsFromPoint;
    document.elementsFromPoint = () => [targetCell!];
    try {
      fireEvent(
        dragArea!,
        new MouseEvent('pointerdown', { bubbles: true, clientX: 10, clientY: 10, button: 0 })
      );
      fireEvent(
        window,
        new MouseEvent('pointermove', { bubbles: true, clientX: 120, clientY: 120 })
      );
      fireEvent(window, new MouseEvent('pointerup', { bubbles: true, clientX: 120, clientY: 120 }));
    } finally {
      document.elementsFromPoint = originalElementsFromPoint;
    }

    expect(onUpdateTask).toHaveBeenCalledWith(
      expect.objectContaining({
        id: 't-sched-1',
        dayIndex: 2,
        slot: 'noon',
      })
    );

    // Return to day view for remaining evaluation & delete assertions
    fireEvent.click(within(boardRegion).getByRole('button', { name: /Xem chi tiết Thứ 2/i }));

    // 3-level evaluation works in 1 tap from card
    fireEvent.click(screen.getByRole('button', { name: /Đánh giá buổi tập/i }));
    const evalDialog = screen.getByRole('dialog');
    fireEvent.click(within(evalDialog).getByRole('button', { name: /Con chủ động tốt/i }));
    fireEvent.click(within(evalDialog).getByRole('button', { name: /Lưu đánh giá/i }));
    expect(onSaveTaskEvaluation).toHaveBeenCalledWith(
      expect.objectContaining({ taskId: 't-sched-1', supportLevel: 'independent' })
    );

    // Seamless navigation: opening Chỉnh giờ tập from [⋯] and clicking Đóng returns to [⋯] menu
    fireEvent.click(screen.getByRole('button', { name: /Tùy chọn: Chơi 1-1 chờ ánh mắt 3s/i }));
    fireEvent.click(
      within(screen.getByRole('dialog')).getByRole('button', { name: /Chỉnh giờ tập/i })
    );
    expect(screen.getByRole('dialog', { name: /Chỉnh thời gian tập/i })).toBeInTheDocument();
    fireEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: /^Đóng$/i }));
    expect(screen.getByRole('dialog', { name: /Chơi 1-1 chờ ánh mắt 3s/i })).toBeInTheDocument();

    // Delete via [⋯] action sheet -> requires explicit confirmation dialog, Giữ lại returns to menu
    const deleteSheet = screen.getByRole('dialog');
    fireEvent.click(within(deleteSheet).getByRole('button', { name: /Xóa khỏi lịch/i }));
    expect(onDeleteTask).not.toHaveBeenCalled();

    const cancelConfirm = screen.getByRole('dialog', { name: /Xóa buổi tập khỏi lịch\?/i });
    fireEvent.click(within(cancelConfirm).getByRole('button', { name: /Giữ lại/i }));
    expect(onDeleteTask).not.toHaveBeenCalled();

    // Already back on [⋯] menu without reopening -> tap Xóa khỏi lịch and confirm deletion
    fireEvent.click(
      within(screen.getByRole('dialog')).getByRole('button', { name: /Xóa khỏi lịch/i })
    );
    const confirmDialog = screen.getByRole('dialog', { name: /Xóa buổi tập khỏi lịch\?/i });
    fireEvent.click(within(confirmDialog).getByRole('button', { name: /Xác nhận xóa/i }));
    expect(onDeleteTask).toHaveBeenCalledWith('t-sched-1');
  });

  it('supports easy horizontal scrolling controls on Bảng tuần and restricts touch drag to grip handle so swiping cards scrolls freely', () => {
    const onUpdateTask = vi.fn();
    const originalScrollTo = HTMLElement.prototype.scrollTo;
    const scrollToSpy = vi.fn();
    HTMLElement.prototype.scrollTo = scrollToSpy;

    const tasks: TimetableTask[] = [
      {
        id: 'touch-swipe-task',
        problemId: 'communication',
        materialId: 'sol-comm-1',
        weekNumber: 1,
        dayIndex: 0,
        slot: 'morning',
        timeWindow: { start: '08:00', end: '08:15' },
        timingMode: 'scheduled',
        title: 'Chào hỏi buổi sáng',
        goal: 'Tăng giao tiếp',
        durationMinutes: 10,
        completed: false,
      },
    ];

    try {
      render(
        <RoadmapView
          selectedProblemIds={['communication']}
          duration="1m"
          currentWeek={1}
          tasks={tasks}
          stars={0}
          onToggleTask={vi.fn()}
          onUpdateTask={onUpdateTask}
          onDeleteTask={vi.fn()}
          onBack={vi.fn()}
          onNext={vi.fn()}
        />
      );

      fireEvent.click(screen.getByRole('button', { name: /^Bảng tuần$/i }));
      const boardRegion = screen.getByRole('region', { name: /Thời khóa biểu bảng tuần/i });

      // Quick horizontal day pills without extra left/right arrow buttons or slider
      const navGroup = within(boardRegion).getByRole('group', { name: /Cuộn ngang bảng tuần/i });
      const jumpThu6 = within(navGroup).getByRole('button', { name: /Cuộn tới T6/i });
      fireEvent.click(jumpThu6);
      expect(scrollToSpy).toHaveBeenCalled();

      expect(
        within(boardRegion).queryByRole('button', { name: /Cuộn bảng tuần sang phải/i })
      ).not.toBeInTheDocument();
      expect(
        within(boardRegion).queryByRole('button', { name: /Cuộn bảng tuần sang trái/i })
      ).not.toBeInTheDocument();
      expect(
        within(boardRegion).queryByRole('slider', { name: /Thanh kéo ngang thời khóa biểu/i })
      ).not.toBeInTheDocument();

      // Touch swipe across card body MUST NOT hijack gesture into task move
      const cardDragArea = within(boardRegion)
        .getByText('Chào hỏi buổi sáng')
        .closest('.roadmap-matrix-card__drag-area') as HTMLElement | null;
      const targetCell = boardRegion.querySelector('td[data-slot="noon"][data-day-index="2"]');
      expect(cardDragArea).not.toBeNull();
      expect(targetCell).not.toBeNull();

      const originalElementsFromPoint = document.elementsFromPoint;
      document.elementsFromPoint = () => [targetCell!];
      try {
        const touchStart = new MouseEvent('pointerdown', {
          bubbles: true,
          clientX: 200,
          clientY: 120,
          button: 0,
        });
        Object.defineProperty(touchStart, 'pointerType', { value: 'touch' });
        fireEvent(cardDragArea!, touchStart);

        const touchMove = new MouseEvent('pointermove', {
          bubbles: true,
          clientX: 40,
          clientY: 120,
        });
        Object.defineProperty(touchMove, 'pointerType', { value: 'touch' });
        fireEvent(window, touchMove);

        const touchEnd = new MouseEvent('pointerup', {
          bubbles: true,
          clientX: 40,
          clientY: 120,
        });
        Object.defineProperty(touchEnd, 'pointerType', { value: 'touch' });
        fireEvent(window, touchEnd);

        expect(onUpdateTask).not.toHaveBeenCalled();

        // Dedicated grip handle allows touch drag-and-drop cleanly
        const gripHandle = within(boardRegion).getByRole('button', {
          name: /Kéo đổi lịch: Chào hỏi buổi sáng/i,
        });
        const gripDown = new MouseEvent('pointerdown', {
          bubbles: true,
          clientX: 10,
          clientY: 10,
          button: 0,
        });
        Object.defineProperty(gripDown, 'pointerType', { value: 'touch' });
        fireEvent(gripHandle, gripDown);

        const gripMove = new MouseEvent('pointermove', {
          bubbles: true,
          clientX: 120,
          clientY: 120,
        });
        Object.defineProperty(gripMove, 'pointerType', { value: 'touch' });
        fireEvent(window, gripMove);

        const gripUp = new MouseEvent('pointerup', {
          bubbles: true,
          clientX: 120,
          clientY: 120,
        });
        Object.defineProperty(gripUp, 'pointerType', { value: 'touch' });
        fireEvent(window, gripUp);

        expect(onUpdateTask).toHaveBeenCalledWith(
          expect.objectContaining({
            id: 'touch-swipe-task',
            dayIndex: 2,
            slot: 'noon',
          })
        );
      } finally {
        document.elementsFromPoint = originalElementsFromPoint;
      }
    } finally {
      HTMLElement.prototype.scrollTo = originalScrollTo;
    }
  });

  it('supports desktop mouse drag-to-pan on empty table cells without rendering a quick-range slider', () => {
    const onUpdateTask = vi.fn();
    const tasks: TimetableTask[] = [
      {
        id: 'pc-pan-task',
        problemId: 'communication',
        materialId: 'sol-comm-1',
        weekNumber: 1,
        dayIndex: 0,
        slot: 'morning',
        timeWindow: { start: '08:00', end: '08:15' },
        timingMode: 'scheduled',
        title: 'Chào hỏi buổi sáng',
        goal: 'Tăng giao tiếp',
        durationMinutes: 10,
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
        onUpdateTask={onUpdateTask}
        onDeleteTask={vi.fn()}
        onBack={vi.fn()}
        onNext={vi.fn()}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: /^Bảng tuần$/i }));
    const boardRegion = screen.getByRole('region', { name: /Thời khóa biểu bảng tuần/i });
    const scroller = boardRegion.querySelector('.roadmap-matrix-scroll') as HTMLDivElement | null;
    expect(scroller).not.toBeNull();

    // Simulate desktop overflow container (e.g. narrow 760px PC window)
    Object.defineProperty(scroller!, 'scrollWidth', { configurable: true, value: 900 });
    Object.defineProperty(scroller!, 'clientWidth', { configurable: true, value: 360 });
    fireEvent(window, new Event('resize'));

    expect(
      within(boardRegion).queryByRole('slider', { name: /Thanh kéo ngang thời khóa biểu/i })
    ).not.toBeInTheDocument();

    // Clicking and dragging horizontally on an empty cell pans the table cleanly
    const emptyCell = boardRegion.querySelector('td[data-slot="noon"][data-day-index="1"]');
    expect(emptyCell).not.toBeNull();
    fireEvent.mouseDown(emptyCell!, { button: 0, clientX: 300, clientY: 200 });
    fireEvent.mouseMove(window, { clientX: 200, clientY: 200 });
    fireEvent.mouseUp(window, { clientX: 200, clientY: 200 });

    expect(scroller!.scrollLeft).toBe(100);
    expect(onUpdateTask).not.toHaveBeenCalled();
  });
});
