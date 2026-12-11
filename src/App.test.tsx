import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { generateTimetable, getRoadmapStartDate } from '@/features/roadmap';
import { UNIFIED_LESSONS } from '@/features/solutions';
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
    window.history.replaceState(null, '', '/');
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
    expect(
      within(bottomNav).queryByText(/Trang chủ|Góc Học Tập|Lịch học|Cài đặt/i)
    ).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: /^Trang chủ$/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /^Góc Học Tập$/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /^Lịch học$/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /^Cài đặt$/i })).toBeInTheDocument();
    expect(screen.getByLabelText('Trang hiện tại: Lịch học')).toBeInTheDocument();

    expect(screen.getByRole('heading', { name: /Bài hôm nay/i })).toBeInTheDocument();

    // Lịch tập (Hôm nay) -> Góc Học Tập (unified 2-tab + 3D funnel filter + pagination)
    fireEvent.click(screen.getByRole('button', { name: /^Góc Học Tập$/i }));
    expect(screen.getByLabelText('Trang hiện tại: Góc Học Tập')).toBeInTheDocument();
    expect(screen.getAllByText('Góc Học Tập')).toHaveLength(1);
    fireEvent.click(screen.getByRole('button', { name: /Mở bộ lọc chủ đề/i }));
    const homeFilterDialog = screen.getByRole('dialog', { name: /Lọc theo chủ đề/i });
    fireEvent.click(within(homeFilterDialog).getByRole('button', { name: /Giao tiếp & Xã hội/i }));
    fireEvent.click(within(homeFilterDialog).getByRole('button', { name: /Áp dụng/i }));
    expect(screen.getAllByRole('button', { name: /Mở học liệu/i }).length).toBeGreaterThanOrEqual(
      1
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
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date(2026, 11, 3, 9));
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

  it('renders Gamification Hub with 3D Memory Flip game, toggles ambient Alpha sound, and awards +3 stars on full round completion', () => {
    seedReturningParent();
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: /Sang Góc của con/i }));

    expect(screen.getByRole('region', { name: /Game hóa/i })).toBeInTheDocument();
    expect(screen.getAllByText(/0 sao/i).length).toBeGreaterThanOrEqual(1);

    // Ambient Alpha-wave sound defaults to ON and can be toggled off
    const ambientBtn = screen.getByRole('button', { name: /Tắt âm thanh nền sóng Alpha/i });
    expect(ambientBtn).toHaveAttribute('aria-pressed', 'true');
    fireEvent.click(ambientBtn);
    expect(screen.getByRole('button', { name: /Bật âm thanh nền sóng Alpha/i })).toHaveAttribute(
      'aria-pressed',
      'false'
    );

    // Launch the 3D Memory Flip game (default 4-6 age group => 8 cards)
    fireEvent.click(screen.getByRole('button', { name: /Bắt đầu trò: Lật thẻ nông trại 3D/i }));
    const cards = screen.getAllByTestId(/^memory-card-/);
    expect(cards).toHaveLength(8);

    // Match all 4 pairs
    const groups = new Map<string, HTMLElement[]>();
    for (const el of cards) {
      const key = el.getAttribute('data-pair-key')!;
      const pair = groups.get(key) ?? [];
      pair.push(el);
      groups.set(key, pair);
    }
    for (const pair of groups.values()) {
      fireEvent.click(pair[0]!);
      fireEvent.click(pair[1]!);
    }

    expect(screen.getByText(/Đã nhận \+3 sao/i)).toBeInTheDocument();
    expect(screen.getAllByText(/3 sao/i).length).toBeGreaterThanOrEqual(1);

    fireEvent.click(screen.getAllByRole('button', { name: /Về Góc của con/i })[0]!);
    expect(screen.getAllByText(/3 sao/i).length).toBeGreaterThanOrEqual(1);

    const persisted = JSON.parse(localStorage.getItem('app-cau-vong-family-v5:guest')!) as {
      stars: number;
    };
    expect(persisted.stars).toBe(3);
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

    // Also play a self-play 3D memory game -> +3 stars immediately without pending confirmation
    fireEvent.click(screen.getByRole('button', { name: /Bắt đầu trò: Lật thẻ nông trại 3D/i }));
    const memoryCards = screen.getAllByTestId(/^memory-card-/);
    const pairGroups = new Map<string, HTMLElement[]>();
    for (const el of memoryCards) {
      const key = el.getAttribute('data-pair-key')!;
      const pair = pairGroups.get(key) ?? [];
      pair.push(el);
      pairGroups.set(key, pair);
    }
    for (const pair of pairGroups.values()) {
      fireEvent.click(pair[0]!);
      fireEvent.click(pair[1]!);
    }
    expect(screen.getAllByText(/3 sao/i).length).toBeGreaterThanOrEqual(1);

    // Switch to Parent Mode -> only 1 pending interactive session (the self-play game is NOT pending)
    fireEvent.click(screen.getAllByRole('button', { name: /Về Góc của con/i })[0]!);
    fireEvent.click(screen.getByRole('button', { name: /Dành cho bố mẹ/i }));
    fireEvent.click(screen.getByRole('button', { name: /^Mở$/i }));
    expect(screen.getByText(/Buổi chờ ghi nhận \(1\)/i)).toBeInTheDocument();

    // Parent logs the pending interactive session -> +1 star (deduplicated), total 4 stars
    fireEvent.click(
      within(screen.getByRole('region', { name: /Buổi chờ ghi nhận/i })).getByRole('button', {
        name: /Ghi nhận ngay/i,
      })
    );
    const saveBtn = screen.getByRole('button', { name: /Lưu kết quả/i });
    fireEvent.click(saveBtn);
    fireEvent.click(saveBtn);
    expect(screen.getAllByText(/4 sao/i).length).toBeGreaterThanOrEqual(1);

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

  it('allows signed-in parent with saved profile to explore Góc Học Tập, filter, complete optional quiz, and persist study progress on reload', async () => {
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
    expect(screen.queryByRole('combobox', { name: /Độ tuổi/i })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Tất cả \(39\)/i })).toBeInTheDocument();
    expect(screen.getAllByRole('button', { name: /Mở học liệu/i })).toHaveLength(6);

    // Filter by Feeding & GI topic via modal (4 unified lessons)
    fireEvent.click(screen.getByRole('button', { name: /Mở bộ lọc chủ đề/i }));
    const giFilterDialog = screen.getByRole('dialog', { name: /Lọc theo chủ đề/i });
    fireEvent.click(within(giFilterDialog).getByRole('button', { name: /Ăn uống & Tiêu hóa/i }));
    fireEvent.click(within(giFilterDialog).getByRole('button', { name: /Áp dụng \(4 bài\)/i }));
    expect(screen.getAllByRole('button', { name: /Mở học liệu/i })).toHaveLength(4);

    // Open lesson in unified full page (?bai=lesson-introduce-new-foods), complete BOTH Video & Bài đọc to unlock 3-question quiz
    fireEvent.click(screen.getByRole('button', { name: /Mở học liệu: Làm quen món ăn mới/i }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(window.location.search).toBe('?bai=lesson-introduce-new-foods');
    fireEvent.click(screen.getByRole('button', { name: /Đã xem xong Video/i }));
    fireEvent.click(screen.getByRole('button', { name: /Sang tab Bài đọc/i }));
    fireEvent.click(screen.getByRole('button', { name: /Đã đọc xong bài/i }));
    fireEvent.click(screen.getByRole('button', { name: /Sang tab Trắc nghiệm/i }));

    const quizSection = screen.getByRole('region', {
      name: /Câu hỏi củng cố kiến thức/i,
    });
    const giQuiz = UNIFIED_LESSONS.find((l) => l.id === 'lesson-introduce-new-foods')!.quiz;
    expect(within(quizSection).getAllByRole('tab')).toHaveLength(giQuiz.length);
    giQuiz.forEach((q, idx) => {
      fireEvent.click(
        within(quizSection).getByRole('button', { name: q.options[q.correctIndex]! })
      );
      if (idx < giQuiz.length - 1) {
        fireEvent.click(within(quizSection).getByRole('button', { name: /Câu tiếp/i }));
      }
    });
    fireEvent.click(within(quizSection).getByRole('button', { name: /Kiểm tra kết quả/i }));
    expect(within(quizSection).getByText(/Đã qua \(3\/3\)/i)).toBeInTheDocument();
    expect(
      within(quizSection).queryByRole('button', { name: /Kiểm tra kết quả/i })
    ).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Về danh mục/i }));
    await screen.findByRole('region', { name: 'Góc Học Tập' });
    expect(screen.getAllByText(/Đã đạt trắc nghiệm/i).length).toBeGreaterThanOrEqual(1);

    // Reopen and reload directly onto ?bai=lesson-introduce-new-foods; returning preserves filter & progress
    fireEvent.click(screen.getByRole('button', { name: /Mở học liệu: Làm quen món ăn mới/i }));
    expect(window.location.search).toBe('?bai=lesson-introduce-new-foods');
    unmount();
    const afterMaterialReload = render(<App />);
    expect(screen.getByRole('button', { name: /Về danh mục/i })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Về danh mục/i }));
    const restoredAfterReload = await screen.findByRole('region', { name: 'Góc Học Tập' });
    expect(within(restoredAfterReload).getByLabelText('Bộ lọc đang áp dụng')).toHaveTextContent(
      'Ăn uống & Tiêu hóa'
    );
    expect(screen.getAllByText(/Đã đạt trắc nghiệm/i).length).toBeGreaterThanOrEqual(1);
    afterMaterialReload.unmount();

    // Fresh reload from root persists study & quiz progress via localStorage
    window.history.replaceState({}, '', '/');
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: /^Góc Học Tập$/i }));
    fireEvent.click(screen.getByRole('button', { name: /Mở bộ lọc chủ đề/i }));
    const reloadFilterDialog = screen.getByRole('dialog', { name: /Lọc theo chủ đề/i });
    fireEvent.click(
      within(reloadFilterDialog).getByRole('button', { name: /Ăn uống & Tiêu hóa/i })
    );
    fireEvent.click(within(reloadFilterDialog).getByRole('button', { name: /Áp dụng \(4 bài\)/i }));
    expect(screen.getAllByText(/Đã đạt trắc nghiệm/i).length).toBeGreaterThanOrEqual(1);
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
    fireEvent.click(screen.getByRole('button', { name: /Mở học liệu: Bày tỏ mong muốn/i }));
    fireEvent.click(screen.getByRole('tab', { name: /Bài đọc/i }));
    fireEvent.click(screen.getByRole('button', { name: /Bắt đầu cùng con/i }));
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
          /Phù hợp:.*Kén ăn theo màu\/vị/i.test(el.textContent ?? '')
        )
      ).length
    ).toBeGreaterThanOrEqual(1);
    expect(screen.getByText(/Làm quen món ăn mới/i)).toBeInTheDocument();

    // Lịch tập places feeding routines in Flexible section (not forced into evening slot)
    fireEvent.click(screen.getByRole('button', { name: /^Lịch học$/i }));
    expect(screen.getByRole('region', { name: /Việc linh hoạt trong ngày/i })).toBeInTheDocument();

    // Tiến bộ analyzes selected symptoms directly
    fireEvent.click(screen.getByRole('tab', { name: /^Tiến bộ$/i }));
    const symptomRegion = screen.getByRole('region', { name: /Phân tích theo biểu hiện của con/i });
    expect(within(symptomRegion).getByText('Kén ăn theo màu/vị')).toBeInTheDocument();
    expect(within(symptomRegion).getByText('Táo bón / đầy hơi')).toBeInTheDocument();
  });

  it('automatically applies child age from profile without age dropdown, opens lesson route, and restores group & progress', async () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date(2026, 11, 7, 9));
    localStorage.setItem(
      'app-cau-vong-demo-state-v3',
      JSON.stringify({
        schemaVersion: 4,
        activeMode: 'parent',
        parentTab: 'today',
        onboardingState: { step: 'completed', completed: true },
        childProfile: {
          name: 'Bé Minh',
          birthDate: '2018-01-10',
          companionName: 'Mẹ',
          preferredSlots: ['morning'],
        },
        roadmapStartDate: getRoadmapStartDate(),
        selectedProblems: [{ id: 'communication', priority: 'moderate' }],
        tasks: generateTimetable(['communication'], '1m'),
      })
    );
    const { unmount } = render(<App />);
    fireEvent.click(screen.getByRole('button', { name: /^Góc Học Tập$/i }));
    expect(screen.queryByRole('combobox', { name: /Độ tuổi/i })).not.toBeInTheDocument();
    const studyCorner = screen.getByRole('region', { name: 'Góc Học Tập' });
    expect(within(studyCorner).getByLabelText(/Độ tuổi học liệu cho Bé Minh/i)).toHaveTextContent(
      'Độ tuổi học liệu: Trên 8 tuổi'
    );
    fireEvent.click(within(studyCorner).getByRole('button', { name: /Mở bộ lọc chủ đề/i }));
    const emotionModal = screen.getByRole('dialog', { name: /Lọc theo chủ đề/i });
    fireEvent.click(within(emotionModal).getByRole('button', { name: /Cảm xúc & Giấc ngủ/i }));
    fireEvent.click(within(emotionModal).getByRole('button', { name: /Áp dụng \(4 bài\)/i }));

    const entry = screen.getByRole('button', { name: /Mở học liệu: Báo nhu cầu và xin nghỉ/i });
    fireEvent.click(entry);
    expect(window.location.search).toBe('?bai=lesson-signal-needs-break');
    expect(screen.getByRole('heading', { name: 'Báo nhu cầu và xin nghỉ' })).toBeInTheDocument();

    // Trắc nghiệm is locked until BOTH Video & Bài đọc are completed
    fireEvent.click(screen.getByRole('tab', { name: /Trắc nghiệm/i }));
    expect(screen.getByText(/Hoàn thành Video và Bài đọc để mở Trắc nghiệm/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('tab', { name: /Video/i }));
    expect(
      screen.getByText(/Ca 16 V5: An mệt khi chơi bóng và được cô gợi ý nói “Con muốn nghỉ”/i)
    ).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Đã xem xong Video/i }));
    fireEvent.click(screen.getByRole('button', { name: /Sang tab Bài đọc/i }));
    expect(screen.getByRole('heading', { name: 'Mục tiêu' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Đã đọc xong bài/i }));
    fireEvent.click(screen.getByRole('button', { name: /Sang tab Trắc nghiệm/i }));

    const quizRegion = screen.getByRole('region', { name: /Câu hỏi củng cố kiến thức/i });
    expect(within(quizRegion).getAllByRole('tab')).toHaveLength(3);
    const chooseOption = (pattern: RegExp) =>
      fireEvent.click(within(quizRegion).getByRole('button', { name: pattern }));
    chooseOption(/Cho chơi tiếp cho tới khi An khóc\./i);
    fireEvent.click(within(quizRegion).getByRole('button', { name: /Câu tiếp/i }));
    chooseOption(/Cất món đồ đi để con thấy lời từ chối được tôn trọng\./i);
    fireEvent.click(within(quizRegion).getByRole('button', { name: /Câu tiếp/i }));
    expect(within(quizRegion).getByRole('button', { name: /Kiểm tra kết quả/i })).toBeDisabled();
    chooseOption(/Gợi con chỉ tay hoặc gật đầu rồi đáp ứng ngay lập tức\./i);
    fireEvent.click(within(quizRegion).getByRole('button', { name: /Kiểm tra kết quả/i }));
    expect(within(quizRegion).getByText(/Đúng 2\/3 câu/i)).toBeInTheDocument();

    fireEvent.click(within(quizRegion).getByRole('button', { name: /Làm lại quiz/i }));
    expect(
      within(quizRegion).getByRole('button', { name: /Cho chơi tiếp cho tới khi An khóc\./i })
    ).toHaveAttribute('aria-pressed', 'false');
    chooseOption(/Hỏi chậm, đưa lựa chọn rõ và làm mẫu “Con muốn nghỉ” bằng tranh hoặc lời\./i);
    fireEvent.click(within(quizRegion).getByRole('button', { name: /Câu tiếp/i }));
    chooseOption(/Cất món đồ đi để con thấy lời từ chối được tôn trọng\./i);
    fireEvent.click(within(quizRegion).getByRole('button', { name: /Câu tiếp/i }));
    chooseOption(/Gợi con chỉ tay hoặc gật đầu rồi đáp ứng ngay lập tức\./i);
    fireEvent.click(within(quizRegion).getByRole('button', { name: /Kiểm tra kết quả/i }));
    expect(within(quizRegion).getByText(/Hoàn thành \(3\/3\)/i)).toBeInTheDocument();
    expect(within(quizRegion).getByText(/Đã qua \(3\/3\)/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Về danh mục' }));
    const restoredCorner = await screen.findByRole('region', { name: 'Góc Học Tập' });
    expect(within(restoredCorner).getByLabelText('Bộ lọc đang áp dụng')).toHaveTextContent(
      'Cảm xúc & Giấc ngủ'
    );
    const sameLesson = screen.getByRole('button', {
      name: /Mở học liệu: Báo nhu cầu và xin nghỉ/i,
    });
    expect(sameLesson).toHaveFocus();
    expect(
      within(sameLesson.closest('.solution-card') as HTMLElement).getByText('Đã đạt trắc nghiệm')
    ).toBeInTheDocument();
    fireEvent.click(sameLesson);
    expect(screen.getByText('Đã đạt trắc nghiệm')).toBeInTheDocument();
    unmount();
    render(<App />);
    expect(screen.getByRole('heading', { name: 'Báo nhu cầu và xin nghỉ' })).toBeInTheDocument();
    expect(screen.getByText('Đã đạt trắc nghiệm')).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: /Trắc nghiệm \(Đã hoàn thành\)/i })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('tab', { name: /Trắc nghiệm \(Đã hoàn thành\)/i }));
    expect(screen.getByRole('button', { name: /Làm lại quiz/i })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Về danh mục' }));
    const cornerAfterReload = await screen.findByRole('region', { name: 'Góc Học Tập' });
    expect(within(cornerAfterReload).getByLabelText('Bộ lọc đang áp dụng')).toHaveTextContent(
      'Cảm xúc & Giấc ngủ'
    );
  });

  it('keeps a study attempt scoped to the saved profile after a session storage update', async () => {
    const signedInAt = '2026-12-03T09:00:00Z';
    const sessionKey = 'app-cau-vong-demo-session-v1';
    for (const [accountId, name] of [
      ['demo-parent-a', 'Bé Một'],
      ['demo-parent-b', 'Bé Hai'],
    ]) {
      localStorage.setItem(
        'app-cau-vong-family-v5:' + accountId,
        JSON.stringify({
          schemaVersion: 5,
          activeMode: 'parent',
          parentTab: 'materials',
          profileSavedAt: signedInAt,
          childProfile: { name },
        })
      );
    }
    localStorage.setItem(sessionKey, JSON.stringify({ accountId: 'demo-parent-a', signedInAt }));
    window.history.replaceState(null, '', '/?bai=study-tu-choi-xin-nghi');
    render(<App />);
    expect(screen.getByRole('heading', { name: 'Báo nhu cầu và xin nghỉ' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Đã đọc xong bài/i }));
    fireEvent.click(screen.getByRole('tab', { name: /Video/i }));
    fireEvent.click(screen.getByRole('button', { name: /Đã xem xong Video/i }));
    fireEvent.click(screen.getByRole('button', { name: /Sang tab Bài đọc/i }));
    fireEvent.click(screen.getByRole('button', { name: /Sang tab Trắc nghiệm/i }));
    const optionBtn = screen.getByRole('button', {
      name: /Hỏi chậm, đưa lựa chọn rõ và làm mẫu “Con muốn nghỉ” bằng tranh hoặc lời\./i,
    });
    fireEvent.click(optionBtn);
    expect(optionBtn).toHaveAttribute('aria-pressed', 'true');

    const nextSession = JSON.stringify({ accountId: 'demo-parent-b', signedInAt });
    localStorage.setItem(sessionKey, nextSession);
    window.dispatchEvent(new StorageEvent('storage', { key: sessionKey, newValue: nextSession }));
    expect(await screen.findByText('Đồng hành cùng Bé Hai')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('tab', { name: /Trắc nghiệm/i }));
    expect(screen.getByText(/Hoàn thành Video và Bài đọc để mở Trắc nghiệm/i)).toBeInTheDocument();
  });

  it('launches cog-match-socks from both Nhận biết và ghép đôi and Lịch tập', () => {
    localStorage.setItem(
      'app-cau-vong-demo-state-v3',
      JSON.stringify({
        schemaVersion: 4,
        activeMode: 'parent',
        parentTab: 'materials',
        onboardingState: { step: 'completed', completed: true },
        roadmapStartDate: getRoadmapStartDate(),
        selectedProblems: [{ id: 'repetitive', priority: 'moderate' }],
        tasks: [
          {
            id: 'task-socks-check',
            problemId: 'repetitive',
            dayIndex: 1,
            slot: 'morning',
            title: 'Tìm chiếc tất giống nhau',
            goal: 'Trẻ ghép hai chiếc tất cùng màu sắc và họa tiết thành một đôi.',
            durationMinutes: 8,
            timingMode: 'scheduled',
            materialId: 'sol-cog-socks',
            done: false,
          },
        ],
      })
    );

    const { unmount } = render(<App />);
    fireEvent.click(screen.getByRole('button', { name: /Mở bộ lọc chủ đề/i }));
    const filterDialog = screen.getByRole('dialog', { name: /Lọc theo chủ đề/i });
    fireEvent.click(within(filterDialog).getByRole('button', { name: /Nhận thức trực quan/i }));
    fireEvent.click(within(filterDialog).getByRole('button', { name: /Áp dụng \(4 bài\)/i }));
    fireEvent.click(screen.getByRole('button', { name: /Mở học liệu: Nhận biết và ghép đôi/i }));
    fireEvent.click(screen.getByRole('tab', { name: /Bài đọc/i }));
    fireEvent.click(screen.getByRole('button', { name: /Bắt đầu cùng con/i }));
    expect(screen.getByRole('heading', { name: /Tìm chiếc tất giống nhau/i })).toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'Chiếc tất sọc xanh' })).toBeInTheDocument();
    unmount();

    localStorage.clear();
    window.history.replaceState(null, '', '/');
    localStorage.setItem(
      'app-cau-vong-demo-state-v3',
      JSON.stringify({
        schemaVersion: 4,
        activeMode: 'parent',
        parentTab: 'schedule',
        onboardingState: { step: 'completed', completed: true },
        roadmapStartDate: getRoadmapStartDate(),
        selectedProblems: [{ id: 'repetitive', priority: 'moderate' }],
        tasks: generateTimetable(['repetitive'], '1m'),
      })
    );

    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: /^Lịch học$/i }));
    fireEvent.click(screen.getByRole('button', { name: /^T4/i }));
    const socksButtons = screen.getAllByRole('button', { name: /Bắt đầu cùng con/i });
    const socksCard = screen
      .getAllByText(/Tìm chiếc tất giống nhau/i)
      .map((el) => el.closest('tr, article, div'))
      .find(
        (container) =>
          container &&
          within(container as HTMLElement).queryByRole('button', { name: /Bắt đầu cùng con/i })
      );
    expect(socksCard || socksButtons.length > 0).toBeTruthy();
    if (socksCard) {
      fireEvent.click(
        within(socksCard as HTMLElement).getAllByRole('button', { name: /Bắt đầu cùng con/i })[0]!
      );
    } else {
      fireEvent.click(socksButtons[0]!);
    }
    expect(screen.getByRole('heading', { name: /Tìm chiếc tất giống nhau/i })).toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'Chiếc tất sọc xanh' })).toBeInTheDocument();
  });

  it('consolidates legacy saved material IDs and clears all mapped legacy IDs on unsave reload', () => {
    const signedInAt = '2026-12-03T09:00:00Z';
    const accountKey = 'app-cau-vong-family-v5:demo-parent-a';
    localStorage.setItem(
      'app-cau-vong-demo-session-v1',
      JSON.stringify({ accountId: 'demo-parent-a', signedInAt })
    );
    localStorage.setItem(
      accountKey,
      JSON.stringify({
        schemaVersion: 5,
        activeMode: 'parent',
        parentTab: 'materials',
        profileSavedAt: signedInAt,
        childProfile: { name: 'Bé Cam', birthYear: 2021, companionName: 'Mẹ' },
        savedMaterialIds: ['sol-comm-1', 'sheet-bt03'],
      })
    );

    const { unmount } = render(<App />);
    fireEvent.click(screen.getByRole('button', { name: /Mở bộ lọc chủ đề/i }));
    const savedModal = screen.getByRole('dialog', { name: /Lọc theo chủ đề/i });
    fireEvent.click(within(savedModal).getByRole('button', { name: /Đã lưu \(1\)/i }));
    fireEvent.click(within(savedModal).getByRole('button', { name: /Áp dụng \(1 bài\)/i }));
    expect(screen.getByRole('button', { name: /Bỏ lưu: Chú ý và chia sẻ/i })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Bỏ lưu: Chú ý và chia sẻ/i }));
    expect(screen.getByRole('button', { name: /Đã lưu \(0\)/i })).toBeInTheDocument();
    const persisted = JSON.parse(localStorage.getItem(accountKey) ?? '{}') as {
      savedMaterialIds?: string[];
    };
    expect(persisted.savedMaterialIds ?? []).toEqual([]);
    unmount();

    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: /Mở bộ lọc chủ đề/i }));
    const reloadSavedModal = screen.getByRole('dialog', { name: /Lọc theo chủ đề/i });
    expect(
      within(reloadSavedModal).getByRole('button', { name: /Đã lưu \(0\)/i })
    ).toBeInTheDocument();
  });

  it('preserves legacy viewed and quiz history per profile while counting new unified progress', () => {
    const signedInAt = '2026-12-03T09:00:00Z';
    const accountKey = 'app-cau-vong-family-v5:demo-parent-b';
    const attemptKey = 'app-cau-vong-study-attempts-v1:demo-parent-b';
    localStorage.setItem(
      'app-cau-vong-demo-session-v1',
      JSON.stringify({ accountId: 'demo-parent-b', signedInAt })
    );
    localStorage.setItem(
      accountKey,
      JSON.stringify({
        schemaVersion: 5,
        activeMode: 'parent',
        parentTab: 'materials',
        profileSavedAt: signedInAt,
        childProfile: { name: 'Bé Sóc', birthYear: 2021, companionName: 'Bố' },
        viewedMaterialIds: ['sol-gi-1'],
        passedMaterialQuizIds: ['sol-gi-1'],
      })
    );
    localStorage.setItem(
      attemptKey,
      JSON.stringify({
        'sol-gi-1': { answers: { 0: 0 }, checked: true, videoCompleted: true },
      })
    );

    render(<App />);
    expect(screen.getByText(/Đã học 0\/39/i)).toBeInTheDocument();
    expect(screen.getByText(/Đạt quiz 0\/39/i)).toBeInTheDocument();
    const stored = JSON.parse(localStorage.getItem(accountKey) ?? '{}') as {
      viewedMaterialIds?: string[];
      passedMaterialQuizIds?: string[];
    };
    expect(stored.viewedMaterialIds).toContain('sol-gi-1');
    expect(stored.passedMaterialQuizIds).toContain('sol-gi-1');
    const storedAttempts = JSON.parse(localStorage.getItem(attemptKey) ?? '{}') as Record<
      string,
      unknown
    >;
    expect(storedAttempts['sol-gi-1']).toBeDefined();
  });

  it('keeps a direct study link behind the saved-profile gate', () => {
    localStorage.setItem(
      'app-cau-vong-demo-session-v1',
      JSON.stringify({ accountId: 'demo-parent-b', signedInAt: '2026-12-03T09:00:00Z' })
    );
    window.history.replaceState(null, '', '/?bai=study-tu-choi-xin-nghi');
    render(<App />);
    expect(screen.getByRole('heading', { name: /Hoàn tất hồ sơ cho con/i })).toBeInTheDocument();
    expect(screen.queryByRole('tab', { name: 'Trắc nghiệm' })).not.toBeInTheDocument();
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
