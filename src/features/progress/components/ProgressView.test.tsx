import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import type { ActivitySessionLog } from '@/features/activities';
import { ActivityJournalView } from './ActivityJournalView';
import { ProgressView } from './ProgressView';

describe('ProgressView', () => {
  it('starts from real baseline (0%) when no tasks, logs, or child games are recorded yet', () => {
    render(
      <ProgressView
        selectedProblemIds={['communication', 'repetitive']}
        stars={0}
        completedTasksCount={0}
        totalTasksCount={6}
        activityLogs={[]}
        starTransactions={[]}
        onBack={vi.fn()}
        onResetDemo={vi.fn()}
      />
    );

    expect(screen.getByAltText(/Chúc mừng tiến bộ/i)).toBeInTheDocument();
    expect(screen.getByText('0%')).toBeInTheDocument();
    expect(screen.getByText('+0%')).toBeInTheDocument();
    expect(screen.getByText('-0%')).toBeInTheDocument();
    expect(screen.getByText(/0 phiên tập/i)).toBeInTheDocument();
    expect(screen.getAllByText(/Chưa có nhật ký/i).length).toBeGreaterThanOrEqual(1);
  });

  it('dynamically computes KPIs, trend series, and Before-vs-After domain scores from roadmap tasks, parent feedback logs, and child star games', () => {
    const todayIso = new Date().toISOString();
    render(
      <ProgressView
        selectedProblemIds={['communication', 'repetitive']}
        stars={6}
        completedTasksCount={4}
        totalTasksCount={8}
        activityLogs={[
          {
            id: 'sess-1',
            activityId: 'comm-what-to-play',
            activityTitle: 'Con muốn chơi gì?',
            groupId: 'comm-language',
            groupTitle: 'Giao tiếp và ngôn ngữ',
            source: 'skills',
            completedAt: todayIso,
            supportLevel: 'independent',
            summaryText: 'Con tự chạm thẻ Bóng',
            note: 'Con nhìn mắt mẹ và chỉ dứt khoát',
          },
          {
            id: 'sess-2',
            activityId: 'cog-match-socks',
            activityTitle: 'Tìm chiếc tất giống nhau',
            groupId: 'cognition',
            groupTitle: 'Nhận thức',
            source: 'roadmap',
            completedAt: todayIso,
            supportLevel: 'prompted',
            summaryText: 'Con ghép đúng đôi tất sọc xanh (có gợi ý)',
          },
        ]}
        starTransactions={[
          {
            id: 'tx-kidgame-kid-word-match-wm-1-1',
            kind: 'activity',
            delta: 1,
            label: 'Đúng 1 lượt (Ghép chữ theo hình)',
            createdAt: todayIso,
          },
          {
            id: 'tx-kidgame-kid-word-match-wm-2-2',
            kind: 'activity',
            delta: 1,
            label: 'Đúng 1 lượt (Ghép chữ theo hình)',
            createdAt: todayIso,
          },
        ]}
        onBack={vi.fn()}
        onResetDemo={vi.fn()}
      />
    );

    expect(screen.getByLabelText(/Biểu đồ xu hướng tiến bộ/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Biểu đồ so sánh Trước và Sau lộ trình/i)).toBeInTheDocument();
    expect(screen.getAllByText(/Theo dữ liệu thực tế/i).length).toBeGreaterThanOrEqual(1);

    // KPI values must NOT be frozen static 72% / +22% / -18%
    expect(screen.queryByText('72%')).not.toBeInTheDocument();
    expect(screen.queryByText('+22%')).not.toBeInTheDocument();

    // Parent feedback note appears in the domain highlight
    expect(
      screen.getByText(
        /Ghi nhận gần nhất \(Con muốn chơi gì\?\):.*Con nhìn mắt mẹ và chỉ dứt khoát/i
      )
    ).toBeInTheDocument();
    // Child star game rounds count appears clearly
    expect(screen.getAllByText(/2 lượt trò chơi đúng/i).length).toBeGreaterThanOrEqual(1);

    fireEvent.click(screen.getByRole('button', { name: 'Theo Năm' }));
    expect(screen.getByText('Q1')).toBeInTheDocument();
  });

  it('renders saved home practice logs with timestamp, activity title, and support level', () => {
    render(
      <ProgressView
        selectedProblemIds={['communication']}
        stars={2}
        completedTasksCount={1}
        totalTasksCount={3}
        activityLogs={[
          {
            id: 'sess-a',
            activityId: 'comm-what-to-play',
            activityTitle: 'Con muốn chơi gì?',
            groupId: 'comm-language',
            groupTitle: 'Giao tiếp và ngôn ngữ',
            source: 'solutions',
            completedAt: '2026-11-27T13:30:00.000Z',
            supportLevel: 'independent',
            summaryText: 'Con tự chỉ quả bóng',
          },
          {
            id: 'sess-b',
            activityId: 'comm-what-to-play',
            activityTitle: 'Con muốn chơi gì?',
            groupId: 'comm-language',
            groupTitle: 'Giao tiếp và ngôn ngữ',
            source: 'roadmap',
            completedAt: '2026-11-27T14:00:00.000Z',
            supportLevel: 'prompted',
            summaryText: 'Con chạm thẻ Ô tô (có gợi ý)',
          },
        ]}
        onBack={vi.fn()}
        onResetDemo={vi.fn()}
      />
    );

    expect(screen.getByText('Con tự chỉ quả bóng')).toBeInTheDocument();
    expect(screen.getByText('Con chạm thẻ Ô tô (có gợi ý)')).toBeInTheDocument();
    expect(screen.getAllByText('Con muốn chơi gì?')).toHaveLength(2);
    expect(screen.getAllByText('Con tự làm').length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText('Có gợi ý').length).toBeGreaterThanOrEqual(1);
  });

  it('caps compact preview to 3 recent logs, supports filtering by Chưa thực hiện, and opens full ActivityJournalView page', () => {
    const sampleLogs: ActivitySessionLog[] = [
      {
        id: 'log-1',
        activityId: 'comm-what-to-play',
        activityTitle: 'Con muốn chơi gì?',
        groupId: 'comm-language',
        groupTitle: 'Giao tiếp và ngôn ngữ',
        source: 'skills',
        completedAt: '2026-11-27T10:00:00.000Z',
        supportLevel: 'not-done',
        summaryText: 'Chưa thực hiện (gợi ý ô tô)',
      },
      {
        id: 'log-2',
        activityId: 'cog-match-socks',
        activityTitle: 'Tìm chiếc tất giống nhau',
        groupId: 'cognition',
        groupTitle: 'Nhận thức',
        source: 'skills',
        completedAt: '2026-11-27T11:00:00.000Z',
        supportLevel: 'independent',
        summaryText: 'Con tự ghép đôi tất sọc xanh',
      },
      {
        id: 'log-3',
        activityId: 'cog-match-socks',
        activityTitle: 'Tìm chiếc tất giống nhau',
        groupId: 'cognition',
        groupTitle: 'Nhận thức',
        source: 'skills',
        completedAt: '2026-11-27T12:00:00.000Z',
        supportLevel: 'independent',
        summaryText: 'Con tự ghép đôi tất chấm vàng',
      },
      {
        id: 'log-4',
        activityId: 'motor-gross-roll-ball',
        activityTitle: 'Lăn bóng tới rổ',
        groupId: 'motor',
        groupTitle: 'Vận động tinh và thô',
        source: 'skills',
        completedAt: '2026-11-27T13:00:00.000Z',
        supportLevel: 'prompted',
        summaryText: 'Con lăn bóng tới rổ có gợi ý',
      },
    ];

    const onOpenJournal = vi.fn();
    const { unmount } = render(
      <ProgressView
        selectedProblemIds={['communication']}
        stars={3}
        completedTasksCount={1}
        totalTasksCount={3}
        activityLogs={sampleLogs}
        onBack={vi.fn()}
        onResetDemo={vi.fn()}
        onOpenJournal={onOpenJournal}
      />
    );

    // Compact view hides the 4th oldest item by default (only shows 3 most recent)
    expect(screen.getByText('Con lăn bóng tới rổ có gợi ý')).toBeInTheDocument();
    expect(screen.queryByText('Chưa thực hiện (gợi ý ô tô)')).not.toBeInTheDocument();

    // Clicking Chưa thực hiện filter reveals the not-done log clearly
    fireEvent.click(screen.getByRole('button', { name: /Chưa thực hiện: 1/i }));
    expect(screen.getByText('Chưa thực hiện (gợi ý ô tô)')).toBeInTheDocument();
    expect(screen.queryByText('Con lăn bóng tới rổ có gợi ý')).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Xem trang Nhật ký \(4 buổi\)/i }));
    expect(onOpenJournal).toHaveBeenCalledTimes(1);
    unmount();

    const onBackToProgress = vi.fn();
    render(<ActivityJournalView activityLogs={sampleLogs} onBackToProgress={onBackToProgress} />);
    expect(
      screen.getByRole('heading', { name: /Nhật ký thực hành tại nhà \(4 buổi\)/i })
    ).toBeInTheDocument();
    expect(screen.getAllByText('Chưa thực hiện (gợi ý ô tô)').length).toBeGreaterThanOrEqual(1);
    fireEvent.click(screen.getByRole('button', { name: /Quay lại Tiến bộ/i }));
    expect(onBackToProgress).toHaveBeenCalledTimes(1);
  });

  it('shows interactive data tooltips when hovering trend points and before-vs-after domain bars', () => {
    const todayIso = new Date().toISOString();
    render(
      <ProgressView
        selectedProblemIds={['communication', 'repetitive']}
        stars={4}
        completedTasksCount={2}
        totalTasksCount={6}
        activityLogs={[
          {
            id: 'sess-hover-1',
            activityId: 'comm-what-to-play',
            activityTitle: 'Con muốn chơi gì?',
            groupId: 'comm-language',
            groupTitle: 'Giao tiếp và ngôn ngữ',
            source: 'skills',
            completedAt: todayIso,
            supportLevel: 'independent',
            summaryText: 'Con tự chạm thẻ Bóng',
            note: 'Con chủ động chỉ tay rất rõ',
          },
        ]}
        starTransactions={[
          {
            id: 'tx-kidgame-kid-word-match-wm-1-1',
            kind: 'activity',
            delta: 1,
            label: 'Đúng 1 lượt (Ghép chữ theo hình)',
            createdAt: todayIso,
          },
        ]}
        onBack={vi.fn()}
        onResetDemo={vi.fn()}
      />
    );

    // 1. Hover over the today weekday point in ProgressTrendChart
    const trendChart = screen.getByRole('img', { name: /Biểu đồ xu hướng tiến bộ/i });
    const dayIdx = new Date().getDay();
    const mappedIdx = dayIdx === 0 ? 6 : dayIdx - 1;
    const todayPointTarget = trendChart.querySelector(
      `[data-trend-index="${mappedIdx}"]`
    ) as SVGElement;
    expect(todayPointTarget).toBeTruthy();

    fireEvent.mouseEnter(todayPointTarget);
    const trendTooltip = screen.getByRole('tooltip', { name: /Chi tiết xu hướng/i });
    expect(trendTooltip).toHaveTextContent(/Tương tác & Tự chủ:/i);
    expect(trendTooltip).toHaveTextContent(/Căng thẳng \/ Meltdown:/i);
    expect(trendTooltip).toHaveTextContent(/1 nhật ký/i);
    expect(trendTooltip).toHaveTextContent(/1 lượt trò chơi/i);

    fireEvent.mouseLeave(trendChart.closest('.chart-interactive-wrap')!);
    expect(screen.queryByRole('tooltip', { name: /Chi tiết xu hướng/i })).not.toBeInTheDocument();

    // 2. Hover over communication row in BeforeAfterChart
    const baChart = screen.getByRole('img', {
      name: /Biểu đồ so sánh Trước và Sau lộ trình/i,
    });
    const commRowTarget = baChart.querySelector('[data-domain-row="communication"]') as SVGElement;
    expect(commRowTarget).toBeTruthy();

    fireEvent.mouseEnter(commRowTarget);
    const baTooltip = screen.getByRole('tooltip', { name: /Chi tiết so sánh nhóm/i });
    expect(baTooltip).toHaveTextContent(/Giao tiếp & Xã hội/i);
    expect(baTooltip).toHaveTextContent(/Trước lộ trình:\s*32/i);
    expect(baTooltip).toHaveTextContent(/Sau lộ trình:\s*40/i);
    expect(baTooltip).toHaveTextContent(/Con chủ động chỉ tay rất rõ/i);

    fireEvent.mouseLeave(baChart.closest('.chart-interactive-wrap')!);
    expect(
      screen.queryByRole('tooltip', { name: /Chi tiết so sánh nhóm/i })
    ).not.toBeInTheDocument();
  });

  it('recalculates KPIs and completion target distinctly when switching between Theo Tuần, Theo Tháng, and Theo Năm', () => {
    const todayIso = new Date().toISOString();
    const tasks = Array.from({ length: 16 }, (_, idx) => ({
      id: `task-w-${Math.floor(idx / 4) + 1}-${idx % 4}`,
      problemId: 'communication' as const,
      weekNumber: Math.floor(idx / 4) + 1,
      dayIndex: idx % 7,
      slot: 'morning' as const,
      title: `Bài ${idx + 1}`,
      goal: 'Mục tiêu mẫu',
      materialId: 'sol-comm-1',
      durationMinutes: 10,
      completed: idx < 4,
    }));

    render(
      <ProgressView
        selectedProblemIds={['communication']}
        stars={5}
        completedTasksCount={4}
        totalTasksCount={16}
        tasks={tasks}
        activityLogs={[
          {
            id: 'sess-tf-1',
            activityId: 'comm-what-to-play',
            activityTitle: 'Con muốn chơi gì?',
            groupId: 'comm-language',
            groupTitle: 'Giao tiếp và ngôn ngữ',
            source: 'skills',
            completedAt: todayIso,
            supportLevel: 'independent',
            summaryText: 'Con tự chạm thẻ Bóng',
          },
        ]}
        onBack={vi.fn()}
        onResetDemo={vi.fn()}
      />
    );

    // Theo Tuần: 4/4 buổi tuần 1 = 100%, +13% tương tác, domain boost +6 điểm
    expect(screen.getByText('100%')).toBeInTheDocument();
    expect(screen.getByText('+13%')).toBeInTheDocument();
    expect(screen.getByText(/So sánh Trước vs\. Sau lộ trình \(Theo Tuần\)/i)).toBeInTheDocument();
    expect(screen.getByText(/Nhận xét theo từng nhóm vấn đề \(Theo Tuần\)/i)).toBeInTheDocument();
    expect(screen.getByText(/Giao tiếp & Xã hội • \+6 điểm/i)).toBeInTheDocument();

    // Switch to Theo Tháng: 4/16 buổi tháng = 25%, scaled interaction & domain score update together
    fireEvent.click(screen.getByRole('button', { name: 'Theo Tháng' }));
    expect(screen.getByText('25%')).toBeInTheDocument();
    expect(screen.queryByText('100%')).not.toBeInTheDocument();
    expect(screen.queryByText('+13%')).not.toBeInTheDocument();
    expect(screen.getByText(/So sánh Trước vs\. Sau lộ trình \(Theo Tháng\)/i)).toBeInTheDocument();
    expect(screen.getByText(/Nhận xét theo từng nhóm vấn đề \(Theo Tháng\)/i)).toBeInTheDocument();
    expect(screen.getByText(/Giao tiếp & Xã hội • \+4 điểm/i)).toBeInTheDocument();

    // Switch to Theo Năm: 4/48 buổi năm = 8%, domain boost scales to +2 điểm
    fireEvent.click(screen.getByRole('button', { name: 'Theo Năm' }));
    expect(screen.getByText('8%')).toBeInTheDocument();
    expect(screen.queryByText('25%')).not.toBeInTheDocument();
    expect(screen.getByText(/So sánh Trước vs\. Sau lộ trình \(Theo Năm\)/i)).toBeInTheDocument();
    expect(screen.getByText(/Nhận xét theo từng nhóm vấn đề \(Theo Năm\)/i)).toBeInTheDocument();
    expect(screen.getByText(/Giao tiếp & Xã hội • \+2 điểm/i)).toBeInTheDocument();
  });
});
