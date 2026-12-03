import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { App } from '@/App';
import {
  DEMO_SESSION_STORAGE_KEY,
  GUEST_WORKSPACE,
  getFamilyWorkspaceKey,
} from '@/services/familyWorkspace';
import { createInitialFamilyState } from '../services/familyStateStorage';

describe('ParentMobileShell — Discovery vs Active Navigation', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('shows 4-slide welcome carousel on cold start, and 4 discovery tabs after signing in with demo phone & password', async () => {
    render(<App />);

    expect(screen.getByAltText(/Hiểu con từ hôm nay/i)).toBeInTheDocument();
    expect(screen.getAllByRole('tab')).toHaveLength(4);
    expect(screen.queryByRole('navigation')).not.toBeInTheDocument();

    // Sign in via "Đã có tài khoản" using displayed Demo 2 credentials
    fireEvent.click(screen.getByRole('button', { name: /Đã có tài khoản/i }));
    fireEvent.change(screen.getByLabelText(/Số điện thoại/i), { target: { value: '0987654321' } });
    fireEvent.change(screen.getByLabelText(/^Mật khẩu$/i), { target: { value: '123456' } });
    fireEvent.click(screen.getByRole('button', { name: /^Đăng nhập$/i }));

    const bottomNav = await screen.findByRole('navigation', { name: /Menu điều hướng chính/i });
    expect(bottomNav).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /^Trang chủ$/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /^Học liệu$/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /^Hiểu con$/i })).toHaveAttribute(
      'aria-current',
      'page'
    );
    expect(screen.getByRole('button', { name: /^Tài khoản$/i })).toBeInTheDocument();

    // No active-only tabs and no forced popup on start
    expect(screen.queryByRole('button', { name: /^Hôm nay$/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /^Lịch tập$/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /^Tiến bộ$/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.queryByText(/0 sao/i)).not.toBeInTheDocument();
  });

  it('keeps discovery 4 tabs when logged into a demo account without an activated plan', () => {
    localStorage.setItem(
      DEMO_SESSION_STORAGE_KEY,
      JSON.stringify({ accountId: 'demo-parent-a', signedInAt: '2026-12-03T09:00:00Z' })
    );
    const accAState = createInitialFamilyState();
    accAState.onboardingState.completed = true;
    accAState.parentJourney.stage = 'assessed';
    localStorage.setItem(
      getFamilyWorkspaceKey({ kind: 'demo-account', accountId: 'demo-parent-a' }),
      JSON.stringify(accAState)
    );

    render(<App />);
    expect(screen.getByRole('button', { name: /^Trang chủ$/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /^Học liệu$/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /^Hiểu con$/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /^Tài khoản$/i })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /^Hôm nay$/i })).not.toBeInTheDocument();
  });

  it('switches to 4 active tabs (Hôm nay / Học liệu / Lịch tập / Tiến bộ) for activated or legacy-active families and blocks removed legacy controls', () => {
    const activeState = createInitialFamilyState();
    activeState.activeMode = 'parent';
    activeState.parentTab = 'today';
    activeState.parentJourney.activatedAt = '2026-12-03T09:00:00Z';
    activeState.stars = 5;
    localStorage.setItem(getFamilyWorkspaceKey(GUEST_WORKSPACE), JSON.stringify(activeState));

    render(<App />);

    const bottomNav = screen.getByRole('navigation', { name: /Menu điều hướng chính/i });
    expect(bottomNav).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /^Hôm nay$/i })).toHaveAttribute(
      'aria-current',
      'page'
    );
    expect(screen.getByRole('button', { name: /^Học liệu$/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /^Lịch tập$/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /^Tiến bộ$/i })).toBeInTheDocument();
    expect(screen.getByText(/5 sao/i)).toBeInTheDocument();

    // Header access to Home, Hiểu con, Account in active mode
    expect(screen.getByRole('button', { name: /Trang chủ/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Hiểu con/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Tài khoản/i })).toBeInTheDocument();

    // Still free of removed legacy specialist/teacher/ABC/grandparent/showcase UI
    expect(
      screen.queryByRole('button', {
        name: /Cho ông bà xem|Nhật ký ABC|Dữ liệu minh họa/i,
      })
    ).not.toBeInTheDocument();
    expect(screen.queryByText(/BS\. Minh/i)).not.toBeInTheDocument();

    // Clicking Trang chủ previews discovery Home while offering Về Hôm nay
    fireEvent.click(screen.getByRole('button', { name: /Trang chủ/i }));
    expect(screen.getByRole('heading', { name: /Đồng hành cùng con/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Về Hôm nay/i })).toBeInTheDocument();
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
            weekNumber: 1,
            dayIndex: 0,
            slot: 'morning',
            title: 'Ú òa',
            goal: 'Giao tiếp',
            durationMinutes: 5,
            completed: false,
          },
        ],
      })
    );

    render(<App />);
    expect(screen.queryByText(/BS\. Minh/i)).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: /^Hôm nay$/i })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Sang Góc của con/i }));
    expect(screen.getByRole('button', { name: 'Con cần…' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Vẽ tranh' })).toBeInTheDocument();
  });
});
