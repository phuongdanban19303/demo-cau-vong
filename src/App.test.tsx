import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { generateTimetable, getRoadmapStartDate } from '@/features/roadmap';
import { App } from './App';

function seedReturningParent(withDefaultCommunication = true) {
  localStorage.setItem(
    'app-cau-vong-demo-state-v3',
    JSON.stringify({
      schemaVersion: 4,
      activeMode: 'parent',
      parentTab: 'today',
      onboardingState: { step: 'completed', completed: true },
      roadmapStartDate: getRoadmapStartDate(),
      selectedProblems: withDefaultCommunication
        ? [{ id: 'communication', priority: 'moderate' }]
        : [],
      tasks: withDefaultCommunication ? generateTimetable(['communication'], '1m') : [],
    })
  );
}

function enterParentModeFromGate() {
  expect(screen.getByRole('heading', { name: /Ai đang dùng Cầu Vồng\?/i })).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: /Góc bố mẹ/i }));
}

describe('App Demo Flow', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  beforeEach(() => {
    localStorage.clear();
  });

  it('shows role selection on first launch, remembers chosen mode on reload, and blocks parent tools in Child Mode', () => {
    const { unmount } = render(<App />);

    expect(screen.getByRole('heading', { name: /Ai đang dùng Cầu Vồng\?/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Góc của con/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Góc bố mẹ/i })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Góc của con/i }));
    expect(
      screen.getByRole('heading', { name: /Hôm nay con muốn chơi gì\?/i })
    ).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Reset/i })).not.toBeInTheDocument();
    expect(
      screen.queryByRole('navigation', { name: /Menu điều hướng chính/i })
    ).not.toBeInTheDocument();

    // Reloading app goes straight into Child Mode
    unmount();
    render(<App />);
    expect(
      screen.queryByRole('heading', { name: /Ai đang dùng Cầu Vồng\?/i })
    ).not.toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: /Hôm nay con muốn chơi gì\?/i })
    ).toBeInTheDocument();
  });

  it('renders 4-tab mobile menu (Hôm nay / Học liệu / Lịch tập / Tiến bộ) in Parent Mode and walks through tabs cleanly', () => {
    seedReturningParent();
    render(<App />);

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(/App Cầu Vồng/i);
    const bottomNav = screen.getByRole('navigation', { name: /Menu điều hướng chính/i });
    expect(bottomNav).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /^Hôm nay$/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /^Học liệu$/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /^Lịch tập$/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /^Tiến bộ$/i })).toBeInTheDocument();

    expect(screen.getByRole('heading', { name: /Bài hôm nay/i })).toBeInTheDocument();

    // Hôm nay -> Học liệu
    fireEvent.click(screen.getByRole('button', { name: /^Học liệu$/i }));
    expect(screen.getAllByRole('button', { name: /Mở học liệu/i }).length).toBeGreaterThanOrEqual(
      2
    );

    // Học liệu -> Lịch tập (Timetable)
    fireEvent.click(screen.getByRole('button', { name: /^Lịch tập$/i }));
    expect(screen.getByRole('table', { name: /Thời khóa biểu đồng hành/i })).toBeInTheDocument();

    // Complete first task on timetable and verify star increment
    fireEvent.click(screen.getAllByRole('button', { name: 'Hoàn thành' })[0]!);
    expect(screen.getByText(/1 sao khích lệ/i)).toBeInTheDocument();

    // Lịch tập -> Tiến bộ (Charts & Summary)
    fireEvent.click(screen.getByRole('button', { name: /^Tiến bộ$/i }));
    expect(screen.getByLabelText(/Biểu đồ số buổi và lượt chơi/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Ghi nhận theo nhóm kỹ năng/i)).toBeInTheDocument();
  });

  it('shows empty state when unconfigured and filters suitable child activities when assessment problems exist', () => {
    const firstView = render(<App />);
    fireEvent.click(screen.getByRole('button', { name: /Góc của con/i }));
    expect(screen.getByText(/Chưa có bài phù hợp được chọn/i)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Chơi ngay:/i })).not.toBeInTheDocument();
    firstView.unmount();

    localStorage.setItem(
      'app-cau-vong-demo-state-v3',
      JSON.stringify({
        schemaVersion: 4,
        activeMode: 'child',
        onboardingState: { step: 'completed', completed: true },
        selectedProblems: [{ id: 'communication', priority: 'moderate' }],
        tasks: [],
      })
    );
    render(<App />);
    const playCards = screen.getAllByRole('button', { name: /Chơi ngay:/i });
    expect(playCards.length).toBeGreaterThanOrEqual(1);
    expect(playCards.length).toBeLessThanOrEqual(3);

    fireEvent.click(screen.getByRole('button', { name: /Chọn trò khác/i }));
    expect(screen.getByText('Con muốn nói')).toBeInTheDocument();
    expect(screen.getByText('Chơi cùng nhau')).toBeInTheDocument();
  });

  it('preserves turn-taking state across mid-session switch between Child Mode and Parent Mode with Chơi tiếp', () => {
    localStorage.setItem(
      'app-cau-vong-demo-state-v3',
      JSON.stringify({
        schemaVersion: 4,
        activeMode: 'child',
        onboardingState: { step: 'completed', completed: true },
        selectedProblems: [
          { id: 'communication', priority: 'moderate' },
          { id: 'repetitive', priority: 'moderate' },
        ],
        tasks: [],
      })
    );
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: /Chọn trò khác/i }));
    fireEvent.click(screen.getByRole('button', { name: /Chơi cùng nhau/i }));
    fireEvent.click(screen.getByRole('button', { name: /Chơi ngay: Xếp tháp/i }));
    fireEvent.click(screen.getByRole('button', { name: /^Bắt đầu$/i }));

    expect(screen.getByText(/^Lượt con$/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Đổi lượt/i }));
    expect(screen.getByText(/^Lượt bố\/mẹ$/i)).toBeInTheDocument();

    // Switch to Parent Mode mid-game via confirmation
    fireEvent.click(screen.getByRole('button', { name: /Dành cho bố mẹ/i }));
    expect(screen.getByText(/Mở Góc bố mẹ\?/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /^Mở$/i }));
    expect(screen.getByRole('navigation', { name: /Menu điều hướng chính/i })).toBeInTheDocument();

    // Return to Child Mode and verify Chơi tiếp restores Lượt bố/mẹ
    fireEvent.click(screen.getByRole('button', { name: /Sang Góc của con/i }));
    fireEvent.click(screen.getByRole('button', { name: /Chơi tiếp/i }));
    expect(screen.getByText(/^Lượt bố\/mẹ$/i)).toBeInTheDocument();
  });

  it('completes full acceptance flow: parent schedules Cất giày today -> child stops after step 2 -> parent confirms pending session once -> Tiến bộ shows 1 log', () => {
    seedReturningParent();
    const { unmount } = render(<App />);

    // Schedule Cất giày khi về nhà into today via sheet modal
    fireEvent.click(screen.getByRole('button', { name: /^Lịch tập$/i }));
    fireEvent.click(screen.getByRole('button', { name: /Tùy chỉnh & thêm lịch/i }));
    fireEvent.click(screen.getByRole('button', { name: /Thêm buổi tập/i }));
    fireEvent.change(screen.getByLabelText(/Chọn bài thực hành cho tuần/i), {
      target: { value: 'self-care-shoes' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Thêm vào hôm nay/i }));

    // Switch to Child Mode -> see Cất giày -> start -> step 1 -> step 2 -> rest
    fireEvent.click(screen.getByRole('button', { name: /Sang Góc của con/i }));
    fireEvent.click(screen.getByRole('button', { name: /Chơi ngay: Cất giày/i }));
    fireEvent.click(screen.getByRole('button', { name: /^Bắt đầu$/i }));
    expect(screen.getByRole('heading', { name: /^Tháo giày$/i })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Sang bước kế tiếp/i }));
    expect(screen.getByRole('heading', { name: /^Xếp thành đôi$/i })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Con muốn nghỉ/i }));
    expect(screen.queryByText(/Ghi nhận & kết thúc buổi/i)).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Dừng chơi/i }));
    fireEvent.click(screen.getByRole('button', { name: /Về Góc của con/i }));

    // Switch back to Parent Mode -> confirm pending session
    fireEvent.click(screen.getByRole('button', { name: /Dành cho bố mẹ/i }));
    fireEvent.click(screen.getByRole('button', { name: /^Mở$/i }));

    const pendingSection = screen.getByRole('region', { name: /Buổi chờ ghi nhận/i });
    expect(within(pendingSection).getByText(/Cất giày khi về nhà/i)).toBeInTheDocument();

    // Before parent confirms, Tiến bộ should still have 0 logs
    fireEvent.click(screen.getByRole('button', { name: /^Tiến bộ$/i }));
    expect(screen.getByText(/Chưa có buổi thực hành nào được lưu/i)).toBeInTheDocument();

    // Return to Hôm nay tab, open pending session, confirm levels, save twice
    fireEvent.click(screen.getByRole('button', { name: /^Hôm nay$/i }));
    fireEvent.click(
      within(screen.getByRole('region', { name: /Buổi chờ ghi nhận/i })).getByRole('button', {
        name: /Ghi nhận ngay/i,
      })
    );

    const takeoffGroup = screen.getByRole('group', { name: /Mức hỗ trợ tháo giày/i });
    const pairGroup = screen.getByRole('group', { name: /Mức hỗ trợ xếp thành đôi/i });
    fireEvent.click(takeoffGroup.querySelectorAll('button')[0]!);
    fireEvent.click(pairGroup.querySelectorAll('button')[1]!);

    const saveBtn = screen.getByRole('button', { name: /Lưu kết quả/i });
    fireEvent.click(saveBtn);
    fireEvent.click(saveBtn);

    // Reload and verify only 1 log in Tiến bộ
    unmount();
    render(<App />);

    fireEvent.click(screen.getByRole('button', { name: /^Tiến bộ$/i }));
    const logList = screen.getByRole('region', { name: /Nhật ký thực hành tại nhà/i });
    expect(within(logList).getAllByText('Cất giày khi về nhà')).toHaveLength(1);
    expect(within(logList).getByText(/^Tháo giày: Con tự làm$/i)).toBeInTheDocument();
    expect(within(logList).getByText(/^Xếp thành đôi: Có gợi ý$/i)).toBeInTheDocument();
    expect(within(logList).getByText(/^Đặt lên kệ: Chưa thực hiện$/i)).toBeInTheDocument();
  });

  it('launches Con muốn chơi gì? from Child Mode, deduplicates double save, and persists across reload and timetable regeneration', () => {
    seedReturningParent();
    const { unmount } = render(<App />);

    // Switch to Child Mode to play interactive Con muốn chơi gì? (on-screen + off-screen) via Chọn trò khác
    fireEvent.click(screen.getByRole('button', { name: /Sang Góc của con/i }));
    fireEvent.click(screen.getByRole('button', { name: /Chọn trò khác/i }));
    fireEvent.click(screen.getByRole('button', { name: /Con muốn nói/i }));
    fireEvent.click(screen.getByRole('button', { name: /Chơi ngay: Chọn đồ chơi/i }));
    fireEvent.click(screen.getByRole('button', { name: /^Bắt đầu$/i }));
    fireEvent.click(screen.getByRole('button', { name: /^Ô tô/i }));
    fireEvent.click(screen.getByRole('button', { name: /Xong lượt chơi/i }));
    fireEvent.click(screen.getByRole('button', { name: /Về Góc của con/i }));

    fireEvent.click(screen.getByRole('button', { name: /Chọn trò khác/i }));
    fireEvent.click(screen.getByRole('button', { name: /Con muốn nói/i }));
    fireEvent.click(screen.getByRole('button', { name: /Chơi ngay: Chọn đồ chơi/i }));
    fireEvent.click(screen.getByRole('button', { name: /^Bắt đầu$/i }));
    expect(screen.queryByRole('button', { name: /Con chỉ vào đồ thật/i })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Xong lượt chơi/i }));
    fireEvent.click(screen.getByRole('button', { name: /Về Góc của con/i }));

    // Parent logs both pending sessions (double-clicking Lưu kết quả deduplicates)
    fireEvent.click(screen.getByRole('button', { name: /Dành cho bố mẹ/i }));
    fireEvent.click(screen.getByRole('button', { name: /^Mở$/i }));

    const pendingRegion = screen.getByRole('region', { name: /Buổi chờ ghi nhận/i });
    expect(within(pendingRegion).getAllByRole('button', { name: /Ghi nhận ngay/i })).toHaveLength(
      2
    );

    fireEvent.click(within(pendingRegion).getAllByRole('button', { name: /Ghi nhận ngay/i })[0]!);
    const saveFirst = screen.getByRole('button', { name: /Lưu kết quả/i });
    fireEvent.click(saveFirst);
    fireEvent.click(saveFirst);
    fireEvent.click(screen.getAllByRole('button', { name: /^Quay lại$/i })[0]!);

    fireEvent.click(
      within(screen.getByRole('region', { name: /Buổi chờ ghi nhận/i })).getByRole('button', {
        name: /Ghi nhận ngay/i,
      })
    );
    fireEvent.click(screen.getByRole('button', { name: /Quả bóng/i }));
    fireEvent.click(screen.getByRole('button', { name: /Chỉ đồ thật/i }));
    fireEvent.click(screen.getByRole('button', { name: /Con tự làm/i }));
    fireEvent.click(screen.getByRole('button', { name: /Lưu kết quả/i }));
    fireEvent.click(screen.getAllByRole('button', { name: /^Quay lại$/i })[0]!);

    fireEvent.click(screen.getByRole('button', { name: /^Lịch tập$/i }));
    fireEvent.click(screen.getByRole('button', { name: /Tùy chỉnh & thêm lịch/i }));
    fireEvent.click(screen.getByRole('button', { name: '2 tháng' }));

    unmount();
    render(<App />);

    fireEvent.click(screen.getByRole('button', { name: /^Tiến bộ$/i }));
    const logList = screen.getByRole('region', { name: /Nhật ký thực hành tại nhà/i });
    expect(within(logList).getByText('Con tự bày tỏ lựa chọn')).toBeInTheDocument();
    expect(within(logList).getByText('Con tự chỉ quả bóng')).toBeInTheDocument();
    expect(within(logList).getAllByText('Con tự làm')).toHaveLength(2);
  });

  it('migrates legacy v3 localStorage without activeMode or activityLogs while preserving old timetable and stars', () => {
    localStorage.setItem(
      'app-cau-vong-demo-state-v3',
      JSON.stringify({
        step: 3,
        selectedProblems: [{ id: 'communication', priority: 'moderate' }],
        viewedMaterialIds: ['sol-comm-1'],
        duration: '1w',
        tasks: [],
        stars: 4,
      })
    );

    render(<App />);
    enterParentModeFromGate();
    expect(screen.getAllByText(/4 sao/i).length).toBeGreaterThanOrEqual(1);
    fireEvent.click(screen.getByRole('button', { name: /^Tiến bộ$/i }));
    expect(screen.getByText(/Chưa có buổi thực hành nào được lưu/i)).toBeInTheDocument();
  });

  describe('Star Rewards End-to-End Acceptance', () => {
    beforeEach(() => {
      vi.useFakeTimers();
      vi.setSystemTime(new Date('2026-11-27T14:00:00.000Z'));
    });

    afterEach(() => {
      vi.useRealTimers();
    });

    it('runs full 1-minute drawing reward cycle: cancel -> redeem -> leave & resume at 00:40 -> reload -> expire at 00:00 -> need 1 more star, plus free mode & 2-tab dedup', () => {
      seedReturningParent();
      const { unmount } = render(<App />);

      // Parent configures Vẽ tranh = 3 stars / 1 min, Nghe nhạc = unlocked (Mở tự do), and tops up 5 demo stars via Cài đặt
      fireEvent.click(screen.getByRole('button', { name: /Cài đặt phụ huynh/i }));
      expect(screen.queryByLabelText(/Số phút mỗi lượt Vẽ tranh/i)).not.toBeInTheDocument();
      fireEvent.click(screen.getByRole('button', { name: /Cấu hình giờ giải trí/i }));

      fireEvent.click(screen.getByRole('tab', { name: /Vẽ tranh/i }));
      fireEvent.change(screen.getByLabelText(/Số phút mỗi lượt Vẽ tranh/i), {
        target: { value: '1' },
      });
      fireEvent.click(screen.getByRole('button', { name: /Lưu cấu hình Vẽ tranh/i }));

      fireEvent.click(screen.getByRole('tab', { name: /Nghe nhạc/i }));
      fireEvent.click(screen.getByRole('checkbox', { name: /Khóa bằng sao Nghe nhạc/i }));
      fireEvent.click(screen.getByRole('button', { name: /Lưu cấu hình Nghe nhạc/i }));

      fireEvent.click(screen.getByRole('button', { name: /Nạp 5 sao demo/i }));
      expect(screen.getAllByText(/5 sao/i).length).toBeGreaterThanOrEqual(1);
      fireEvent.click(screen.getByRole('button', { name: /^Đóng$/i }));

      // Switch to Child Mode
      fireEvent.click(screen.getByRole('button', { name: /Sang Góc của con/i }));
      const rewardsSection = screen.getByRole('region', { name: /Giờ giải trí/i });
      expect(within(rewardsSection).getByText(/^5 sao$/i)).toBeInTheDocument();

      // Free app opens immediately without spending stars
      fireEvent.click(within(rewardsSection).getByRole('button', { name: /Nghe nhạc/i }));
      expect(screen.getByText(/Mở tự do/i)).toBeInTheDocument();
      fireEvent.click(screen.getAllByRole('button', { name: /Về Góc của con/i })[0]!);
      expect(
        within(screen.getByRole('region', { name: /Giờ giải trí/i })).getByText(/^5 sao$/i)
      ).toBeInTheDocument();

      // Locked app: click Để sau keeps 5 stars
      fireEvent.click(screen.getByRole('button', { name: /Vẽ tranh/i }));
      expect(screen.getByText(/Con dùng 3 sao để vẽ trong 1 phút nhé\?/i)).toBeInTheDocument();
      expect(screen.getByText(/Con có 5 sao → còn 2 sao/i)).toBeInTheDocument();
      fireEvent.click(screen.getByRole('button', { name: /Để sau/i }));
      expect(
        within(screen.getByRole('region', { name: /Giờ giải trí/i })).getByText(/^5 sao$/i)
      ).toBeInTheDocument();

      // Redeem & open (double click Đổi và mở should deduct only once)
      fireEvent.click(screen.getByRole('button', { name: /Vẽ tranh/i }));
      const confirmBtn = screen.getByRole('button', { name: /Đổi và mở/i });
      fireEvent.click(confirmBtn);
      expect(screen.getByText('01:00')).toBeInTheDocument();

      // Advance 20 seconds -> leave -> check card countdown -> re-enter -> reload
      act(() => {
        vi.advanceTimersByTime(20_000);
      });
      fireEvent.click(screen.getAllByRole('button', { name: /Về Góc của con/i })[0]!);
      const updatedRewards = screen.getByRole('region', { name: /Giờ giải trí/i });
      expect(within(updatedRewards).getByText(/^2 sao$/i)).toBeInTheDocument();
      expect(within(updatedRewards).getByText(/Chơi tiếp · Còn 00:40/i)).toBeInTheDocument();

      // Reopen Vẽ tranh without deducting stars
      fireEvent.click(within(updatedRewards).getByRole('button', { name: /Vẽ tranh/i }));
      expect(screen.getByText('00:40')).toBeInTheDocument();

      // Reload app -> still 00:40 and 2 stars
      unmount();
      const reloaded = render(<App />);
      expect(
        within(screen.getByRole('region', { name: /Giờ giải trí/i })).getByText(/^2 sao$/i)
      ).toBeInTheDocument();
      expect(screen.getByText(/Chơi tiếp · Còn 00:40/i)).toBeInTheDocument();
      fireEvent.click(screen.getByRole('button', { name: /Vẽ tranh/i }));
      expect(screen.getByText('00:40')).toBeInTheDocument();

      // Expire at 00:00 -> locked and shows Đã hết giờ vẽ rồi
      act(() => {
        vi.advanceTimersByTime(41_000);
      });
      expect(screen.getByText('00:00')).toBeInTheDocument();
      expect(screen.getByText(/Đã hết giờ vẽ rồi/i)).toBeInTheDocument();

      fireEvent.click(screen.getAllByRole('button', { name: /Về Góc của con/i })[0]!);
      // Try redeeming Vẽ tranh again with 2 stars -> needs 1 more star
      fireEvent.click(screen.getByRole('button', { name: /Vẽ tranh/i }));
      expect(screen.getByText(/Con cần thêm 1 sao/i)).toBeInTheDocument();
      fireEvent.click(screen.getByRole('button', { name: /Về hoạt động/i }));

      // Two-tab simultaneous redemption test with 2 stars for a 2-star app
      reloaded.unmount();
      localStorage.setItem(
        'app-cau-vong-demo-state-v3',
        JSON.stringify({
          activeMode: 'child',
          stars: 2,
          rewardConfigs: {
            cartoon: { appId: 'cartoon', locked: true, starCost: 2, durationMinutes: 1 },
            music: { appId: 'music', locked: false, starCost: 2, durationMinutes: 5 },
            drawing: { appId: 'drawing', locked: true, starCost: 3, durationMinutes: 1 },
          },
          activeRewardGrants: {},
          rewardRedemptions: [],
          starTransactions: [],
        })
      );

      const tabA = render(<App />);
      const tabB = render(<App />);
      fireEvent.click(tabA.getAllByRole('button', { name: /Xem hoạt hình/i })[0]!);
      fireEvent.click(tabB.getAllByRole('button', { name: /Xem hoạt hình/i })[1]!);
      const confirmButtons = screen.getAllByRole('button', { name: /Đổi và mở/i });
      fireEvent.click(confirmButtons[0]!);
      fireEvent.click(confirmButtons[1]!);

      const persisted = JSON.parse(localStorage.getItem('app-cau-vong-demo-state-v3')!) as {
        stars: number;
        rewardRedemptions: unknown[];
      };
      expect(persisted.stars).toBe(0);
      expect(persisted.rewardRedemptions).toHaveLength(1);
    });

    it('shows 00:30 and 00:10 pre-expiry warnings during 1-minute drawing, persists shown milestones across reload, and preserves drawing at 00:00', () => {
      seedReturningParent();
      const { unmount } = render(<App />);

      fireEvent.click(screen.getByRole('button', { name: /Cài đặt phụ huynh/i }));
      fireEvent.click(screen.getByRole('button', { name: /Cấu hình giờ giải trí/i }));
      fireEvent.click(screen.getByRole('tab', { name: /Vẽ tranh/i }));
      fireEvent.change(screen.getByLabelText(/Số phút mỗi lượt Vẽ tranh/i), {
        target: { value: '1' },
      });
      fireEvent.click(screen.getByRole('button', { name: /Lưu cấu hình Vẽ tranh/i }));
      fireEvent.click(screen.getByRole('button', { name: /Nạp 5 sao demo/i }));
      fireEvent.click(screen.getByRole('button', { name: /^Đóng$/i }));

      fireEvent.click(screen.getByRole('button', { name: /Sang Góc của con/i }));
      fireEvent.click(screen.getByRole('button', { name: /Vẽ tranh/i }));
      fireEvent.click(screen.getByRole('button', { name: /Đổi và mở/i }));

      // Draw a stroke
      const canvas = screen.getByLabelText(/Bảng vẽ của con/i);
      fireEvent.pointerDown(canvas, { clientX: 10, clientY: 10 });
      fireEvent.pointerMove(canvas, { clientX: 50, clientY: 50 });
      fireEvent.pointerUp(canvas);

      // At 00:30 -> sees first warning and can still clear/draw
      act(() => {
        vi.advanceTimersByTime(30_000);
      });
      expect(screen.getByText('00:30')).toBeInTheDocument();
      expect(screen.getByText(/Còn 30 giây để vẽ nhé/i)).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /Xóa bảng/i })).toBeEnabled();

      // Advance 5s to 00:25, reload app & re-open Vẽ tranh -> 30s warning must NOT repeat
      act(() => {
        vi.advanceTimersByTime(5_000);
      });
      unmount();
      render(<App />);
      fireEvent.click(screen.getByRole('button', { name: /Vẽ tranh/i }));
      expect(screen.getByText('00:25')).toBeInTheDocument();
      expect(screen.queryByText(/Còn 30 giây để vẽ nhé/i)).not.toBeInTheDocument();

      // Advance 15s to 00:10 -> sees final warning
      act(() => {
        vi.advanceTimersByTime(15_000);
      });
      expect(screen.getByText('00:10')).toBeInTheDocument();
      expect(
        screen.getByText(/Con vẽ nốt nhé\. Tranh của con sẽ được giữ lại/i)
      ).toBeInTheDocument();

      // Advance 11s to 00:00 -> locked, drawing preserved under Tranh của con đây
      act(() => {
        vi.advanceTimersByTime(11_000);
      });
      expect(screen.getByText('00:00')).toBeInTheDocument();
      expect(screen.getByText(/Đã hết giờ vẽ rồi/i)).toBeInTheDocument();
      expect(screen.getByText(/Tranh của con đây/i)).toBeInTheDocument();
      expect(
        screen.getAllByRole('button', { name: /Về Góc của con/i }).length
      ).toBeGreaterThanOrEqual(1);
    });
  });

  it('earns +1 star immediately per correct round in Child Mode star games and updates shared star wallet', () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: /Góc của con/i }));

    expect(screen.getByText(/Trò chơi kiếm sao/i)).toBeInTheDocument();
    expect(screen.getAllByText(/0 sao/i).length).toBeGreaterThanOrEqual(1);

    fireEvent.click(screen.getByRole('button', { name: /Bắt đầu trò: Ghép chữ theo hình/i }));
    expect(screen.getByText(/Lượt 1 \/ 6/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /^Bóng$/i }));
    expect(screen.getAllByText(/1 sao/i).length).toBeGreaterThanOrEqual(1);

    fireEvent.click(screen.getByRole('button', { name: /Lượt tiếp theo/i }));
    fireEvent.click(screen.getByRole('button', { name: /^Ô tô$/i }));
    expect(screen.getAllByText(/2 sao/i).length).toBeGreaterThanOrEqual(1);

    fireEvent.click(screen.getByRole('button', { name: /Về Góc của con/i }));
    expect(screen.getAllByText(/2 sao/i).length).toBeGreaterThanOrEqual(1);

    const persisted = JSON.parse(localStorage.getItem('app-cau-vong-demo-state-v3')!) as {
      stars: number;
    };
    expect(persisted.stars).toBe(2);
  });

  it('keeps parent-interactive activities inside Child Mode and awards +1 star when parent logs pending interactive sessions, while self-play games need no parent confirmation', () => {
    seedReturningParent();
    render(<App />);

    expect(
      screen.queryByRole('heading', { name: /Chọn hoạt động tương tác cùng con/i })
    ).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Sang Góc của con/i }));

    // Play an interactive parent-child activity from Child Mode via Chọn trò khác
    fireEvent.click(screen.getByRole('button', { name: /Chọn trò khác/i }));
    fireEvent.click(screen.getByRole('button', { name: /Con muốn nói/i }));
    fireEvent.click(screen.getByRole('button', { name: /Chơi ngay: Chào bố mẹ/i }));
    fireEvent.click(screen.getByRole('button', { name: /^Bắt đầu$/i }));
    fireEvent.click(screen.getByRole('button', { name: /Vẫy tay chào/i }));
    fireEvent.click(screen.getByRole('button', { name: /Xong lượt chơi/i }));
    fireEvent.click(screen.getByRole('button', { name: /Về Góc của con/i }));

    // Also play a self-play thinking game -> +1 star immediately without pending confirmation
    fireEvent.click(screen.getByRole('button', { name: /Bắt đầu trò: Tìm quy luật tiếp theo/i }));
    fireEvent.click(screen.getByRole('button', { name: /Quả chuối/i }));
    expect(screen.getAllByText(/1 sao/i).length).toBeGreaterThanOrEqual(1);

    // Switch to Parent Mode -> only 1 pending interactive session (the self-play game is NOT pending)
    fireEvent.click(screen.getByRole('button', { name: /Về Góc của con/i }));
    fireEvent.click(screen.getByRole('button', { name: /Dành cho bố mẹ/i }));
    fireEvent.click(screen.getByRole('button', { name: /^Mở$/i }));
    expect(screen.getByText(/Buổi chờ ghi nhận \(1\)/i)).toBeInTheDocument();

    // Parent logs the pending interactive session -> +1 star (deduplicated), total 2 stars
    fireEvent.click(
      within(screen.getByRole('region', { name: /Buổi chờ ghi nhận/i })).getByRole('button', {
        name: /Ghi nhận ngay/i,
      })
    );
    const saveBtn = screen.getByRole('button', { name: /Lưu kết quả/i });
    fireEvent.click(saveBtn);
    fireEvent.click(saveBtn);
    expect(screen.getAllByText(/2 sao/i).length).toBeGreaterThanOrEqual(1);

    fireEvent.click(screen.getAllByRole('button', { name: /^Quay lại$/i })[0]!);

    // Open Tiến bộ -> shows compact journal log directly
    fireEvent.click(screen.getByRole('button', { name: /^Tiến bộ$/i }));
    expect(screen.getByLabelText(/Đánh giá tiến bộ và báo cáo tổng quan/i)).toBeInTheDocument();
    expect(
      within(screen.getByRole('region', { name: /Nhật ký thực hành tại nhà/i })).getByText(
        /Vẫy tay chào/i
      )
    ).toBeInTheDocument();
  });

  it('supports drag-and-drop timetable rescheduling, pace adaptation, and renders today visual schedule in Child Mode', () => {
    seedReturningParent();
    render(<App />);

    fireEvent.click(screen.getByRole('button', { name: /^Lịch tập$/i }));
    expect(screen.getAllByText(/^Hôm nay$/i).length).toBeGreaterThanOrEqual(1);

    // Drag & drop first card to CN (index 6) evening
    const table = screen.getByRole('table', { name: /Thời khóa biểu đồng hành/i });
    const firstCard = table.querySelector('[draggable="true"][data-task-id]') as HTMLElement;
    const taskId = firstCard.getAttribute('data-task-id')!;
    const sundayEveningCell = table.querySelector(
      'td[data-day-index="6"][data-slot="evening"]'
    ) as HTMLElement;

    const dataStore: Record<string, string> = {};
    const dt = {
      setData: (type: string, val: string) => {
        dataStore[type] = val;
      },
      getData: (type: string) => dataStore[type] ?? '',
      effectAllowed: 'move',
      dropEffect: 'move',
    };

    fireEvent.dragStart(firstCard, { dataTransfer: dt });
    fireEvent.dragOver(sundayEveningCell, { dataTransfer: dt });
    fireEvent.drop(sundayEveningCell, { dataTransfer: dt });

    expect(sundayEveningCell.querySelector(`[data-task-id="${taskId}"]`)).toBeTruthy();

    // Open control sheet -> check daily routines & trigger Còn khó khăn -> adapts schedule & announces banner
    fireEvent.click(screen.getByRole('button', { name: /Tùy chỉnh & thêm lịch/i }));
    expect(screen.getByText(/Nếp sinh hoạt lặp đều mỗi ngày/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Còn khó khăn/i }));
    expect(screen.getByRole('status')).toHaveTextContent(/Tự điều chỉnh nhịp tuần 1/i);
    fireEvent.click(screen.getByRole('button', { name: /Đóng/i }));

    // Switch to Child Mode -> see Sáng → Chiều → Tối visual schedule
    fireEvent.click(screen.getByRole('button', { name: /Sang Góc của con/i }));
    const childSchedule = screen.getByRole('region', { name: /Lịch trình hôm nay của con/i });
    expect(within(childSchedule).getByText(/Buổi Sáng/i)).toBeInTheDocument();
    expect(within(childSchedule).getByText(/Buổi Chiều/i)).toBeInTheDocument();
    expect(within(childSchedule).getByText(/Buổi Tối/i)).toBeInTheDocument();
  });

  it('preserves completed week-1 progress when switching roadmap duration (1 tháng -> 2 tháng -> 1 tuần) and updates Tiến bộ across Theo Tuần / Theo Tháng / Theo Năm', () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date(2021, 1, 1, 10));
    seedReturningParent();
    render(<App />);

    fireEvent.click(screen.getByRole('button', { name: /^Lịch tập$/i }));
    fireEvent.click(screen.getByRole('button', { name: /Tùy chỉnh & thêm lịch/i }));
    fireEvent.click(screen.getByRole('button', { name: /Hoàn thành mẫu tuần 1/i }));

    // Switch duration to 2 tháng -> completed tasks in week 1 remain preserved
    fireEvent.click(screen.getByRole('button', { name: '2 tháng' }));
    expect(screen.getAllByText(/4\/32 buổi/i).length).toBeGreaterThanOrEqual(1);
    fireEvent.click(screen.getByRole('button', { name: /Đóng/i }));

    // Verify Theo Tuần stays 100% (4/4 week-1 sessions), while Theo Tháng shows 25% and Theo Năm shows 13% (4 of 32 scheduled tasks)
    fireEvent.click(screen.getByRole('button', { name: /^Tiến bộ$/i }));
    expect(screen.getByText('100%')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Theo Tháng' }));
    expect(screen.getByText('25%')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Theo Năm' }));
    expect(screen.getByText('13%')).toBeInTheDocument();

    // Switch back to 1 tuần -> week 1 progress (4/4 buổi) still intact
    fireEvent.click(screen.getByRole('button', { name: /^Lịch tập$/i }));
    fireEvent.click(screen.getByRole('button', { name: /Tùy chỉnh & thêm lịch/i }));
    fireEvent.click(screen.getByRole('button', { name: '1 tuần' }));
    expect(screen.getAllByText(/4\/4 buổi/i).length).toBeGreaterThanOrEqual(1);
  });

  it('guides a brand-new parent through onboarding -> assessment -> results -> 7-day schedule preview -> Hôm nay and supports non-destructive re-assessment', () => {
    render(<App />);
    enterParentModeFromGate();

    // Fresh parent enters initial setup without forced default communication schedule
    expect(
      screen.getByRole('heading', { name: /Bước 1: Thông tin ban đầu của bé/i })
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('navigation', { name: /Menu điều hướng chính/i })
    ).not.toBeInTheDocument();

    fireEvent.change(screen.getByLabelText(/Tên gọi của con/i), { target: { value: 'Bé Na' } });
    fireEvent.click(screen.getByRole('button', { name: /Buổi tối/i }));
    fireEvent.click(screen.getByRole('button', { name: /Tiếp tục: Đánh giá quan sát/i }));

    fireEvent.click(screen.getByRole('button', { name: /Chậm nói \/ nhại lời: Thường xuyên/i }));
    fireEvent.click(screen.getByRole('button', { name: /Xem kết quả & mục tiêu gợi ý/i }));

    fireEvent.click(screen.getAllByRole('button', { name: /Chọn mục tiêu ưu tiên/i })[0]!);
    fireEvent.click(screen.getByRole('button', { name: /Tiếp tục: Học liệu & Lịch tập/i }));

    expect(screen.getByText(/Lịch đề xuất 7 ngày/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Áp dụng lịch/i }));

    // Now parent lands on Hôm nay with 4 bottom tabs
    expect(screen.getByRole('navigation', { name: /Menu điều hướng chính/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /^Hôm nay$/i })).toHaveAttribute(
      'aria-current',
      'page'
    );

    // Open Tiến bộ -> start Đánh giá lại -> cancel without applying -> existing tasks preserved
    fireEvent.click(screen.getByRole('button', { name: /^Tiến bộ$/i }));
    fireEvent.click(screen.getByRole('button', { name: /Đánh giá lại dấu hiệu & mục tiêu/i }));
    expect(
      screen.getByRole('heading', { name: /Cập nhật thông tin trước khi đánh giá lại/i })
    ).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Quay lại Tiến bộ/i }));
    expect(screen.getByRole('button', { name: /^Tiến bộ$/i })).toHaveAttribute(
      'aria-current',
      'page'
    );
  });

  it('keeps MVP free of login, teacher/specialist roles, Hiểu con, ABC, grandparent, and showcase controls', () => {
    seedReturningParent();
    render(<App />);

    expect(
      screen.queryByRole('button', {
        name: /Đăng nhập|Đăng xuất|Hồ sơ Hiểu Con|Cho ông bà xem|Nhật ký ABC|Dữ liệu minh họa/i,
      })
    ).not.toBeInTheDocument();
  });

  it('updates measurement via Tiến bộ edit flow without duplicating stars', () => {
    seedReturningParent();
    render(<App />);

    fireEvent.click(screen.getByRole('button', { name: /^Học liệu$/i }));
    fireEvent.click(screen.getAllByRole('button', { name: /Bắt đầu cùng con/i })[0]!);
    fireEvent.click(screen.getByRole('button', { name: /Bắt đầu cùng con/i }));
    fireEvent.click(screen.getByRole('button', { name: /Con chỉ vào đồ thật/i }));
    fireEvent.click(screen.getByRole('button', { name: /Lưu kết quả/i }));
    fireEvent.click(screen.getByRole('button', { name: /Xem Tiến bộ/i }));

    expect(screen.getByText('1 ⭐')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Sửa ghi nhận/i }));
    fireEvent.change(screen.getByLabelText('Con tự làm'), { target: { value: '3' } });
    fireEvent.click(screen.getByRole('button', { name: /Lưu kết quả đo/i }));

    expect(screen.getByText('1 ⭐')).toBeInTheDocument();
    expect(screen.getByRole('region', { name: 'Kết quả theo mục tiêu kỹ năng' })).toHaveTextContent(
      'Tự làm gộp: 100% (3/3'
    );
  });

  it('evaluates a scheduled session directly inside Lịch tập with what child did and % achieved, syncing to Tiến bộ without double stars', () => {
    seedReturningParent();
    render(<App />);

    fireEvent.click(screen.getByRole('button', { name: /^Lịch tập$/i }));
    fireEvent.click(screen.getByRole('button', { name: /^Theo ngày$/i }));
    fireEvent.click(screen.getByRole('button', { name: /Tùy chỉnh & thêm lịch/i }));
    fireEvent.click(screen.getByRole('button', { name: /Thêm buổi tập/i }));
    fireEvent.click(screen.getByRole('button', { name: /Thêm vào hôm nay/i }));

    fireEvent.click(screen.getAllByRole('button', { name: /Đánh giá buổi tập/i })[0]!);
    fireEvent.change(screen.getByLabelText(/Con đã làm được gì trong buổi này/i), {
      target: { value: 'Con tự chọn thẻ bóng 3 lần, 1 lần cần mẹ chỉ tay' },
    });
    fireEvent.change(screen.getByLabelText('Con tự làm'), { target: { value: '3' } });
    fireEvent.change(screen.getByLabelText('Đạt có hỗ trợ'), { target: { value: '1' } });
    fireEvent.click(screen.getByRole('button', { name: /Lưu đánh giá/i }));

    expect(screen.getByText(/Tự làm: 75% \(3\/4 lượt\)/i)).toBeInTheDocument();
    expect(screen.getByText(/Đạt gồm hỗ trợ: 100% \(4\/4 lượt\)/i)).toBeInTheDocument();
    expect(
      screen.getByText(/Con tự chọn thẻ bóng 3 lần, 1 lần cần mẹ chỉ tay/i)
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /^Tiến bộ$/i }));
    expect(screen.getByText('1 ⭐')).toBeInTheDocument();
    expect(screen.getByRole('region', { name: 'Kết quả theo mục tiêu kỹ năng' })).toHaveTextContent(
      'Tự làm gộp: 75% (3/4 lượt)'
    );
  });

  it('embeds personalized feeding lessons and multi-week stage tracking into Học liệu, Lịch tập, and Tiến bộ instead of a separate Hôm nay demo flow', () => {
    localStorage.setItem(
      'app-cau-vong-demo-state-v3',
      JSON.stringify({
        schemaVersion: 4,
        activeMode: 'parent',
        parentTab: 'today',
        onboardingState: {
          step: 'completed',
          completed: true,
          draftObservedSymptoms: ['Kén ăn theo màu/vị', 'Táo bón / đầy hơi'],
        },
        childProfile: { name: 'Bé Bi', companionName: 'Mẹ', preferredSlots: ['evening'] },
        selectedProblems: [{ id: 'feeding-gi', priority: 'high' }],
        tasks: generateTimetable(['feeding-gi'], '1m'),
      })
    );

    render(<App />);

    // Standalone 5-step Feeding Demo button is removed from Hôm nay
    expect(screen.queryByRole('button', { name: /Mở Luồng Demo Kén ăn/i })).not.toBeInTheDocument();

    // Học liệu personalizes lessons matching Bé Bi's observed feeding symptoms
    fireEvent.click(screen.getByRole('button', { name: /^Học liệu$/i }));
    expect(
      screen.getAllByText((_, el) =>
        Boolean(
          el?.classList.contains('solution-card__symptom-match') &&
          /Khớp dấu hiệu của Bé Bi:\s*Kén ăn theo màu\/vị/i.test(el.textContent ?? '')
        )
      ).length
    ).toBeGreaterThanOrEqual(1);
    expect(screen.getByText(/Nối chuỗi thực phẩm \(Food Chaining\)/i)).toBeInTheDocument();

    // Lịch tập shows stage labels across weeks
    fireEvent.click(screen.getByRole('button', { name: /^Lịch tập$/i }));
    expect(screen.getByText(/Giai đoạn 1:/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Tùy chỉnh & thêm lịch/i }));
    fireEvent.click(screen.getByRole('button', { name: 'Tuần 2' }));
    expect(screen.getAllByText(/Giai đoạn 2:/i).length).toBeGreaterThanOrEqual(1);
    fireEvent.click(screen.getByRole('button', { name: /Đóng/i }));

    // Tiến bộ tracks multi-week & stage changes and supports demo multi-week seeding
    fireEvent.click(screen.getByRole('button', { name: /^Tiến bộ$/i }));
    const stageSection = screen.getByRole('region', {
      name: /Thay đổi qua các tuần và giai đoạn/i,
    });
    expect(stageSection).toBeInTheDocument();
    fireEvent.click(within(stageSection).getByRole('button', { name: /Xem minh họa 4 tuần/i }));
    expect(stageSection).toHaveTextContent(/Giai đoạn 1/i);
    expect(stageSection).toHaveTextContent(/Giai đoạn 2/i);
    expect(stageSection).toHaveTextContent(/Giai đoạn 3/i);
  });

  it('keeps synchronous input value during rapid Vietnamese IME typing even when async storage lock is pending', async () => {
    const resolvers: Array<() => void> = [];
    vi.stubGlobal(
      'navigator',
      Object.create(navigator, {
        locks: {
          value: {
            request: (_name: string, action: () => unknown) =>
              new Promise<unknown>((resolve) => {
                resolvers.push(() => resolve(action()));
              }),
          },
        },
      })
    );

    localStorage.setItem(
      'app-cau-vong-demo-state-v3',
      JSON.stringify({
        schemaVersion: 4,
        activeMode: 'parent',
        onboardingState: { step: 'profile', completed: false },
      })
    );

    render(<App />);
    const nameInput = screen.getByLabelText(/Tên gọi của con/i) as HTMLInputElement;

    // Simulate rapid Unikey sequence: Be -> Backspace (B) -> é (Bé) before async lock settles
    fireEvent.change(nameInput, { target: { value: 'Be' } });
    expect(nameInput.value).toBe('Be');

    fireEvent.change(nameInput, { target: { value: 'B' } });
    expect(nameInput.value).toBe('B');

    fireEvent.change(nameInput, { target: { value: 'Bé Bi' } });
    expect(nameInput.value).toBe('Bé Bi');

    // Flush queued async locks in order; stale earlier writes must NOT overwrite "Bé Bi"
    await act(async () => {
      while (resolvers.length > 0) {
        const next = resolvers.shift()!;
        next();
        await Promise.resolve();
      }
    });

    expect(nameInput.value).toBe('Bé Bi');
    const saved = JSON.parse(localStorage.getItem('app-cau-vong-demo-state-v3')!) as {
      onboardingState: { profileDraft: { name: string } };
    };
    expect(saved.onboardingState.profileDraft.name).toBe('Bé Bi');
  });

  it('keeps Now → Next builder collapsed behind a modal button inside Lịch tập', () => {
    seedReturningParent();
    render(<App />);

    fireEvent.click(screen.getByRole('button', { name: /^Lịch tập$/i }));
    expect(
      screen.queryByRole('button', { name: /Mẫu: Xem tivi → Đi tắm/i })
    ).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Tùy chỉnh & thêm lịch/i }));
    fireEvent.click(screen.getByRole('button', { name: /Chuyển việc Bây giờ → Tiếp theo/i }));
    const dialog = screen.getByRole('dialog', { name: /Chuyển hoạt động: Bây giờ → Tiếp theo/i });
    expect(
      within(dialog).getByRole('button', { name: /Mẫu: Xem tivi → Đi tắm/i })
    ).toBeInTheDocument();
  });
});
