import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { WeeklyHomeDashboard } from '@/features/home/components/WeeklyHomeDashboard';
import { buildWeeklyParentDashboard } from '@/features/home/services/weeklyDashboard';

describe('WeeklyHomeDashboard', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('renders 4 real quantitative cards, toggles 3 micro-missions, navigates to schedule/progress, and runs 1-minute breather', () => {
    vi.useFakeTimers();
    const now = new Date(2026, 11, 10, 9, 30);
    const dashboard = buildWeeklyParentDashboard({
      childName: 'Bé Bông',
      tasks: [],
      activityLogs: [
        {
          id: 'l-1',
          activityId: 'a-1',
          activityTitle: 'Cất giày',
          groupId: 'self-care',
          groupTitle: 'Tự phục vụ',
          completedAt: now.toISOString(),
          supportLevel: 'independent',
          summaryText: 'Tự làm gọn gàng',
          source: 'roadmap',
        },
      ],
      dailyCheckIns: [
        {
          id: 'ci-1',
          category: 'food',
          observation: 'Sáng · Hết',
          note: '',
          recordedAt: now.toISOString(),
          meal: { mealType: 'breakfast', amount: 'all' },
        },
      ],
      microMissions: {
        dateKey: '2026-12-10',
        completedIds: ['mindful-pause'],
      },
      now,
    });

    const onToggleMission = vi.fn();
    const onOpenSchedule = vi.fn();
    const onOpenProgress = vi.fn();
    const onScrollToCheckIn = vi.fn();

    render(
      <WeeklyHomeDashboard
        childName="Bé Bông"
        dashboard={dashboard}
        onToggleMission={onToggleMission}
        onOpenSchedule={onOpenSchedule}
        onOpenProgress={onOpenProgress}
        onScrollToCheckIn={onScrollToCheckIn}
      />
    );

    const region = within(screen.getByRole('region', { name: 'Tuần này của nhà mình' }));
    expect(region.getByText('1 buổi')).toBeInTheDocument();
    expect(region.getByText('1/7 ngày')).toBeInTheDocument();
    expect(region.getByText('100%')).toBeInTheDocument();
    expect(region.getByText('3/3')).toBeInTheDocument();
    expect(region.getByText(/Bố mẹ đã đồng hành thật dịu dàng hôm nay/i)).toBeInTheDocument();

    // Navigation shortcuts
    fireEvent.click(region.getByRole('button', { name: /Chơi & tập cùng con/i }));
    expect(onOpenSchedule).toHaveBeenCalledOnce();
    fireEvent.click(region.getByRole('button', { name: /Mức tự lập/i }));
    expect(onOpenProgress).toHaveBeenCalledOnce();
    fireEvent.click(region.getByRole('button', { name: /Nhịp ghi nhanh/i }));
    expect(onScrollToCheckIn).toHaveBeenCalledOnce();

    // Toggle a mission
    const pauseBtn = region.getByRole('button', { name: /Đợi 5 giây cho con tự mở lời/i });
    expect(pauseBtn).toHaveAttribute('aria-pressed', 'true');
    fireEvent.click(pauseBtn);
    expect(onToggleMission).toHaveBeenCalledWith('mindful-pause', true, false);

    // 1-minute breathing drawer
    const breatheBtn = region.getByRole('button', { name: /Nghỉ thở 1 phút/i });
    fireEvent.click(breatheBtn);
    const breather = within(region.getByRole('region', { name: 'Góc nghỉ thở 1 phút' }));
    expect(breather.getByText(/Hít vào êm 4 giây/i)).toBeInTheDocument();
    expect(breather.getByText(/Bé Bông/i)).toBeInTheDocument();
    expect(breather.getByText('60s')).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(4000);
    });
    expect(breather.getByText(/Giữ nhẹ 4 giây/i)).toBeInTheDocument();
    expect(breather.getByText('56s')).toBeInTheDocument();

    fireEvent.click(breather.getByRole('button', { name: /Mình thấy dịu hơn rồi/i }));
    expect(screen.queryByRole('region', { name: 'Góc nghỉ thở 1 phút' })).not.toBeInTheDocument();
  });
});
