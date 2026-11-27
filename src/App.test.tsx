import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from './App';

function enterParentModeFromGate() {
  expect(screen.getByRole('heading', { name: /Ai đang dùng Cầu Vồng\?/i })).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: /Góc bố mẹ/i }));
}

describe('App Demo Flow', () => {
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

  it('renders bottom app menu with Đánh giá in Parent Mode without mixing activity games, and walks through all 4 steps cleanly', () => {
    render(<App />);
    enterParentModeFromGate();

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(/App Cầu Vồng/i);
    const bottomNav = screen.getByRole('navigation', { name: /Menu điều hướng chính/i });
    expect(bottomNav).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /^Đánh giá$/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /^Học liệu$/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /^Lịch tập$/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /^Tiến bộ$/i })).toBeInTheDocument();

    expect(
      screen.getByRole('heading', { name: /Bước 1: Bé đang cần hỗ trợ ở nhóm nào\?/i })
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('heading', { name: /Bước 1: Chọn hoạt động tương tác cùng con/i })
    ).not.toBeInTheDocument();

    // Step 1 -> Step 2
    fireEvent.click(screen.getByRole('button', { name: /Tiếp tục: Xem Học liệu/i }));
    expect(screen.getAllByRole('button', { name: /Mở học liệu/i }).length).toBeGreaterThanOrEqual(
      2
    );

    // Step 2 -> Step 3 (Timetable)
    fireEvent.click(screen.getByRole('button', { name: /Lên Thời khóa biểu/i }));
    expect(screen.getByRole('table', { name: /Thời khóa biểu đồng hành/i })).toBeInTheDocument();

    // Complete first task on timetable and verify star increment
    fireEvent.click(screen.getAllByRole('button', { name: 'Hoàn thành' })[0]!);
    expect(screen.getByText(/1 sao khích lệ/i)).toBeInTheDocument();

    // Step 3 -> Step 4 (Charts & Summary)
    fireEvent.click(screen.getByRole('button', { name: /Xem Biểu đồ & Đánh giá/i }));
    expect(screen.getByLabelText(/Biểu đồ xu hướng tiến bộ/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Biểu đồ so sánh Trước và Sau lộ trình/i)).toBeInTheDocument();
  });

  it('shows up to 3 fallback games when today schedule is empty and lets child explore all 5 child-friendly groups', () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: /Góc của con/i }));

    // Empty today schedule still suggests up to 3 ready cards
    const playCards = screen.getAllByRole('button', { name: /Chơi ngay:/i });
    expect(playCards.length).toBeGreaterThanOrEqual(1);
    expect(playCards.length).toBeLessThanOrEqual(3);

    fireEvent.click(screen.getByRole('button', { name: /Chọn trò khác/i }));
    expect(screen.getByText('Con muốn nói')).toBeInTheDocument();
    expect(screen.getByText('Con tìm hình')).toBeInTheDocument();
    expect(screen.getByText('Con vận động')).toBeInTheDocument();
    expect(screen.getByText('Con tự làm')).toBeInTheDocument();
    expect(screen.getByText('Chơi cùng nhau')).toBeInTheDocument();
  });

  it('preserves turn-taking state across mid-session switch between Child Mode and Parent Mode with Chơi tiếp', () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: /Góc của con/i }));
    fireEvent.click(screen.getByRole('button', { name: /Chọn trò khác/i }));
    fireEvent.click(screen.getByRole('button', { name: /Chơi cùng nhau/i }));
    fireEvent.click(screen.getByRole('button', { name: /Chơi ngay: Chơi bóng/i }));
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
    const { unmount } = render(<App />);
    enterParentModeFromGate();

    // Schedule Cất giày khi về nhà into today
    fireEvent.click(screen.getByRole('button', { name: /^Lịch tập$/i }));
    fireEvent.change(screen.getByLabelText(/Chọn bài thực hành cho hôm nay/i), {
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
    fireEvent.click(screen.getByRole('button', { name: /Ghi nhận & kết thúc buổi/i }));
    fireEvent.click(screen.getByRole('button', { name: /Về Góc của con/i }));

    // Switch back to Parent Mode -> confirm pending session
    fireEvent.click(screen.getByRole('button', { name: /Dành cho bố mẹ/i }));
    fireEvent.click(screen.getByRole('button', { name: /^Mở$/i }));

    const pendingSection = screen.getByRole('region', { name: /Buổi chờ ghi nhận/i });
    expect(within(pendingSection).getByText(/Cất giày khi về nhà/i)).toBeInTheDocument();

    // Before parent confirms, Tiến bộ should still have 0 logs
    fireEvent.click(screen.getByRole('button', { name: /^Tiến bộ$/i }));
    expect(screen.getByText(/Chưa có buổi thực hành nào được lưu/i)).toBeInTheDocument();

    // Return to Đánh giá tab, open pending session, confirm levels, save twice
    fireEvent.click(screen.getByRole('button', { name: /^Đánh giá$/i }));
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

  it('keeps Parent Mode free of Bắt đầu cùng con in Đánh giá, Học liệu, and Lịch tập; launches Con muốn chơi gì? from Child Mode, deduplicates double save, and persists across reload and timetable regeneration', () => {
    const { unmount } = render(<App />);
    enterParentModeFromGate();

    expect(screen.queryByRole('button', { name: /Bắt đầu cùng con/i })).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /^Học liệu$/i }));
    expect(screen.queryByRole('button', { name: /Bắt đầu cùng con/i })).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /^Lịch tập$/i }));
    expect(screen.queryByRole('button', { name: /Bắt đầu cùng con/i })).not.toBeInTheDocument();

    // Switch to Child Mode to play interactive Con muốn chơi gì? (on-screen + off-screen)
    fireEvent.click(screen.getByRole('button', { name: /Sang Góc của con/i }));
    const interactiveSection = screen.getByRole('region', { name: /Chơi tương tác cùng bố mẹ/i });
    fireEvent.click(
      within(interactiveSection).getByRole('button', {
        name: /Chơi tương tác: Chọn đồ chơi/i,
      })
    );
    fireEvent.click(screen.getByRole('button', { name: /^Bắt đầu$/i }));
    fireEvent.click(screen.getByRole('button', { name: /^Ô tô/i }));
    fireEvent.click(screen.getByRole('button', { name: /Xong lượt chơi/i }));
    fireEvent.click(screen.getByRole('button', { name: /Về Góc của con/i }));

    fireEvent.click(
      within(screen.getByRole('region', { name: /Chơi tương tác cùng bố mẹ/i })).getByRole(
        'button',
        { name: /Chơi tương tác: Chọn đồ chơi/i }
      )
    );
    fireEvent.click(screen.getByRole('button', { name: /^Bắt đầu$/i }));
    fireEvent.click(screen.getByRole('button', { name: /Con chỉ \/ nói ngoài màn hình/i }));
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
      const { unmount } = render(<App />);
      enterParentModeFromGate();

      // Parent configures Vẽ tranh = 3 stars / 1 min, Nghe nhạc = unlocked (Mở tự do), and tops up 5 demo stars
      fireEvent.click(screen.getByRole('button', { name: /Quản lý giờ giải trí/i }));
      fireEvent.change(screen.getByLabelText(/Số phút mỗi lượt Vẽ tranh/i), {
        target: { value: '1' },
      });
      fireEvent.click(screen.getByRole('button', { name: /Lưu cấu hình Vẽ tranh/i }));

      fireEvent.click(screen.getByRole('checkbox', { name: /Khóa bằng sao Nghe nhạc/i }));
      fireEvent.click(screen.getByRole('button', { name: /Lưu cấu hình Nghe nhạc/i }));

      fireEvent.click(screen.getByRole('button', { name: /Nạp 5 sao demo/i }));
      expect(screen.getAllByText(/5 sao/i).length).toBeGreaterThanOrEqual(1);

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
      const { unmount } = render(<App />);
      enterParentModeFromGate();

      fireEvent.click(screen.getByRole('button', { name: /Quản lý giờ giải trí/i }));
      fireEvent.change(screen.getByLabelText(/Số phút mỗi lượt Vẽ tranh/i), {
        target: { value: '1' },
      });
      fireEvent.click(screen.getByRole('button', { name: /Lưu cấu hình Vẽ tranh/i }));
      fireEvent.click(screen.getByRole('button', { name: /Nạp 5 sao demo/i }));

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

    it('shows 00:30 and 00:10 pre-expiry warnings during 1-minute drawing, persists shown milestones across reload, and preserves drawing at 00:00', () => {
      const { unmount } = render(<App />);
      enterParentModeFromGate();

      fireEvent.click(screen.getByRole('button', { name: /Quản lý giờ giải trí/i }));
      fireEvent.change(screen.getByLabelText(/Số phút mỗi lượt Vẽ tranh/i), {
        target: { value: '1' },
      });
      fireEvent.click(screen.getByRole('button', { name: /Lưu cấu hình Vẽ tranh/i }));
      fireEvent.click(screen.getByRole('button', { name: /Nạp 5 sao demo/i }));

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

  describe('Star Rewards End-to-End Acceptance', () => {
    beforeEach(() => {
      vi.useFakeTimers();
      vi.setSystemTime(new Date('2026-11-27T14:00:00.000Z'));
    });

    afterEach(() => {
      vi.useRealTimers();
    });

    it('runs full 1-minute drawing reward cycle: cancel -> redeem -> leave & resume at 00:40 -> reload -> expire at 00:00 -> need 1 more star, plus free mode & 2-tab dedup', () => {
      const { unmount } = render(<App />);
      enterParentModeFromGate();

      // Parent configures Vẽ tranh = 3 stars / 1 min, Nghe nhạc = unlocked (Mở tự do), and tops up 5 demo stars
      fireEvent.click(screen.getByRole('button', { name: /Quản lý giờ giải trí/i }));
      fireEvent.change(screen.getByLabelText(/Số phút mỗi lượt Vẽ tranh/i), {
        target: { value: '1' },
      });
      fireEvent.click(screen.getByRole('button', { name: /Lưu cấu hình Vẽ tranh/i }));

      fireEvent.click(screen.getByRole('checkbox', { name: /Khóa bằng sao Nghe nhạc/i }));
      fireEvent.click(screen.getByRole('button', { name: /Lưu cấu hình Nghe nhạc/i }));

      fireEvent.click(screen.getByRole('button', { name: /Nạp 5 sao demo/i }));
      expect(screen.getAllByText(/5 sao/i).length).toBeGreaterThanOrEqual(1);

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
    render(<App />);
    enterParentModeFromGate();

    expect(
      screen.queryByRole('heading', { name: /Chọn hoạt động tương tác cùng con/i })
    ).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Sang Góc của con/i }));

    // Child Mode shows Chơi tương tác cùng bố mẹ section with group filters and newly added interactive activities
    const interactiveSection = screen.getByRole('region', { name: /Chơi tương tác cùng bố mẹ/i });
    expect(
      within(interactiveSection).getByRole('button', {
        name: /Chơi tương tác: Chào bố mẹ/i,
      })
    ).toBeInTheDocument();

    // Play an interactive parent-child activity from Child Mode
    fireEvent.click(
      within(interactiveSection).getByRole('button', { name: /Chơi tương tác: Chào bố mẹ/i })
    );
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

    // Open Tiến bộ -> compact journal -> switch to dedicated Journal page -> back to Tiến bộ
    fireEvent.click(screen.getByRole('button', { name: /^Tiến bộ$/i }));
    fireEvent.click(screen.getByRole('button', { name: /Xem trang Nhật ký \(1 buổi\)/i }));
    expect(
      screen.getByRole('region', { name: /Trang Nhật ký thực hành tại nhà/i })
    ).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Quay lại Tiến bộ/i }));
    expect(screen.getByLabelText(/Đánh giá tiến bộ và báo cáo tổng quan/i)).toBeInTheDocument();
  });

  it('supports drag-and-drop timetable rescheduling, pace adaptation, and renders today visual schedule in Child Mode', () => {
    render(<App />);
    enterParentModeFromGate();

    fireEvent.click(screen.getByRole('button', { name: /Lịch tập/i }));
    expect(screen.getByText(/Nếp sinh hoạt lặp đều mỗi ngày/i)).toBeInTheDocument();
    expect(screen.getByText(/^Hôm nay$/i)).toBeInTheDocument();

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

    // Trigger Còn khó khăn -> adapts schedule & announces banner
    fireEvent.click(screen.getByRole('button', { name: /Còn khó khăn/i }));
    expect(screen.getByRole('status')).toHaveTextContent(/Tự điều chỉnh nhịp tuần 1/i);

    // Switch to Child Mode -> see Sáng → Chiều → Tối visual schedule
    fireEvent.click(screen.getByRole('button', { name: /Sang Góc của con/i }));
    const childSchedule = screen.getByRole('region', { name: /Lịch trình hôm nay của con/i });
    expect(within(childSchedule).getByText(/Buổi Sáng/i)).toBeInTheDocument();
    expect(within(childSchedule).getByText(/Buổi Chiều/i)).toBeInTheDocument();
    expect(within(childSchedule).getByText(/Buổi Tối/i)).toBeInTheDocument();
  });

  it('preserves completed week-1 progress when switching roadmap duration (1 tháng -> 2 tháng -> 1 tuần) and updates Tiến bộ across Theo Tuần / Theo Tháng / Theo Năm', () => {
    render(<App />);
    enterParentModeFromGate();

    fireEvent.click(screen.getByRole('button', { name: /^Lịch tập$/i }));
    fireEvent.click(screen.getByRole('button', { name: /Hoàn thành mẫu tuần 1/i }));

    // Switch duration to 2 tháng -> completed tasks in week 1 remain preserved
    fireEvent.click(screen.getByRole('button', { name: '2 tháng' }));
    expect(screen.getByText(/4\/32 buổi/i)).toBeInTheDocument();

    // Verify Theo Tuần stays 100% (4/4 week-1 sessions), while Theo Tháng shows 25% and Theo Năm shows 8%
    fireEvent.click(screen.getByRole('button', { name: /^Tiến bộ$/i }));
    expect(screen.getByText('100%')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Theo Tháng' }));
    expect(screen.getByText('25%')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Theo Năm' }));
    expect(screen.getByText('8%')).toBeInTheDocument();

    // Switch back to 1 tuần -> week 1 progress (4/4 buổi) still intact
    fireEvent.click(screen.getByRole('button', { name: /^Lịch tập$/i }));
    fireEvent.click(screen.getByRole('button', { name: '1 tuần' }));
    expect(screen.getByText(/4\/4 buổi/i)).toBeInTheDocument();
  });
});
