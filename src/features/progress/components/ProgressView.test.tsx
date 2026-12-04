import { fireEvent, render, screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import type { ActivitySessionLog } from '@/features/activities';
import { ProgressView } from './ProgressView';

const sampleLogs: ActivitySessionLog[] = [
  {
    id: 'log-feed-1',
    activityId: 'feeding-meal-needs',
    activityTitle: 'Khay 80/20 & Bát không cảm ơn',
    groupId: 'comm-language',
    groupTitle: 'Ăn uống & Tiêu hóa',
    source: 'roadmap',
    taskId: 'task-feed-1',
    completedAt: '2026-12-01T12:00:00.000Z',
    supportLevel: 'independent',
    summaryText: 'Con chủ động tốt: chạm thử súp lơ',
  },
  {
    id: 'log-comm-1',
    activityId: 'comm-what-to-play',
    activityTitle: 'Con muốn chơi gì?',
    groupId: 'comm-language',
    groupTitle: 'Giao tiếp và ngôn ngữ',
    source: 'roadmap',
    taskId: 'task-comm-1',
    completedAt: '2026-12-02T09:00:00.000Z',
    supportLevel: 'prompted',
    summaryText: 'Làm cùng bố mẹ',
  },
];

describe('ProgressView (Symptom-driven + 3 levels)', () => {
  it('displays 3 KPI cards, 3-level breakdown bar, and symptom analysis directly from selected symptoms without complex weekly/goal charts', () => {
    render(
      <ProgressView
        stars={5}
        selectedProblemIds={['feeding-gi', 'communication']}
        observedSymptoms={['Kén ăn theo màu/vị', 'Chậm nói / nhại lời']}
        completedTasksCount={2}
        totalTasksCount={4}
        tasks={[
          {
            id: 'task-feed-1',
            problemId: 'feeding-gi',
            materialId: 'sol-gi-2',
            activityId: 'feeding-meal-needs',
            symptomTags: ['Kén ăn theo màu/vị'],
            timingMode: 'flexible',
            weekNumber: 1,
            dayIndex: 1,
            slot: 'afternoon',
            title: 'Khay 80/20 & Bát không cảm ơn',
            goal: 'Làm quen món mới',
            durationMinutes: 10,
            completed: true,
          },
          {
            id: 'task-comm-1',
            problemId: 'communication',
            materialId: 'sol-comm-2',
            activityId: 'comm-what-to-play',
            symptomTags: ['Chậm nói / nhại lời'],
            timingMode: 'scheduled',
            weekNumber: 1,
            dayIndex: 1,
            slot: 'evening',
            title: 'Con muốn chơi gì?',
            goal: 'Chọn món chơi',
            durationMinutes: 5,
            completed: true,
          },
        ]}
        activityLogs={sampleLogs}
        onBack={vi.fn()}
        onResetDemo={vi.fn()}
      />
    );

    // Complex academic sections and redundant footer buttons are removed
    expect(screen.queryByText(/Xem minh họa 4 tuần/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/Mốc ban đầu tạm thời/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/Kết quả theo mục tiêu kỹ năng/i)).not.toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: /Làm lại Demo từ đầu|Quay lại Lịch/i })
    ).not.toBeInTheDocument();

    // 3 simple overview indicators + 3-level distribution + Week/Month filter
    expect(screen.getByRole('button', { name: /^Theo tuần$/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /^Theo tháng$/i })).toBeInTheDocument();
    expect(screen.getByText(/Buổi đã tập/i)).toBeInTheDocument();
    expect(screen.getAllByText(/Con chủ động tốt/i).length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText(/5 ⭐/)).toBeInTheDocument();
    expect(screen.getByText(/Con chủ động tốt: chạm thử súp lơ/i)).toBeInTheDocument();

    // Concrete progress summary ("Con đã tiến bộ như thế nào")
    const insightBox = screen.getByLabelText(/Tóm tắt con đã tiến bộ như thế nào/i);
    expect(within(insightBox).getByText(/2\/2 buổi/i)).toBeInTheDocument();
    expect(within(insightBox).getByText(/Tự làm được:/i)).toBeInTheDocument();
    expect(within(insightBox).getByText(/Khay 80\/20 & Bát không cảm ơn/i)).toBeInTheDocument();

    // Symptom analysis region breaks down chosen symptoms using the 3 levels
    const symptomRegion = screen.getByRole('region', { name: /Phân tích theo biểu hiện của con/i });
    expect(within(symptomRegion).getByText('Kén ăn theo màu/vị')).toBeInTheDocument();
    expect(within(symptomRegion).getByText('Chậm nói / nhại lời')).toBeInTheDocument();
    expect(within(symptomRegion).getByText(/Chủ động:\s*1/i)).toBeInTheDocument();
    expect(within(symptomRegion).getByText(/Cùng bố mẹ:\s*1/i)).toBeInTheDocument();
  });

  it('filters journal logs and KPIs by Theo tuần and Theo tháng accurately', () => {
    const now = new Date();
    const recentIso = new Date(now.getTime() - 2 * 86_400_000).toISOString();
    const threeWeeksAgoIso = new Date(now.getTime() - 18 * 86_400_000).toISOString();

    const rangedLogs: ActivitySessionLog[] = [
      { ...sampleLogs[0]!, id: 'log-recent', completedAt: recentIso, confirmedAt: recentIso },
      {
        ...sampleLogs[1]!,
        id: 'log-old-month',
        completedAt: threeWeeksAgoIso,
        confirmedAt: threeWeeksAgoIso,
      },
    ];

    render(
      <ProgressView
        stars={2}
        selectedProblemIds={['feeding-gi', 'communication']}
        observedSymptoms={['Kén ăn theo màu/vị', 'Chậm nói / nhại lời']}
        completedTasksCount={2}
        totalTasksCount={4}
        activityLogs={rangedLogs}
        onBack={vi.fn()}
        onResetDemo={vi.fn()}
      />
    );

    expect(screen.getByText(/Nhật ký gần đây \(2 buổi\)/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /^Theo tuần$/i }));
    expect(screen.getByText(/Nhật ký gần đây \(1 buổi\)/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /^Theo tháng$/i }));
    expect(screen.getByText(/Nhật ký gần đây \(2 buổi\)/i)).toBeInTheDocument();
  });

  it('allows quick 3-level editing of a saved activity log without multi-counter form', () => {
    const onUpdateActivityLog = vi.fn();

    render(
      <ProgressView
        stars={1}
        selectedProblemIds={['communication']}
        observedSymptoms={['Chậm nói / nhại lời']}
        completedTasksCount={1}
        totalTasksCount={1}
        activityLogs={[sampleLogs[1]!]}
        onUpdateActivityLog={onUpdateActivityLog}
        onBack={vi.fn()}
        onResetDemo={vi.fn()}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: /Sửa mức đánh giá/i }));
    const dialog = screen.getByRole('dialog');
    fireEvent.click(within(dialog).getByRole('button', { name: /Con chủ động tốt/i }));
    fireEvent.click(within(dialog).getByRole('button', { name: /Lưu thay đổi/i }));

    expect(onUpdateActivityLog).toHaveBeenCalledWith(
      expect.objectContaining({
        id: 'log-comm-1',
        supportLevel: 'independent',
      })
    );
  });

  it('shows 3 most recent logs by default with Xem thêm / Thu gọn toggle and avoids duplicating note inside summaryText', () => {
    const fiveLogs: ActivitySessionLog[] = [1, 2, 3, 4, 5].map((num) => ({
      id: `log-${num}`,
      activityId: `act-${num}`,
      activityTitle: `Hoạt động ${num}`,
      groupId: 'comm-language',
      groupTitle: 'Giao tiếp và ngôn ngữ',
      source: 'roadmap',
      completedAt: `2026-12-0${num}T09:00:00.000Z`,
      supportLevel: 'independent',
      summaryText: num === 5 ? 'Con chủ động tốt: Bé nhìn mắt mẹ' : 'Con chủ động tốt',
      note: num === 5 ? 'Bé nhìn mắt mẹ' : undefined,
    }));

    render(
      <ProgressView
        stars={5}
        selectedProblemIds={['communication']}
        observedSymptoms={['Chậm nói / nhại lời']}
        completedTasksCount={5}
        totalTasksCount={5}
        activityLogs={fiveLogs}
        onBack={vi.fn()}
        onResetDemo={vi.fn()}
      />
    );

    const journalRegion = screen.getByRole('region', { name: /Nhật ký thực hành tại nhà/i });
    expect(within(journalRegion).getByText('Nhật ký gần đây (5 buổi)')).toBeInTheDocument();
    expect(within(journalRegion).getByText('Hoạt động 5')).toBeInTheDocument();
    expect(within(journalRegion).getByText('Hoạt động 3')).toBeInTheDocument();
    expect(within(journalRegion).queryByText('Hoạt động 2')).not.toBeInTheDocument();
    expect(within(journalRegion).getAllByText(/Bé nhìn mắt mẹ/i)).toHaveLength(1);

    const expandBtn = within(journalRegion).getByRole('button', { name: /Xem thêm \(2 buổi\)/i });
    fireEvent.click(expandBtn);

    expect(within(journalRegion).getByText('Hoạt động 2')).toBeInTheDocument();
    expect(within(journalRegion).getByText('Hoạt động 1')).toBeInTheDocument();

    const collapseBtn = within(journalRegion).getByRole('button', { name: /Thu gọn/i });
    fireEvent.click(collapseBtn);
    expect(within(journalRegion).queryByText('Hoạt động 2')).not.toBeInTheDocument();
  });
});
