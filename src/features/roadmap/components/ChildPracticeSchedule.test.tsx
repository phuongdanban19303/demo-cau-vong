import { fireEvent, render, screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import type { TimetableTask } from '../types/roadmap.types';
import { ChildPracticeSchedule } from './ChildPracticeSchedule';

describe('ChildPracticeSchedule (Góc của con — Lịch tập của con)', () => {
  const sampleTasks: TimetableTask[] = [
    {
      id: 'child-w1-mon',
      problemId: 'communication',
      materialId: 'sol-comm-2',
      activityId: 'comm-what-to-play',
      timingMode: 'scheduled',
      weekNumber: 1,
      dayIndex: 0,
      slot: 'morning',
      timeWindow: { start: '08:00', end: '08:15' },
      title: 'Con muốn chơi gì? (Chỉ tay đổi thẻ)',
      goal: 'Trẻ chọn đồ chơi yêu thích',
      durationMinutes: 8,
      completed: false,
    },
    {
      id: 'child-w2-wed',
      problemId: 'repetitive',
      materialId: 'sol-cog-socks',
      activityId: 'cog-match-socks',
      timingMode: 'scheduled',
      weekNumber: 2,
      dayIndex: 2,
      slot: 'afternoon',
      timeWindow: { start: '16:30', end: '16:45' },
      title: 'Tìm chiếc tất giống nhau',
      goal: 'Ghép đôi tất theo màu',
      durationMinutes: 6,
      completed: true,
    },
  ];

  it('renders Lịch tập của con with Tuần filter, T2..CN strip, Sáng→Tối slots, and Bảng tuần matrix without parent admin controls', () => {
    const onStartActivity = vi.fn();

    render(
      <ChildPracticeSchedule
        childName="Bé Bông"
        currentWeek={1}
        tasks={sampleTasks}
        todaySlotSchedule={[
          {
            slot: 'morning',
            label: 'Buổi Sáng',
            title: 'Chọn đồ chơi',
            completed: false,
            activityId: 'comm-what-to-play',
            taskId: 'child-w1-mon',
          },
          {
            slot: 'noon',
            label: 'Buổi Trưa',
            title: 'Thư giãn cùng bố mẹ',
            completed: false,
          },
          {
            slot: 'afternoon',
            label: 'Buổi Chiều',
            title: 'Rửa tay sạch',
            completed: false,
            activityId: 'self-care-wash-hands',
          },
          {
            slot: 'evening',
            label: 'Buổi Tối',
            title: 'Tắt màn hình 45p trước ngủ',
            completed: false,
          },
        ]}
        onStartActivity={onStartActivity}
      />
    );

    expect(screen.getByRole('heading', { name: /Lịch tập của con/i })).toBeInTheDocument();
    expect(screen.getByLabelText(/Chọn tuần tập của con/i)).toBeInTheDocument();
    const dayStrip = screen.getByRole('group', { name: /Chọn ngày tập của con/i });
    expect(within(dayStrip).getAllByRole('button')).toHaveLength(7);

    // No parent management terms or buttons
    expect(screen.queryByText(/Thời khóa biểu|Nhật ký|Đánh giá lại/i)).not.toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: /Đổi lộ trình|Tùy chọn:/i })
    ).not.toBeInTheDocument();
    expect(screen.queryByText(/Xem & đánh giá/i)).not.toBeInTheDocument();

    // Switch to T2 (dayIndex 0) in day view -> shows child title & plays on tap
    fireEvent.click(within(dayStrip).getByRole('button', { name: /^T2/i }));
    const daySlots = screen.getByRole('region', { name: /Lịch trình hôm nay của con/i });
    expect(within(daySlots).getByText(/Buổi Sáng/i)).toBeInTheDocument();
    expect(within(daySlots).getByText(/Chọn đồ chơi/i)).toBeInTheDocument();

    // Toggle Bảng tuần -> shows Buổi × T2..CN matrix with Chơi ngay
    fireEvent.click(screen.getByRole('button', { name: /^Bảng tuần$/i }));
    const board = screen.getByRole('region', { name: /Bảng tuần lịch tập của con/i });
    expect(within(board).getByText(/Lịch tập Tuần 1/i)).toBeInTheDocument();
    expect(within(board).getByRole('columnheader', { name: /^Buổi$/i })).toBeInTheDocument();

    fireEvent.click(within(board).getByRole('button', { name: /Chơi ngay/i }));
    expect(onStartActivity).toHaveBeenCalledWith('comm-what-to-play', 'child-w1-mon');

    // Switch to Tuần 2 inside Bảng tuần -> shows completed task with Đã xong badge
    fireEvent.change(screen.getByLabelText(/Chọn tuần tập của con/i), { target: { value: '2' } });
    expect(within(board).getByText(/Lịch tập Tuần 2/i)).toBeInTheDocument();
    expect(within(board).getByText(/Ghép tất/i)).toBeInTheDocument();
    expect(within(board).getByText(/Đã xong/i)).toBeInTheDocument();

    // Clicking a day column header in Bảng tuần jumps back to day detail
    fireEvent.click(within(board).getByRole('button', { name: /Xem ngày Thứ 4/i }));
    expect(
      screen.queryByRole('region', { name: /Bảng tuần lịch tập của con/i })
    ).not.toBeInTheDocument();
  });
});
