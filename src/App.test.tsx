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
  expect(screen.getByRole('heading', { name: /Đồng hành cùng con mỗi ngày/i })).toBeInTheDocument();
  fireEvent.click(
    screen.getByRole('button', { name: /(?:Bắt đầu lộ trình của bé|Tiếp tục lộ trình)/i })
  );
}

describe('App Demo Flow', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  beforeEach(() => {
    localStorage.clear();
  });

  it('shows 2D HomePage with roadmap and parent video previews on first launch, remembers Child Mode on reload, and blocks parent tools in Child Mode', () => {
    const { unmount } = render(<App />);

    expect(
      screen.getByRole('heading', { name: /Đồng hành cùng con mỗi ngày/i })
    ).toBeInTheDocument();
    expect(screen.getByText(/1\. Thông tin bé/i)).toBeInTheDocument();
    expect(screen.getByText(/2\. Video bài giảng/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Vào Góc của con/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Bắt đầu lộ trình của bé/i })).toBeInTheDocument();

    // Preview parent reference video directly from HomePage before onboarding
    fireEvent.click(screen.getAllByRole('button', { name: /Xem video/i })[0]!);
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Đóng/i }));

    fireEvent.click(screen.getByRole('button', { name: /Vào Góc của con/i }));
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
      screen.queryByRole('heading', { name: /Đồng hành cùng con mỗi ngày/i })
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

    // Học liệu -> Lịch tập (Scheduled vs Flexible)
    fireEvent.click(screen.getByRole('button', { name: /^Lịch tập$/i }));
    expect(screen.getByRole('region', { name: /Việc hẹn giờ cùng con/i })).toBeInTheDocument();

    // Pick Monday (day 0) and complete first task via [⋯] options menu
    fireEvent.click(screen.getByRole('button', { name: /T2/i }));
    fireEvent.click(screen.getAllByRole('button', { name: /Tùy chọn:/i })[0]!);
    fireEvent.click(
      within(screen.getByRole('dialog')).getByRole('button', { name: /Đánh dấu hoàn thành/i })
    );
    expect(screen.getAllByText(/1 sao/i).length).toBeGreaterThanOrEqual(1);

    // Lịch tập -> Tiến bộ (3-level & Symptom analysis)
    fireEvent.click(screen.getByRole('button', { name: /^Tiến bộ$/i }));
    expect(screen.getByText(/Phân bổ 3 mức độ hiệu quả/i)).toBeInTheDocument();
    expect(
      screen.getByRole('region', { name: /Phân tích theo biểu hiện của con/i })
    ).toBeInTheDocument();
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

  it('completes full acceptance flow: child plays Cất giày & stops after step 2 -> parent confirms pending session once -> Tiến bộ shows 1 log', () => {
    seedReturningParent();
    const { unmount } = render(<App />);

    // Switch to Child Mode -> start Buổi Sáng Cất giày -> step 1 -> step 2 -> rest
    fireEvent.click(screen.getByRole('button', { name: /Sang Góc của con/i }));
    fireEvent.click(screen.getByRole('button', { name: /Buổi Sáng.*Cất giày/i }));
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
    expect(screen.getByText(/^Chưa có buổi tập nào được đánh giá\.$/i)).toBeInTheDocument();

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

    unmount();
    render(<App />);

    fireEvent.click(screen.getByRole('button', { name: /^Tiến bộ$/i }));
    const logList = screen.getByRole('region', { name: /Nhật ký thực hành tại nhà/i });
    expect(within(logList).getByText('Con tự bày tỏ lựa chọn')).toBeInTheDocument();
    expect(within(logList).getByText('Con tự chỉ quả bóng')).toBeInTheDocument();
    expect(within(logList).getAllByText('Con chủ động tốt')).toHaveLength(2);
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
    expect(screen.getByText(/^Chưa có buổi tập nào được đánh giá\.$/i)).toBeInTheDocument();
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

  it('separates scheduled parent-child slots from flexible daily tasks in Lịch tập and keeps Child Mode visual schedule', () => {
    seedReturningParent();
    render(<App />);

    fireEvent.click(screen.getByRole('button', { name: /^Lịch tập$/i }));
    expect(screen.getByRole('region', { name: /Việc hẹn giờ cùng con/i })).toBeInTheDocument();
    expect(screen.getByRole('region', { name: /Việc linh hoạt trong ngày/i })).toBeInTheDocument();

    // Switch to Child Mode -> see Sáng → Chiều → Tối visual schedule
    fireEvent.click(screen.getByRole('button', { name: /Sang Góc của con/i }));
    const childSchedule = screen.getByRole('region', { name: /Lịch trình hôm nay của con/i });
    expect(within(childSchedule).getByText(/Buổi Sáng/i)).toBeInTheDocument();
    expect(within(childSchedule).getByText(/Buổi Chiều/i)).toBeInTheDocument();
    expect(within(childSchedule).getByText(/Buổi Tối/i)).toBeInTheDocument();
  });

  it('guides parent through 3-step Training Setup (symptoms + free time slots + preset selection) and separates meal tasks as flexible daily routines', () => {
    seedReturningParent();
    render(<App />);

    fireEvent.click(screen.getByRole('button', { name: /^Lịch tập$/i }));
    fireEvent.click(screen.getByRole('button', { name: /Đổi lộ trình/i }));

    // Step 1: Select symptoms across domains
    fireEvent.click(screen.getByRole('button', { name: /Kén ăn theo màu\/vị/i }));
    fireEvent.click(screen.getByRole('button', { name: /Chậm nói \/ nhại lời/i }));
    fireEvent.click(screen.getByRole('button', { name: /Tiếp theo: Chọn giờ rảnh/i }));

    // Step 2: Select evening free slot + Step 3: Select existing preset roadmap
    fireEvent.click(screen.getByRole('button', { name: /Buổi Tối/i }));
    fireEvent.click(screen.getByRole('button', { name: /Tiếp theo: Chọn lộ trình có sẵn/i }));
    fireEvent.click(screen.getAllByRole('button', { name: /Áp dụng lộ trình này/i })[0]!);

    const scheduledRegion = screen.getByRole('region', { name: /Việc hẹn giờ cùng con/i });
    const flexibleRegion = screen.getByRole('region', { name: /Việc linh hoạt trong ngày/i });
    expect(scheduledRegion).toBeInTheDocument();
    expect(flexibleRegion).toBeInTheDocument();
    expect(
      within(flexibleRegion).getAllByText(/Linh hoạt trong bữa ăn/i).length
    ).toBeGreaterThanOrEqual(1);
  });

  it('guides a brand-new parent through 2-field registration -> Học liệu (all 14 videos + filter) -> 2-question video quiz -> Lên lộ trình', () => {
    const { unmount } = render(<App />);
    enterParentModeFromGate();

    // Minimal registration: only Name and Birth Year, NO survey questions, NO extra fields
    expect(screen.getByLabelText(/Tên gọi của con/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Năm sinh/i)).toBeInTheDocument();
    expect(screen.queryByLabelText(/Tháng sinh/i)).not.toBeInTheDocument();
    expect(screen.queryByLabelText(/Người đồng hành chính/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/Khung giờ thuận tiện/i)).not.toBeInTheDocument();
    expect(
      screen.queryByRole('navigation', { name: /Menu điều hướng chính/i })
    ).not.toBeInTheDocument();

    fireEvent.change(screen.getByLabelText(/Tên gọi của con/i), { target: { value: 'Bé Na' } });
    fireEvent.change(screen.getByLabelText(/Năm sinh/i), { target: { value: '2022' } });
    fireEvent.click(screen.getByRole('button', { name: /Vào app ngay/i }));

    // Enters straight into Học liệu showing all 14 videos and child problem filters
    expect(screen.getByRole('navigation', { name: /Menu điều hướng chính/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /^Học liệu$/i })).toHaveAttribute(
      'aria-current',
      'page'
    );
    expect(screen.getAllByRole('button', { name: /Mở học liệu/i })).toHaveLength(22);

    // Filter by Feeding & GI problem (now 4 materials including nghiên cứu.docx Oral-motor)
    fireEvent.click(screen.getByRole('button', { name: /Ăn uống & Tiêu hóa/i }));
    expect(screen.getAllByRole('button', { name: /Mở học liệu/i })).toHaveLength(4);

    // Watch video, unlock its 2-question test, answer both questions correctly & pass
    fireEvent.click(screen.getAllByRole('button', { name: /Mở học liệu/i })[0]!);
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Đã xem xong — Làm bài test/i }));

    const quizSection = screen.getByRole('region', { name: /Bài test kiểm tra bài học/i });
    const q1Radios = within(quizSection).getAllByRole('button', {
      name: /Cờ đỏ|Khay|Thực đơn|Khi thực đơn/i,
    });
    expect(q1Radios.length).toBeGreaterThanOrEqual(1);
    const quizGroups = within(quizSection).getAllByRole('group');
    expect(quizGroups).toHaveLength(2);
    // Pick the correct options marked in test via answering or check exact option text:
    fireEvent.click(
      within(quizGroups[0]!).getByRole('button', {
        name: /Khi thực đơn dưới 10–15 món, sụt cân/i,
      })
    );
    fireEvent.click(
      within(quizGroups[1]!).getByRole('button', {
        name: /90°–90°–90°.*không dùng màn hình/i,
      })
    );
    fireEvent.click(within(quizSection).getByRole('button', { name: /Kiểm tra kết quả/i }));
    expect(within(quizSection).getByText(/Đạt bài test \(2\/2\) —/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Đóng/i }));
    expect(screen.getAllByText(/Đã đạt test/i).length).toBeGreaterThanOrEqual(1);

    // Reload persists completed video & passed test
    unmount();
    render(<App />);
    expect(screen.getAllByText(/Đã đạt test/i).length).toBeGreaterThanOrEqual(1);

    // Enter training setup -> complete 3-step survey (symptoms + concrete Sáng/Trưa clock windows + choose preset) -> see Lịch tập
    fireEvent.click(screen.getByRole('button', { name: /Lên lộ trình rèn luyện cùng con/i }));
    expect(screen.getByRole('button', { name: /^Lịch tập$/i })).toHaveAttribute(
      'aria-current',
      'page'
    );
    expect(screen.getByRole('region', { name: /Thiết lập luyện tập/i })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Kén ăn theo màu\/vị/i }));
    fireEvent.click(screen.getByRole('button', { name: /Tiếp theo: Chọn giờ rảnh/i }));
    fireEvent.click(screen.getByRole('button', { name: /Buổi Trưa/i }));
    fireEvent.change(screen.getByLabelText(/Giờ bắt đầu Buổi Trưa/i), {
      target: { value: '12:15' },
    });
    fireEvent.change(screen.getByLabelText(/Giờ kết thúc Buổi Trưa/i), {
      target: { value: '13:00' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Tiếp theo: Chọn lộ trình có sẵn/i }));
    expect(screen.getByText(/Bước 3\/3: Chọn lộ trình có sẵn/i)).toBeInTheDocument();
    fireEvent.click(screen.getAllByRole('button', { name: /Áp dụng lộ trình này/i })[0]!);
    expect(screen.getByRole('region', { name: /Việc linh hoạt trong ngày/i })).toBeInTheDocument();
    expect(screen.getByRole('region', { name: /Việc hẹn giờ cùng con/i })).toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: /Tùy chỉnh & thêm lịch|Tạo bài riêng/i })
    ).not.toBeInTheDocument();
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

  it('updates 3-level evaluation via Tiến bộ edit flow without duplicating stars', () => {
    seedReturningParent();
    render(<App />);

    fireEvent.click(screen.getByRole('button', { name: /^Học liệu$/i }));
    fireEvent.click(screen.getAllByRole('button', { name: /Bắt đầu cùng con/i })[0]!);
    fireEvent.click(screen.getByRole('button', { name: /Bắt đầu cùng con/i }));
    fireEvent.click(screen.getByRole('button', { name: /Con chỉ vào đồ thật/i }));
    fireEvent.click(screen.getByRole('button', { name: /Lưu kết quả/i }));
    fireEvent.click(screen.getByRole('button', { name: /Xem Tiến bộ/i }));

    expect(screen.getByText('1 ⭐')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Sửa mức đánh giá/i }));
    const dialog = screen.getByRole('dialog');
    fireEvent.click(within(dialog).getByRole('button', { name: /Con chủ động tốt/i }));
    fireEvent.click(within(dialog).getByRole('button', { name: /Lưu thay đổi/i }));

    expect(screen.getByText('1 ⭐')).toBeInTheDocument();
    expect(screen.getAllByText(/Con chủ động tốt/i).length).toBeGreaterThanOrEqual(1);
  });

  it('evaluates a session in Lịch tập with 3 simple levels and syncs directly to symptom analysis in Tiến bộ without double stars', () => {
    seedReturningParent();
    render(<App />);

    fireEvent.click(screen.getByRole('button', { name: /^Lịch tập$/i }));
    fireEvent.click(screen.getByRole('button', { name: /^T2/i }));

    fireEvent.click(screen.getAllByRole('button', { name: /Đánh giá buổi tập/i })[0]!);
    const dialog = screen.getByRole('dialog');
    fireEvent.click(within(dialog).getByRole('button', { name: /Làm cùng bố mẹ/i }));
    fireEvent.change(within(dialog).getByLabelText(/Ghi chú ngắn/i), {
      target: { value: 'Con chọn thẻ bóng khi mẹ chỉ tay' },
    });
    fireEvent.click(within(dialog).getByRole('button', { name: /Lưu đánh giá/i }));

    expect(screen.getAllByText(/Làm cùng bố mẹ/i).length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText(/Con chọn thẻ bóng khi mẹ chỉ tay/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /^Tiến bộ$/i }));
    expect(screen.getByText('1 ⭐')).toBeInTheDocument();
    expect(
      screen.getByRole('region', { name: /Phân tích theo biểu hiện của con/i })
    ).toBeInTheDocument();
  });

  it('keeps feeding lessons highlighted in Học liệu, separates feeding routines as flexible in Lịch tập, and analyzes feeding symptoms directly in Tiến bộ', () => {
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
        tasks: generateTimetable(['feeding-gi'], '1w'),
      })
    );

    render(<App />);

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

    // Lịch tập places feeding routines in Flexible section (not forced into evening slot)
    fireEvent.click(screen.getByRole('button', { name: /^Lịch tập$/i }));
    expect(screen.getByRole('region', { name: /Việc linh hoạt trong ngày/i })).toBeInTheDocument();

    // Tiến bộ analyzes selected symptoms directly
    fireEvent.click(screen.getByRole('button', { name: /^Tiến bộ$/i }));
    const symptomRegion = screen.getByRole('region', { name: /Phân tích theo biểu hiện của con/i });
    expect(within(symptomRegion).getByText('Kén ăn theo màu/vị')).toBeInTheDocument();
    expect(within(symptomRegion).getByText('Táo bón / đầy hơi')).toBeInTheDocument();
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

  it('removes Tùy chỉnh & thêm lịch from Lịch tập, supports Method 1 compact Week/Month filter, and restricts edits to Chỉnh giờ or Xóa inside [⋯]', () => {
    seedReturningParent();
    render(<App />);

    fireEvent.click(screen.getByRole('button', { name: /^Lịch tập$/i }));
    expect(
      screen.queryByRole('button', {
        name: /Tùy chỉnh & thêm lịch|Thêm buổi tập|Tạo bài riêng/i,
      })
    ).not.toBeInTheDocument();

    fireEvent.change(screen.getByLabelText(/Chọn tuần/i), { target: { value: '2' } });
    fireEvent.click(screen.getByRole('button', { name: /^Tháng$/i }));
    const optionButtons = screen.getAllByRole('button', { name: /Tùy chọn:/i });
    expect(optionButtons.length).toBeGreaterThanOrEqual(1);

    fireEvent.click(optionButtons[0]!);
    fireEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: /Chỉnh giờ/i }));
    const dialog = screen.getByRole('dialog', { name: /Chỉnh thời gian tập/i });
    fireEvent.click(within(dialog).getByRole('button', { name: /Buổi Trưa/i }));
    fireEvent.change(within(dialog).getByLabelText(/Giờ bắt đầu/i), {
      target: { value: '12:15' },
    });
    fireEvent.change(within(dialog).getByLabelText(/Giờ kết thúc/i), {
      target: { value: '12:45' },
    });
    fireEvent.click(within(dialog).getByRole('button', { name: /Lưu thời gian/i }));
    expect(screen.getAllByText(/12:15–12:45/i).length).toBeGreaterThanOrEqual(1);

    const beforeDeleteCount = screen.getAllByRole('button', { name: /Tùy chọn:/i }).length;
    fireEvent.click(screen.getAllByRole('button', { name: /Tùy chọn:/i })[0]!);
    fireEvent.click(
      within(screen.getByRole('dialog')).getByRole('button', { name: /Xóa khỏi lịch/i })
    );
    expect(screen.getAllByRole('button', { name: /Tùy chọn:/i })).toHaveLength(
      beforeDeleteCount - 1
    );
  });
});
