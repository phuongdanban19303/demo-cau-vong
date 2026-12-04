import { fireEvent, render, screen, within } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { App } from '@/App';
import { DEMO_SESSION_STORAGE_KEY, getFamilyWorkspaceKey } from '@/services/familyWorkspace';
import { createInitialFamilyState } from '../services/familyStateStorage';

describe('ParentMobileShell — 4 Fixed Menu Tabs & Profile Lock', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('shows the welcome story on cold start, opens profile setup after sign-in, and locks Góc Học Tập until profile is saved', async () => {
    render(<App />);

    expect(screen.getByRole('heading', { name: 'Phổ tự kỷ là gì?' })).toBeInTheDocument();
    expect(screen.queryByRole('navigation')).not.toBeInTheDocument();

    // Sign in via Demo 2 (incomplete profile)
    fireEvent.click(screen.getByRole('button', { name: 'Bỏ qua' }));
    fireEvent.click(screen.getByRole('button', { name: 'Đăng nhập' }));
    fireEvent.change(screen.getByLabelText(/Số điện thoại/i), { target: { value: '0987654321' } });
    fireEvent.change(screen.getByLabelText(/^Mật khẩu$/i), { target: { value: '123456' } });
    fireEvent.click(screen.getByRole('button', { name: /^Đăng nhập$/i }));

    // 4 fixed menu tabs: Trang chủ, Góc Học Tập, Lịch học, Cài đặt + 5-question profile editor open
    const bottomNav = await screen.findByRole('navigation', { name: /Menu điều hướng chính/i });
    expect(bottomNav).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /^Trang chủ$/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /^Góc Học Tập$/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /^Lịch học$/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /^Cài đặt$/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /Hoàn tất hồ sơ cho con/i })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /^Trang chủ$/i }));
    expect(
      screen.queryByRole('heading', { name: /Hoàn tất hồ sơ cho con/i })
    ).not.toBeInTheDocument();
    const header = screen.getByRole('heading', { level: 1, name: 'Cùng Con' }).closest('header');
    expect(header).toBeInTheDocument();
    fireEvent.click(within(header!).getByRole('button', { name: /^Hoàn tất hồ sơ$/i }));
    expect(screen.getByRole('heading', { name: /Hoàn tất hồ sơ cho con/i })).toBeInTheDocument();

    // Tapping Góc Học Tập before saving profile shows lock gate with button to edit profile
    fireEvent.click(screen.getByRole('button', { name: /^Góc Học Tập$/i }));
    expect(screen.getByRole('region', { name: /Khóa Góc Học Tập/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Chỉnh sửa hồ sơ ngay/i })).toBeInTheDocument();

    // Settings tab contains Chỉnh sửa hồ sơ button
    fireEvent.click(screen.getByRole('button', { name: /^Cài đặt$/i }));
    expect(screen.getByRole('button', { name: /Chỉnh sửa hồ sơ/i })).toBeInTheDocument();
  });

  it('keeps 4 fixed tabs (Trang chủ / Góc Học Tập / Lịch học / Cài đặt) for active families and exposes Hôm nay / Lịch tuần / Tiến bộ inside Lịch học', () => {
    localStorage.setItem(
      DEMO_SESSION_STORAGE_KEY,
      JSON.stringify({ accountId: 'demo-parent-a', signedInAt: '2026-12-03T09:00:00Z' })
    );
    const activeState = createInitialFamilyState();
    activeState.activeMode = 'parent';
    activeState.parentTab = 'home';
    activeState.profileSavedAt = '2026-12-03T09:00:00Z';
    activeState.parentJourney.activatedAt = '2026-12-03T09:00:00Z';
    activeState.stars = 5;
    localStorage.setItem(
      getFamilyWorkspaceKey({ kind: 'demo-account', accountId: 'demo-parent-a' }),
      JSON.stringify(activeState)
    );

    render(<App />);

    expect(screen.getByRole('button', { name: /^Trang chủ$/i })).toHaveAttribute(
      'aria-current',
      'page'
    );
    expect(screen.getByRole('button', { name: /^Góc Học Tập$/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /^Lịch học$/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /^Cài đặt$/i })).toBeInTheDocument();
    expect(screen.getByText(/5 sao/i)).toBeInTheDocument();

    // Lịch học contains Hôm nay / Lịch tuần / Tiến bộ
    fireEvent.click(screen.getByRole('button', { name: /^Lịch học$/i }));
    expect(screen.getByRole('tab', { name: /^Hôm nay$/i })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: /^Lịch tuần$/i })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: /^Tiến bộ$/i })).toBeInTheDocument();
  });

  it('ignores legacy specialist/teacher auth session in localStorage and preserves active legacy plan access', () => {
    localStorage.setItem(
      'app-cau-vong-auth-session-v1',
      JSON.stringify({
        user: {
          id: 'usr-spec',
          role: 'specialist',
          fullName: 'BS. Minh',
          contextLabel: 'Phòng khám',
        },
      })
    );
    localStorage.setItem(
      'app-cau-vong-demo-state-v3',
      JSON.stringify({
        schemaVersion: 4,
        activeMode: 'parent',
        stars: 5,
        tasks: [
          {
            id: 'legacy-1',
            problemId: 'communication',
            materialId: 'sol-comm-1',
            activityId: 'comm-what-to-play',
            weekNumber: 1,
            dayIndex: 0,
            slot: 'morning',
            title: 'Chơi 3 lượt',
            goal: 'Giao tiếp',
            durationMinutes: 5,
            completed: false,
          },
        ],
      })
    );

    render(<App />);
    expect(screen.getByRole('navigation', { name: /Menu điều hướng chính/i })).toBeInTheDocument();
    expect(screen.getByText(/5 sao/i)).toBeInTheDocument();
    expect(screen.queryByText(/BS\. Minh/i)).not.toBeInTheDocument();
  });

  it('keeps bottom navigation outside tab-stage and anchored directly inside mobile-parent-shell', () => {
    localStorage.setItem(
      DEMO_SESSION_STORAGE_KEY,
      JSON.stringify({ accountId: 'demo-parent-a', signedInAt: '2026-12-03T09:00:00Z' })
    );
    const activeState = createInitialFamilyState();
    activeState.activeMode = 'parent';
    activeState.parentTab = 'home';
    activeState.profileSavedAt = '2026-12-03T09:00:00Z';
    activeState.parentJourney.activatedAt = '2026-12-03T09:00:00Z';
    localStorage.setItem(
      getFamilyWorkspaceKey({ kind: 'demo-account', accountId: 'demo-parent-a' }),
      JSON.stringify(activeState)
    );

    const { container } = render(<App />);
    const shell = container.querySelector('.mobile-parent-shell');
    const content = container.querySelector('.mobile-parent-content');
    const tabStage = container.querySelector('.mobile-parent-tab-stage');
    const bottomNav = screen.getByRole('navigation', { name: /Menu điều hướng chính/i });

    expect(shell).not.toBeNull();
    expect(content).not.toBeNull();
    expect(tabStage).not.toBeNull();
    expect(bottomNav.parentElement).toBe(shell);
    expect(content?.contains(bottomNav)).toBe(false);

    fireEvent.click(screen.getByRole('button', { name: /^Góc Học Tập$/i }));
    expect(screen.getByRole('navigation', { name: /Menu điều hướng chính/i }).parentElement).toBe(
      shell
    );
  });

  it('keeps Parent Mode UI neutral without boy/girl theme overrides on parent shell', async () => {
    const { container } = render(<App />);

    fireEvent.click(screen.getByRole('button', { name: 'Bỏ qua' }));
    fireEvent.click(screen.getByRole('button', { name: 'Đăng nhập' }));
    fireEvent.change(screen.getByLabelText(/Số điện thoại/i), { target: { value: '0987654321' } });
    fireEvent.change(screen.getByLabelText(/^Mật khẩu$/i), { target: { value: '123456' } });
    fireEvent.click(screen.getByRole('button', { name: /^Đăng nhập$/i }));

    await screen.findByRole('navigation', { name: /Menu điều hướng chính/i });
    expect(container.querySelector('.mobile-parent-shell[data-child-gender]')).toBeNull();
    expect(screen.queryByTestId('mascot-avatar-boy')).toBeNull();
  });

  it('applies child-mode-shell ambient background and girl theme only inside Góc của con', async () => {
    const { container } = render(<App />);

    fireEvent.click(screen.getByRole('button', { name: 'Bỏ qua' }));
    fireEvent.click(screen.getByRole('button', { name: 'Đăng nhập' }));
    fireEvent.change(screen.getByLabelText(/Số điện thoại/i), { target: { value: '0912345678' } });
    fireEvent.change(screen.getByLabelText(/^Mật khẩu$/i), { target: { value: '123456' } });
    fireEvent.click(screen.getByRole('button', { name: /^Đăng nhập$/i }));

    await screen.findByRole('navigation', { name: /Menu điều hướng chính/i });
    expect(container.querySelector('.mobile-parent-shell[data-child-gender]')).toBeNull();

    fireEvent.click(screen.getByRole('button', { name: /Sang Góc của con/i }));
    expect(container.querySelector('.child-mode-shell[data-child-gender="girl"]')).not.toBeNull();
    expect(container.querySelector('.child-shell-ambient')).not.toBeNull();
    expect(screen.getByTestId('mascot-avatar-girl')).toBeInTheDocument();
  });

  it('saves child name and gender immediately on Cập nhật in Chỉnh sửa thông tin bé without saving wizard again', async () => {
    const { container } = render(<App />);

    fireEvent.click(screen.getByRole('button', { name: 'Bỏ qua' }));
    fireEvent.click(screen.getByRole('button', { name: 'Đăng nhập' }));
    fireEvent.change(screen.getByLabelText(/Số điện thoại/i), { target: { value: '0912345678' } });
    fireEvent.change(screen.getByLabelText(/^Mật khẩu$/i), { target: { value: '123456' } });
    fireEvent.click(screen.getByRole('button', { name: /^Đăng nhập$/i }));

    await screen.findByRole('navigation', { name: /Menu điều hướng chính/i });
    fireEvent.click(screen.getByRole('button', { name: /^Cài đặt$/i }));
    fireEvent.click(screen.getByRole('button', { name: /Chỉnh sửa hồ sơ/i }));
    fireEvent.click(screen.getByRole('button', { name: /Chỉnh sửa thông tin bé/i }));

    const editModal = screen.getByRole('dialog', { name: /Chỉnh sửa thông tin bé/i });
    fireEvent.change(within(editModal).getByLabelText(/Tên gọi của bé/i), {
      target: { value: 'Bé Ken' },
    });
    fireEvent.click(within(editModal).getByRole('button', { name: /Bé trai/i }));
    fireEvent.click(within(editModal).getByRole('button', { name: /Cập nhật/i }));

    expect(
      screen.queryByRole('dialog', { name: /Chỉnh sửa thông tin bé/i })
    ).not.toBeInTheDocument();

    // Return via Quay lại WITHOUT pressing "Lưu thay đổi hồ sơ"
    fireEvent.click(screen.getByRole('button', { name: /^Quay lại$/i }));
    expect(screen.getByText(/Hồ sơ của Bé Ken/i)).toBeInTheDocument();
    expect(screen.getByText('Bé trai')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Sang Góc của con/i }));
    expect(container.querySelector('.child-mode-shell[data-child-gender="boy"]')).not.toBeNull();
    expect(screen.getByTestId('mascot-avatar-boy')).toBeInTheDocument();
  });
});
