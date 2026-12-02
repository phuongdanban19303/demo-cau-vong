import { fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { ActivitySessionLog } from '@/features/activities';
import type { TimetableTask } from '@/features/roadmap';
import { ActivityJournalView } from './ActivityJournalView';
import { ProgressView } from './ProgressView';

const pendingLog: ActivitySessionLog = {
  id: 'skipped',
  activityId: 'comm-what-to-play',
  activityTitle: 'Con muốn chơi gì?',
  groupId: 'comm-language',
  groupTitle: 'Giao tiếp và ngôn ngữ',
  source: 'roadmap',
  completedAt: new Date(2026, 10, 27, 12).toISOString(),
  supportLevel: 'not-done',
  summaryText: 'Chưa thực hiện bài trong lịch',
};

const task: TimetableTask = {
  id: 'week-2',
  problemId: 'communication',
  materialId: 'sol-comm-1',
  weekNumber: 2,
  dayIndex: 4,
  slot: 'morning',
  title: 'Con muốn chơi gì?',
  goal: 'Chọn một món',
  durationMinutes: 5,
  completed: false,
};

describe('ProgressView', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date(2026, 10, 27, 23, 59));
  });
  afterEach(() => vi.useRealTimers());

  it('keeps one unfinished task at 0% even after a skipped log and a game win', () => {
    render(
      <ProgressView
        stars={1}
        selectedProblemIds={['communication']}
        completedTasksCount={0}
        totalTasksCount={1}
        roadmapStartDate="2026-11-16"
        tasks={[task]}
        activityLogs={[pendingLog]}
        starTransactions={[
          {
            id: 'tx-kidgame-demo',
            kind: 'activity',
            delta: 1,
            label: 'Đáp án đúng',
            createdAt: pendingLog.completedAt,
          },
        ]}
        onBack={vi.fn()}
        onResetDemo={vi.fn()}
      />
    );
    expect(screen.getByText('0%')).toBeInTheDocument();
    expect(screen.getByText('0/1 bài trong lịch')).toBeInTheDocument();
    expect(screen.queryByText(/meltdown|tăng tương tác|trước vs. sau/i)).not.toBeInTheDocument();
    const series = screen.getByRole('group', { name: 'Biểu đồ số buổi và lượt chơi' });
    const fri = within(series).getByRole('button', {
      name: /T6.*1 buổi ghi nhận.*1 lượt chơi đúng/i,
    });
    fireEvent.focus(fri);
    expect(screen.getByRole('tooltip')).toHaveTextContent(/1 buổi ghi nhận/);
    const group = screen.getByRole('button', { name: /Giao tiếp và ngôn ngữ.*1 buổi/ });
    fireEvent.click(group);
    expect(screen.getByRole('region', { name: 'Chi tiết nhóm kỹ năng' })).toHaveTextContent(
      'Chưa thực hiện: 1'
    );
  });

  it('counts only tasks on real dates inside each calendar period and ignores future or invalid log timestamps', () => {
    const tasks = [
      task,
      { ...task, id: 'same-week', completed: true },
      { ...task, id: 'previous-week', weekNumber: 1, completed: true },
      { ...task, id: 'next-month', weekNumber: 4 },
    ];
    const logs = [
      pendingLog,
      { ...pendingLog, id: 'older', completedAt: new Date(2026, 10, 18, 10).toISOString() },
      { ...pendingLog, id: 'future', completedAt: new Date(2026, 11, 4, 12).toISOString() },
      { ...pendingLog, id: 'invalid', completedAt: 'invalid' },
    ];
    render(
      <ProgressView
        stars={0}
        selectedProblemIds={[]}
        completedTasksCount={2}
        totalTasksCount={4}
        tasks={tasks}
        roadmapStartDate="2026-11-16"
        activityLogs={logs}
        onBack={vi.fn()}
        onResetDemo={vi.fn()}
      />
    );
    expect(screen.getByText('1/2 bài trong lịch')).toBeInTheDocument();
    expect(screen.getByText('50%')).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: 'Nhật ký thực hành tại nhà (1 buổi)' })
    ).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Theo Tháng' }));
    expect(screen.getByText('2/3 bài trong lịch')).toBeInTheDocument();
    expect(screen.getByText('67%')).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: 'Nhật ký thực hành tại nhà (2 buổi)' })
    ).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Theo Năm' }));
    expect(screen.getByText('2/4 bài trong lịch')).toBeInTheDocument();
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

  it('retains the practice date and shows the later confirmation date in the full journal', () => {
    const log = { ...pendingLog, confirmedAt: new Date(2026, 10, 28, 8).toISOString() };
    render(<ActivityJournalView activityLogs={[log]} onBackToProgress={vi.fn()} />);
    expect(screen.getByText(/Thực hành.*27.11.2026/)).toBeInTheDocument();
    expect(screen.getByText(/Xác nhận.*28.11.2026/)).toBeInTheDocument();
  });

  it('summarises recorded steps independently from overall session support or demo top-ups', () => {
    render(
      <ProgressView
        stars={9}
        completedTasksCount={0}
        totalTasksCount={0}
        tasks={[]}
        activityLogs={[
          {
            ...pendingLog,
            supportLevel: 'prompted',
            stepSummaries: [
              { id: 'one', label: 'Bước một', supportLevel: 'independent' },
              { id: 'two', label: 'Bước hai', supportLevel: 'prompted' },
              { id: 'three', label: 'Bước ba', supportLevel: 'not-done' },
            ],
          },
        ]}
        starTransactions={[
          {
            id: 'top-up',
            kind: 'demo',
            label: 'Sao demo',
            delta: 5,
            createdAt: pendingLog.completedAt,
          },
        ]}
        onBack={vi.fn()}
        onResetDemo={vi.fn()}
      />
    );
    expect(screen.getByText('Chưa có bài trong lịch')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Giao tiếp và ngôn ngữ.*1 buổi/ }));
    const group = screen.getByRole('region', { name: 'Chi tiết nhóm kỹ năng' });
    expect(group).toHaveTextContent('Có gợi ý: 1 buổi');
    expect(group).toHaveTextContent('Con tự làm 1/3 bước đã ghi nhận');
    expect(
      screen.getByRole('button', { name: /T6.*1 buổi ghi nhận.*0 lượt chơi đúng/ })
    ).toBeInTheDocument();
  });

  it('renders goal outcome summaries with temporary baseline, session detail inspection, separate behavior observations, and log editing', () => {
    const onAddBehaviorObservation = vi.fn();
    const onUpdateActivityLog = vi.fn();
    const measuredLog: ActivitySessionLog = {
      id: 'log-measured-1',
      activityId: 'comm-need-choice',
      activityTitle: 'Nói hoặc chạm thẻ khi muốn chọn',
      groupId: 'comm-language',
      groupTitle: 'Giao tiếp và ngôn ngữ',
      source: 'roadmap',
      goalId: 'goal-comm-request',
      goalVersion: 1,
      completedAt: new Date(2026, 10, 27, 9, 30).toISOString(),
      confirmedAt: new Date(2026, 10, 27, 10, 0).toISOString(),
      supportLevel: 'independent',
      summaryText: 'Chọn nhu cầu nước uống — Tự làm',
      measurement: {
        mode: 'counts',
        unitLabel: 'lượt',
        independent: 2,
        supported: 1,
        notYet: 1,
        unobservedCount: 1,
        source: 'parent-confirmed',
      },
    };

    render(
      <ProgressView
        stars={3}
        completedTasksCount={1}
        totalTasksCount={2}
        tasks={[{ ...task, completed: true }]}
        activityLogs={[measuredLog]}
        behaviorObservations={[
          {
            id: 'obs-1',
            problemId: 'sensory',
            status: 'observed-absent',
            observedAt: new Date(2026, 10, 27, 14).toISOString(),
            dateKey: '2026-11-27',
            observationScope: 'Trong giờ ăn trưa',
            contextNote: 'Không bịt tai khi nghe tiếng bát đĩa',
          },
        ]}
        onAddBehaviorObservation={onAddBehaviorObservation}
        onUpdateActivityLog={onUpdateActivityLog}
        onBack={vi.fn()}
        onResetDemo={vi.fn()}
      />
    );

    const goalRegion = screen.getByRole('region', { name: 'Kết quả theo mục tiêu kỹ năng' });
    expect(goalRegion).toHaveTextContent('Mốc ban đầu tạm thời (buổi 1: 50%)');
    expect(goalRegion).toHaveTextContent('Tự làm gộp: 50% (2/4 lượt)');
    expect(goalRegion).toHaveTextContent('Chưa quan sát: 1 lượt (không đưa vào mẫu số)');

    fireEvent.click(within(goalRegion).getByRole('button', { name: /Buổi 1: 50% \(2\/4\)/i }));
    expect(goalRegion).toHaveTextContent('Nguồn ghi nhận: Phụ huynh xác nhận');
    expect(goalRegion).toHaveTextContent('Ngày thực hành:');
    expect(goalRegion).toHaveTextContent('Ngày xác nhận:');

    const obsRegion = screen.getByRole('region', { name: 'Quan sát hành vi và sinh hoạt' });
    expect(obsRegion).toHaveTextContent('Đã ghi 1 ngày');
    expect(obsRegion).toHaveTextContent('Quan sát không xuất hiện: 1 ngày');

    fireEvent.click(within(obsRegion).getByRole('button', { name: /Ghi nhận quan sát mới/i }));
    expect(within(obsRegion).getByRole('dialog', { name: /Ghi nhận quan sát/i })).toHaveClass(
      'ui-modal-backdrop--sheet'
    );
    fireEvent.change(screen.getByLabelText(/Thời điểm & phạm vi quan sát/i), {
      target: { value: 'Buổi chiều ở nhà' },
    });
    fireEvent.change(screen.getByLabelText(/Điều quan sát được/i), {
      target: { value: 'Con kéo tay mẹ ra cửa' },
    });
    fireEvent.click(within(obsRegion).getByRole('button', { name: /Lưu quan sát/i }));
    expect(onAddBehaviorObservation).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole('button', { name: /Sửa ghi nhận/i }));
    fireEvent.change(screen.getByLabelText('Con tự làm'), { target: { value: '3' } });
    fireEvent.click(screen.getByRole('button', { name: /Lưu kết quả đo/i }));
    expect(onUpdateActivityLog).toHaveBeenCalledWith(
      expect.objectContaining({
        id: 'log-measured-1',
        measurement: expect.objectContaining({ independent: 3, supported: 1, notYet: 1 }),
      })
    );
  });

  it('tracks multi-week and stage progression with delta compared to Week 1', () => {
    const week1Log: ActivitySessionLog = {
      id: 'log-w1',
      activityId: 'feeding-meal-needs',
      activityTitle: 'Bày tỏ nhu cầu bữa ăn',
      groupId: 'self-care',
      groupTitle: 'Ăn uống & sinh hoạt',
      source: 'roadmap',
      completedAt: new Date(2026, 10, 17, 12, 0).toISOString(), // Week 1 from 2026-11-16
      supportLevel: 'prompted',
      summaryText: 'Tuần 1 chạm thử khay 80/20',
      measurement: {
        mode: 'counts',
        unitLabel: 'cơ hội',
        independent: 1,
        supported: 2,
        notYet: 1,
        source: 'parent-confirmed',
      },
    };
    const week2Log: ActivitySessionLog = {
      id: 'log-w2',
      activityId: 'feeding-meal-needs',
      activityTitle: 'Nối chuỗi Food Chaining',
      groupId: 'self-care',
      groupTitle: 'Ăn uống & sinh hoạt',
      source: 'roadmap',
      completedAt: new Date(2026, 10, 24, 12, 0).toISOString(), // Week 2 from 2026-11-16
      supportLevel: 'independent',
      summaryText: 'Tuần 2 tự nếm món mới',
      measurement: {
        mode: 'counts',
        unitLabel: 'cơ hội',
        independent: 3,
        supported: 1,
        notYet: 0,
        source: 'parent-confirmed',
      },
    };

    render(
      <ProgressView
        stars={2}
        selectedProblemIds={['feeding-gi']}
        completedTasksCount={2}
        totalTasksCount={4}
        roadmapStartDate="2026-11-16"
        tasks={[
          { ...task, id: 't-w1', weekNumber: 1, completed: true },
          { ...task, id: 't-w2', weekNumber: 2, completed: true },
        ]}
        activityLogs={[week1Log, week2Log]}
        onBack={vi.fn()}
        onResetDemo={vi.fn()}
      />
    );

    const stageRegion = screen.getByRole('region', {
      name: /Thay đổi qua các tuần và giai đoạn/i,
    });
    expect(stageRegion).toHaveTextContent(/Tuần 1/i);
    expect(stageRegion).toHaveTextContent(/Giai đoạn 1/i);
    expect(stageRegion).toHaveTextContent(/Tuần 2/i);
    expect(stageRegion).toHaveTextContent(/Giai đoạn 2/i);
    expect(stageRegion).toHaveTextContent(/\+50% so với Tuần 1/i);
  });

  it('toggles 4-week sample preview cleanly with Quay lại tiến độ thật without altering real journal data', () => {
    render(
      <ProgressView
        stars={0}
        selectedProblemIds={['feeding-gi']}
        completedTasksCount={0}
        totalTasksCount={0}
        roadmapStartDate="2026-11-16"
        tasks={[]}
        activityLogs={[]}
        onBack={vi.fn()}
        onResetDemo={vi.fn()}
      />
    );

    const stageRegion = screen.getByRole('region', {
      name: /Thay đổi qua các tuần và giai đoạn/i,
    });
    expect(
      screen.getByRole('heading', { name: 'Nhật ký thực hành tại nhà (0 buổi)' })
    ).toBeInTheDocument();

    fireEvent.click(within(stageRegion).getByRole('button', { name: /Xem minh họa 4 tuần/i }));
    expect(stageRegion).toHaveTextContent(/Đang xem mẫu 4 tuần/i);
    expect(stageRegion).toHaveTextContent(/Kén ăn/i);
    expect(stageRegion).toHaveTextContent(/Giai đoạn 3/i);
    expect(
      screen.getByRole('heading', { name: 'Nhật ký thực hành tại nhà (0 buổi)' })
    ).toBeInTheDocument();

    fireEvent.click(within(stageRegion).getByRole('button', { name: /Quay lại tiến độ thật/i }));
    expect(stageRegion).not.toHaveTextContent(/Đang xem mẫu 4 tuần/i);
    expect(stageRegion).toHaveTextContent(/Chưa có dữ liệu các tuần/i);
    expect(
      within(stageRegion).getByRole('button', { name: /Xem minh họa 4 tuần/i })
    ).toBeInTheDocument();
  });
});
