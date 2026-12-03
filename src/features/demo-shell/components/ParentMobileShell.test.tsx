import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { App } from '@/App';

describe('Task 4 — ParentMobileShell & MVP cleanup', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('opens Hôm nay with 4 mobile tabs for returning parent and removes login, specialist, Hiểu con, ABC, grandparent, and demo showcase controls', () => {
    localStorage.setItem(
      'app-cau-vong-demo-state-v3',
      JSON.stringify({
        schemaVersion: 4,
        activeMode: 'parent',
        onboardingState: { step: 'completed', completed: true },
      })
    );
    render(<App />);

    const bottomNav = screen.getByRole('navigation', { name: /Menu điều hướng chính/i });
    expect(bottomNav).toBeInTheDocument();

    const todayBtn = screen.getByRole('button', { name: /^Hôm nay$/i });
    const materialsBtn = screen.getByRole('button', { name: /^Học liệu$/i });
    const scheduleBtn = screen.getByRole('button', { name: /^Lịch tập$/i });
    const progressBtn = screen.getByRole('button', { name: /^Tiến bộ$/i });

    expect(todayBtn).toHaveAttribute('aria-current', 'page');
    expect(materialsBtn).toBeInTheDocument();
    expect(scheduleBtn).toBeInTheDocument();
    expect(progressBtn).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Trang chủ/i })).toBeInTheDocument();

    expect(
      screen.queryByRole('button', {
        name: /Đăng nhập|Đăng xuất|Hồ sơ Hiểu Con|Cho ông bà xem|Nhật ký ABC|Dữ liệu minh họa/i,
      })
    ).not.toBeInTheDocument();

    // Clicking Trang chủ opens the 2D Home page smoothly
    fireEvent.click(screen.getByRole('button', { name: /Trang chủ/i }));
    expect(
      screen.getByRole('heading', { name: /Đồng hành cùng con mỗi ngày/i })
    ).toBeInTheDocument();
  });

  it('ignores legacy specialist/teacher auth session in localStorage and still keeps rewards and quick-need accessible', () => {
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
      })
    );

    render(<App />);
    expect(screen.queryByText(/BS\. Minh/i)).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Đăng nhập/i })).not.toBeInTheDocument();

    // Switch to child mode -> rewards and quick-need remain accessible
    fireEvent.click(screen.getByRole('button', { name: /Sang Góc của con/i }));
    expect(screen.getByRole('button', { name: 'Con cần…' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Vẽ tranh' })).toBeInTheDocument();
  });
});
