import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { App } from '@/App';
import { DEMO_SESSION_STORAGE_KEY, getFamilyWorkspaceKey } from '@/services/familyWorkspace';

const ACCOUNT_A_WORKSPACE = {
  kind: 'demo-account',
  accountId: 'demo-parent-a',
} as const;

describe('Child Mode Access & Memory Sandbox before activation', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('hides Góc của con for guests and signed-in accounts with incomplete child profiles', () => {
    // 1. Guest on cold start
    const guestView = render(<App />);
    expect(screen.queryByRole('button', { name: /Vào Góc của con/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Sang Góc của con/i })).not.toBeInTheDocument();
    guestView.unmount();

    // 2. Signed-in demo account with empty/incomplete child profile
    localStorage.setItem(
      DEMO_SESSION_STORAGE_KEY,
      JSON.stringify({ accountId: 'demo-parent-a', signedInAt: '2026-12-03T10:00:00.000Z' })
    );
    localStorage.setItem(
      getFamilyWorkspaceKey(ACCOUNT_A_WORKSPACE),
      JSON.stringify({
        schemaVersion: 5,
        childProfile: { name: '', favoriteThings: [] },
        parentJourney: {
          stage: 'exploring',
          confirmedSections: ['about'],
          concernIds: [],
          promptDismissedCount: 0,
        },
      })
    );
    render(<App />);
    expect(screen.queryByRole('button', { name: /Vào Góc của con/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Sang Góc của con/i })).not.toBeInTheDocument();
  });

  it('runs Child Mode in an isolated in-memory sandbox for signed-in accounts with a complete child profile before plan activation', () => {
    localStorage.setItem(
      DEMO_SESSION_STORAGE_KEY,
      JSON.stringify({ accountId: 'demo-parent-a', signedInAt: '2026-12-03T10:00:00.000Z' })
    );
    localStorage.setItem(
      getFamilyWorkspaceKey(ACCOUNT_A_WORKSPACE),
      JSON.stringify({
        schemaVersion: 5,
        childProfile: { name: 'Bé Bông', birthYear: 2022, favoriteThings: [] },
        onboardingState: {
          step: 'done',
          completed: false,
          profileDraft: {
            name: 'Bé Bông',
            birthYear: 2022,
            companionName: 'Mẹ',
            preferredSlots: ['morning'],
          },
          draftCapabilities: {
            communicationLevel: 'gestures-cards',
            visualSupport: 'two-cards',
            adultSupport: 'light-cue',
          },
          draftSelectedGoalIds: ['goal-comm-choice-aac'],
        },
        parentJourney: {
          stage: 'exploring',
          confirmedSections: ['about', 'concerns', 'capabilities', 'goals'],
          concernIds: ['communication'],
          promptDismissedCount: 0,
        },
      })
    );
    render(<App />);

    // Enter Child Mode from discovery Home
    fireEvent.click(screen.getByRole('button', { name: /Vào Góc của con/i }));
    expect(screen.getByText(/Trải nghiệm mẫu/i)).toBeInTheDocument();
    expect(screen.getByText(/Không lưu vào hồ sơ/i)).toBeInTheDocument();

    // Earn +3 stars in the 3D memory flip self-play game
    fireEvent.click(screen.getByRole('button', { name: /Bắt đầu trò: Lật thẻ nông trại 3D/i }));
    const cards = screen.getAllByTestId(/^memory-card-/);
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
    expect(screen.getAllByText(/3 sao/i).length).toBeGreaterThanOrEqual(1);
    fireEvent.click(screen.getAllByRole('button', { name: /Về Góc của con/i })[0]!);

    // Trigger a Quick Need request inside sandbox
    fireEvent.click(screen.getByRole('button', { name: /Con cần…/i }));
    fireEvent.click(screen.getByRole('button', { name: /Chọn thẻ: Nghỉ/i }));
    fireEvent.click(screen.getByRole('button', { name: /Quay lại tiếp tục/i }));

    // Exit sandbox back to parent discovery screen
    fireEvent.click(screen.getByRole('button', { name: /Dành cho bố mẹ/i }));
    fireEvent.click(screen.getByRole('button', { name: /^Mở$/i }));

    // Should return to discovery parent tabs, and account storage must NOT contain sandbox data
    expect(screen.getByRole('button', { name: /^Trang chủ$/i })).toBeInTheDocument();
    const accountRaw = localStorage.getItem(getFamilyWorkspaceKey(ACCOUNT_A_WORKSPACE));
    if (accountRaw) {
      const parsed = JSON.parse(accountRaw);
      expect(parsed.stars).toBe(0);
      expect(parsed.needRequests).toEqual([]);
      expect(parsed.pendingSessions).toEqual([]);
      expect(parsed.activityLogs).toEqual([]);
      expect(parsed.tasks).toEqual([]);
    }

    // Re-entering sandbox starts fresh at 0 stars
    fireEvent.click(screen.getByRole('button', { name: /Vào Góc của con/i }));
    expect(screen.getAllByText(/^0\s*sao$/i).length).toBeGreaterThanOrEqual(1);
    expect(screen.queryByText(/^3\s*sao$/i)).not.toBeInTheDocument();
  });
});
