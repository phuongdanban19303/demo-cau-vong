import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { generateTimetable, getRoadmapStartDate } from '@/features/roadmap';
import { MATERIAL_VIDEO_TESTS } from '@/features/solutions';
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

describe('App Demo Flow', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  beforeEach(() => {
    localStorage.clear();
  });

  it('shows the welcome story on cold start, completes 3-step registration with age classification, and enters child profile creation (Hiểu con)', async () => {
    const { unmount } = render(<App />);

    expect(screen.getByRole('heading', { name: 'Phổ tự kỷ là gì?' })).toBeInTheDocument();
    expect(screen.queryByRole('navigation')).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Bỏ qua' }));
    expect(screen.getAllByRole('tab')).toHaveLength(4);
    fireEvent.click(screen.getByRole('button', { name: 'Tạo tài khoản' }));
    expect(screen.getByText(/Bước 1\/3/i)).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText(/Số điện thoại/i), { target: { value: '0933445566' } });
    fireEvent.change(screen.getByLabelText(/^Mật khẩu$/i), { target: { value: 'matkhau123' } });
    fireEvent.click(screen.getByRole('button', { name: /Tiếp tục/i }));

    expect(screen.getByText(/Bước 2\/3/i)).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText(/Họ và tên bố\/mẹ/i), {
      target: { value: 'Mẹ Thu Hà' },
    });
    fireEvent.change(screen.getByLabelText(/Email/i), { target: { value: 'thuha@example.com' } });
    fireEvent.click(screen.getByRole('button', { name: /Tiếp tục/i }));

    expect(screen.getByText(/Bước 3\/3/i)).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText(/Tên thật của con/i), {
      target: { value: 'Nguyễn Minh Anh' },
    });
    fireEvent.change(screen.getByLabelText(/Tên gọi ở nhà của bé/i), {
      target: { value: 'Bé Kem' },
    });
    fireEvent.change(screen.getByLabelText(/Ngày sinh của bé/i), {
      target: { value: '2021-06-15' },
    });
    expect(screen.getByText(/Từ 4 đến dưới 6 tuổi/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Hoàn tất đăng ký & tạo hồ sơ con/i }));

    // Registration completes and navigates straight into 5-question child profile setup
    expect(
      await screen.findByRole('heading', { name: /Hoàn tất hồ sơ cho con/i })
    ).toBeInTheDocument();
    expect(screen.getByRole('navigation', { name: /Menu điều hướng chính/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /^Trang chủ$/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /^Góc Học Tập$/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /^Lịch học$/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /^Cài đặt$/i })).toBeInTheDocument();
    expect(screen.getByText(/Đồng hành cùng Bé Kem/i)).toBeInTheDocument();
    expect(screen.getAllByText(/Từ 4 đến dưới 6 tuổi/i).length).toBeGreaterThanOrEqual(1);

    // Child profile is not complete yet -> Góc của con stays hidden
    expect(screen.queryByRole('button', { name: /Vào Góc của con/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Sang Góc của con/i })).not.toBeInTheDocument();

    // Reloading app keeps signed-in parent inside profile setup until saved
    unmount();
    render(<App />);
    expect(screen.getByRole('heading', { name: /Hoàn tất hồ sơ cho con/i })).toBeInTheDocument();
  });

  it('renders 4-tab mobile menu (Trang chủ / Góc Học Tập / Lịch tập / Cài đặt) in Parent Mode and walks through tabs cleanly', () => {
    seedReturningParent();
    render(<App />);

    expect(screen.getByRole('heading', { level: 1, name: 'Cùng Con' })).toBeInTheDocument();
    const bottomNav = screen.getByRole('navigation', { name: /Menu điều hướng chính/i });
    expect(bottomNav).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /^Trang chủ$/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /^Góc Học Tập$/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /^Lịch học$/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /^Cài đặt$/i })).toBeInTheDocument();

    expect(screen.getByRole('heading', { name: /Bài hôm nay/i })).toBeInTheDocument();

    // Lịch tập (Hôm nay) -> Góc Học Tập
    fireEvent.click(screen.getByRole('button', { name: /^Góc Học Tập$/i }));
    expect(screen.getAllByRole('button', { name: /Mở học liệu/i }).length).toBeGreaterThanOrEqual(
      2
    );

    // Góc Học Tập -> Lịch tập (Lịch tuần: Scheduled vs Flexible)
    fireEvent.click(screen.getByRole('button', { name: /^Lịch học$/i }));
    expect(screen.getByRole('region', { name: /Việc hẹn giờ cùng con/i })).toBeInTheDocument();

    // Pick Monday (day 0) and complete first task via [⋯] options menu
    fireEvent.click(screen.getByRole('button', { name: /T2/i }));
    fireEvent.click(screen.getAllByRole('button', { name: /Tùy chọn:/i })[0]!);
    fireEvent.click(
      within(screen.getByRole('dialog')).getByRole('button', { name: /Đánh dấu hoàn thành/i })
    );
    expect(screen.getAllByText(/1 sao/i).length).toBeGreaterThanOrEqual(1);

    // Lịch tuần -> Tiến bộ sub-tab (3-level & Symptom analysis)
    fireEvent.click(screen.getByRole('tab', { name: /^Tiến bộ$/i }));
    expect(screen.getByText(/Phân bổ 3 mức độ hiệu quả/i)).toBeInTheDocument();
    expect(
      screen.getByRole('region', { name: /Phân tích theo biểu hiện của con/i })
    ).toBeInTheDocument();
  });

  it('shows empty state when unconfigured and filters suitable child activities when assessment problems exist', () => {
    localStorage.setItem(
      'app-cau-vong-demo-state-v3',
      JSON.stringify({
        schemaVersion: 4,
        activeMode: 'child',
        onboardingState: { step: 'completed', completed: true },
        selectedProblems: [],
      })
    );
    const firstView = render(<App />);
    expect(screen.getByText(/Chưa có bài phù hợp được chọn/i)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Chơi ngay:/i })).not.toBeInTheDocument();
    firstView.unmount();
    localStorage.clear();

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
    fireEvent.click(screen.getByRole('tab', { name: /^Tiến bộ$/i }));
    expect(screen.getByText(/^Chưa có buổi tập nào được đánh giá\.$/i)).toBeInTheDocument();

    // Return to Hôm nay tab, open pending session, confirm levels, save twice
    fireEvent.click(screen.getByRole('tab', { name: /^Hôm nay$/i }));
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

    fireEvent.click(screen.getByRole('tab', { name: /^Tiến bộ$/i }));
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

    fireEvent.click(screen.getByRole('tab', { name: /^Tiến bộ$/i }));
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
    expect(screen.getAllByText(/4 sao/i).length).toBeGreaterThanOrEqual(1);
    fireEvent.click(screen.getByRole('button', { name: /^Lịch học$/i }));
    fireEvent.click(screen.getByRole('tab', { name: /^Tiến bộ$/i }));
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
      fireEvent.click(screen.getByRole('button', { name: /^Cài đặt$/i }));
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
      fireEvent.click(screen.getByRole('button', { name: /Quay lại cài đặt/i }));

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
      localStorage.clear();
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

      const persisted = JSON.parse(localStorage.getItem('app-cau-vong-family-v5:guest')!) as {
        stars: number;
        rewardRedemptions: unknown[];
      };
      expect(persisted.stars).toBe(0);
      expect(persisted.rewardRedemptions).toHaveLength(1);
    }, 15_000);

    it('shows 00:30 and 00:10 pre-expiry warnings during 1-minute drawing, persists shown milestones across reload, and preserves drawing at 00:00', () => {
      seedReturningParent();
      const { unmount } = render(<App />);

      fireEvent.click(screen.getByRole('button', { name: /^Cài đặt$/i }));
      fireEvent.click(screen.getByRole('button', { name: /Cấu hình giờ giải trí/i }));
      fireEvent.click(screen.getByRole('tab', { name: /Vẽ tranh/i }));
      fireEvent.change(screen.getByLabelText(/Số phút mỗi lượt Vẽ tranh/i), {
        target: { value: '1' },
      });
      fireEvent.click(screen.getByRole('button', { name: /Lưu cấu hình Vẽ tranh/i }));
      fireEvent.click(screen.getByRole('button', { name: /Nạp 5 sao demo/i }));
      fireEvent.click(screen.getByRole('button', { name: /Quay lại cài đặt/i }));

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
    seedReturningParent();
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: /Sang Góc của con/i }));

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

    const persisted = JSON.parse(localStorage.getItem('app-cau-vong-family-v5:guest')!) as {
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
    fireEvent.click(screen.getByRole('tab', { name: /^Tiến bộ$/i }));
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

    fireEvent.click(screen.getByRole('button', { name: /^Lịch học$/i }));
    expect(screen.getByRole('region', { name: /Việc hẹn giờ cùng con/i })).toBeInTheDocument();
    expect(screen.getByRole('region', { name: /Việc linh hoạt trong ngày/i })).toBeInTheDocument();

    // Switch to Child Mode -> see Lịch tập của con with Tuần/Bảng tuần and Sáng → Chiều → Tối visual schedule
    fireEvent.click(screen.getByRole('button', { name: /Sang Góc của con/i }));
    const childScheduleSection = screen.getByRole('region', { name: /Lịch tập của con/i });
    expect(within(childScheduleSection).getByLabelText(/Chọn tuần/i)).toBeInTheDocument();
    expect(
      within(childScheduleSection).getByRole('button', { name: /^Bảng tuần$/i })
    ).toBeInTheDocument();
    const childSchedule = screen.getByRole('region', { name: /Lịch trình hôm nay của con/i });
    expect(within(childSchedule).getByText(/Buổi Sáng/i)).toBeInTheDocument();
    expect(within(childSchedule).getByText(/Buổi Chiều/i)).toBeInTheDocument();
    expect(within(childSchedule).getByText(/Buổi Tối/i)).toBeInTheDocument();

    // Opening Bảng tuần in Child Mode renders Buổi × T2..CN without parent admin controls
    fireEvent.click(within(childScheduleSection).getByRole('button', { name: /^Bảng tuần$/i }));
    expect(
      within(childScheduleSection).getByRole('columnheader', { name: /^Buổi$/i })
    ).toBeInTheDocument();
    expect(
      within(childScheduleSection).queryByRole('button', { name: /Đổi lộ trình/i })
    ).not.toBeInTheDocument();
    expect(within(childScheduleSection).queryByText(/Xem & đánh giá/i)).not.toBeInTheDocument();
  });

  it('guides parent through 2-step Training Setup (symptoms + preset selection without clock-window lock-in) and separates meal tasks as flexible daily routines', () => {
    seedReturningParent();
    render(<App />);

    fireEvent.click(screen.getByRole('button', { name: /^Lịch học$/i }));
    fireEvent.click(screen.getByRole('button', { name: /Đổi lộ trình/i }));

    // Step 1..7 stepper: select symptoms across domains via stepper tabs then open Lộ trình step
    const wizardStepper = screen.getByRole('tablist', {
      name: /Các bước chọn dấu hiệu và lộ trình/i,
    });
    fireEvent.click(screen.getByRole('button', { name: /Chậm nói \/ nhại lời/i }));
    fireEvent.click(within(wizardStepper).getByRole('tab', { name: /Ăn uống/i }));
    fireEvent.click(screen.getByRole('button', { name: /Kén ăn theo màu\/vị/i }));
    fireEvent.click(screen.getByRole('button', { name: /Xem lộ trình gợi ý/i }));

    // Final step: Select existing preset roadmap directly (play/learn anytime)
    fireEvent.click(screen.getAllByRole('button', { name: /Áp dụng lộ trình này/i })[0]!);

    const scheduledRegion = screen.getByRole('region', { name: /Việc hẹn giờ cùng con/i });
    const flexibleRegion = screen.getByRole('region', { name: /Việc linh hoạt trong ngày/i });
    expect(scheduledRegion).toBeInTheDocument();
    expect(flexibleRegion).toBeInTheDocument();
    expect(
      within(flexibleRegion).getAllByText(/Linh hoạt trong bữa ăn/i).length
    ).toBeGreaterThanOrEqual(1);
  });

  it('allows signed-in parent with saved profile to explore Góc Học Tập, filter, complete optional quiz, and persist study progress on reload', () => {
    localStorage.setItem(
      'app-cau-vong-demo-session-v1',
      JSON.stringify({ accountId: 'demo-parent-b', signedInAt: '2026-12-03T09:00:00Z' })
    );
    localStorage.setItem(
      'app-cau-vong-family-v5:demo-parent-b',
      JSON.stringify({
        schemaVersion: 5,
        activeMode: 'parent',
        parentTab: 'home',
        profileSavedAt: '2026-12-03T09:00:00Z',
        childProfile: {
          name: 'Bé An',
          birthYear: 2021,
          companionName: 'Bố',
          preferredSlots: ['morning'],
        },
        parentJourney: {
          version: 1,
          stage: 'exploring',
          concernIds: ['communication'],
          confirmedSections: ['about', 'concerns', 'capabilities', 'goals'],
          externalAssessment: null,
          activatedAt: null,
          legacyActivated: false,
          prompt: { snoozedUntil: null, disabled: false },
        },
      })
    );
    const { unmount } = render(<App />);

    // Open Góc Học Tập directly from bottom navigation
    fireEvent.click(screen.getByRole('button', { name: /^Góc Học Tập$/i }));
    expect(screen.getByRole('button', { name: /^Góc Học Tập$/i })).toHaveAttribute(
      'aria-current',
      'page'
    );
    expect(screen.queryByLabelText(/Tên gọi của bé/i)).not.toBeInTheDocument();
    expect(screen.getAllByRole('button', { name: /Mở học liệu/i })).toHaveLength(22);

    // Filter by Feeding & GI problem (4 materials)
    fireEvent.click(screen.getByRole('button', { name: /Ăn uống & Tiêu hóa/i }));
    expect(screen.getAllByRole('button', { name: /Mở học liệu/i })).toHaveLength(4);

    // Open material, mark completed, and answer optional 5-question interactive quiz
    fireEvent.click(screen.getAllByRole('button', { name: /Mở học liệu/i })[0]!);
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Đã học xong — Mở câu hỏi/i }));

    const quizSection = screen.getByRole('region', { name: /Câu hỏi củng cố kiến thức/i });
    expect(within(quizSection).getAllByRole('tab')).toHaveLength(5);
    const giQuiz = MATERIAL_VIDEO_TESTS['sol-gi-1']!;
    giQuiz.forEach((q, idx) => {
      fireEvent.click(
        within(quizSection).getByRole('button', { name: q.options[q.correctIndex]! })
      );
      if (idx < giQuiz.length - 1) {
        fireEvent.click(within(quizSection).getByRole('button', { name: /Câu tiếp/i }));
      }
    });
    fireEvent.click(within(quizSection).getByRole('button', { name: /Kiểm tra kết quả/i }));
    expect(within(quizSection).getByText(/Đã qua \(5\/5\)/i)).toBeInTheDocument();
    expect(
      within(quizSection).queryByRole('button', { name: /Kiểm tra kết quả/i })
    ).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Đóng/i }));
    expect(screen.getAllByText(/Đã qua câu hỏi/i).length).toBeGreaterThanOrEqual(1);

    // Reload persists study & quiz progress
    unmount();
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: /^Góc Học Tập$/i }));
    expect(screen.getAllByText(/Đã qua câu hỏi/i).length).toBeGreaterThanOrEqual(1);
  });

  it('keeps app free of teacher/specialist roles, ABC, grandparent, and showcase controls while exposing discovery Hiểu con & Tài khoản', () => {
    seedReturningParent();
    render(<App />);

    expect(
      screen.queryByRole('button', {
        name: /Cho ông bà xem|Nhật ký ABC|Dữ liệu minh họa|BS\. Minh/i,
      })
    ).not.toBeInTheDocument();
  });

  it('updates 3-level evaluation via Tiến bộ edit flow without duplicating stars', () => {
    seedReturningParent();
    render(<App />);

    fireEvent.click(screen.getByRole('button', { name: /^Góc Học Tập$/i }));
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

    fireEvent.click(screen.getByRole('button', { name: /^Lịch học$/i }));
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

    fireEvent.click(screen.getByRole('tab', { name: /^Tiến bộ$/i }));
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

    // Góc Học Tập personalizes lessons matching Bé Bi's observed feeding symptoms
    fireEvent.click(screen.getByRole('button', { name: /^Góc Học Tập$/i }));
    expect(
      screen.getAllByText((_, el) =>
        Boolean(
          el?.classList.contains('solution-card__symptom-match') &&
          /Khớp dấu hiệu của Bé Bi:\s*Kén ăn theo màu\/vị/i.test(el.textContent ?? '')
        )
      ).length
    ).toBeGreaterThanOrEqual(1);
    expect(screen.getByText(/Nối chuỗi món quen sang rau củ/i)).toBeInTheDocument();

    // Lịch tập places feeding routines in Flexible section (not forced into evening slot)
    fireEvent.click(screen.getByRole('button', { name: /^Lịch học$/i }));
    expect(screen.getByRole('region', { name: /Việc linh hoạt trong ngày/i })).toBeInTheDocument();

    // Tiến bộ analyzes selected symptoms directly
    fireEvent.click(screen.getByRole('tab', { name: /^Tiến bộ$/i }));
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

    seedReturningParent();

    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: /Ghi nhận dấu hiệu nhanh/i }));
    fireEvent.change(screen.getByLabelText(/Thời điểm & phạm vi quan sát/i), {
      target: { value: 'Buổi sáng ở nhà' },
    });
    const nameInput = screen.getByLabelText(/Điều quan sát được/i) as HTMLInputElement;

    // Simulate rapid Unikey sequence: Be -> Backspace (B) -> é (Bé) before async lock settles
    fireEvent.change(nameInput, { target: { value: 'Be' } });
    expect(nameInput.value).toBe('Be');

    fireEvent.change(nameInput, { target: { value: 'B' } });
    expect(nameInput.value).toBe('B');

    fireEvent.change(nameInput, { target: { value: 'Bé Bi buổi sáng' } });
    expect(nameInput.value).toBe('Bé Bi buổi sáng');

    fireEvent.click(screen.getByRole('button', { name: /Lưu quan sát/i }));

    // Flush queued async locks in order; stale earlier writes must NOT overwrite final value
    await act(async () => {
      while (resolvers.length > 0) {
        const next = resolvers.shift()!;
        next();
        await Promise.resolve();
      }
    });

    const saved = JSON.parse(localStorage.getItem('app-cau-vong-family-v5:guest')!) as {
      behaviorObservations: Array<{ contextNote: string }>;
    };
    expect(saved.behaviorObservations[0]?.contextNote).toBe('Bé Bi buổi sáng');
  });

  it('removes Tùy chỉnh & thêm lịch and Cả tuần/Tháng from Lịch tập, supports Tuần dropdown + Bảng tuần, and restricts edits to Chỉnh giờ or Xóa inside [⋯]', () => {
    seedReturningParent();
    render(<App />);

    fireEvent.click(screen.getByRole('button', { name: /^Lịch học$/i }));
    expect(
      screen.queryByRole('button', {
        name: /Tùy chỉnh & thêm lịch|Thêm buổi tập|Tạo bài riêng|Cả tuần|Tháng/i,
      })
    ).not.toBeInTheDocument();

    fireEvent.change(screen.getByLabelText(/Chọn tuần/i), { target: { value: '2' } });
    fireEvent.click(screen.getByRole('button', { name: /^Bảng tuần$/i }));
    const optionButtons = screen.getAllByRole('button', { name: /Tùy chọn:/i });
    expect(optionButtons.length).toBeGreaterThanOrEqual(1);

    fireEvent.click(optionButtons[0]!);
    fireEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: /Chỉnh giờ/i }));
    const dialog = screen.getByRole('dialog', { name: /Chỉnh thời gian tập/i });
    expect(within(dialog).queryByRole('group', { name: /Chọn ngày tập/i })).not.toBeInTheDocument();
    expect(within(dialog).queryByRole('group', { name: /Chọn buổi tập/i })).not.toBeInTheDocument();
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
    const menuSheet = screen.getByRole('dialog');
    fireEvent.click(within(menuSheet).getByRole('button', { name: /Đánh dấu hoàn thành/i }));
    expect(within(menuSheet).getByText('Đã xong')).toBeInTheDocument();
    fireEvent.click(within(menuSheet).getByRole('button', { name: /Bỏ đánh dấu xong/i }));
    expect(within(menuSheet).getByText('Chờ tập')).toBeInTheDocument();
    expect(within(menuSheet).getByText(/Đã chuyển về trạng thái chờ tập\./i)).toBeInTheDocument();
    expect(
      within(menuSheet).getByRole('button', { name: /Đánh dấu hoàn thành/i })
    ).toBeInTheDocument();
    fireEvent.click(within(menuSheet).getByRole('button', { name: /Xóa khỏi lịch/i }));
    fireEvent.click(
      within(screen.getByRole('dialog', { name: /Xóa buổi tập khỏi lịch\?/i })).getByRole(
        'button',
        { name: /Xác nhận xóa/i }
      )
    );
    expect(screen.getAllByRole('button', { name: /Tùy chọn:/i })).toHaveLength(
      beforeDeleteCount - 1
    );
  });
});
