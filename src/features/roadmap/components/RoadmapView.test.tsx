import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { generateTimetable } from '../data/roadmaps.data';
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

  it('triggers onToggleTask directly and opens Meltdown SOS 4-step modal', () => {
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

    fireEvent.click(screen.getByRole('button', { name: /SOS Meltdown/i }));
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.getByText(/Bước 1/i)).toBeInTheDocument();
  });
});
