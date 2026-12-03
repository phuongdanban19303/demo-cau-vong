import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from '@/App';
import { GUEST_WORKSPACE, getFamilyWorkspaceKey } from '@/services/familyWorkspace';
import { createInitialFamilyState } from '../services/familyStateStorage';

function seedReadyGuestState() {
  const state = createInitialFamilyState();
  state.parentJourney = {
    ...state.parentJourney,
    stage: 'exploring',
    concernIds: ['communication'],
    confirmedSections: ['about', 'concerns', 'capabilities', 'goals'],
  };
  state.onboardingState.profileDraft = {
    name: 'Bé Bông',
    birthYear: 2022,
    companionName: 'Mẹ',
    preferredSlots: ['evening'],
  };
  state.onboardingState.draftCapabilities = {
    communicationLevel: 'gestures-cards',
    visualSupport: 'two-cards',
    adultSupport: 'light-cue',
  };
  state.onboardingState.draftSelectedGoalIds = ['goal-comm-choice-aac'];
  localStorage.setItem(getFamilyWorkspaceKey(GUEST_WORKSPACE), JSON.stringify(state));
}

describe('Parent 4-Week Plan Preview & Activation Flow', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
  });

  it('requires guest to login into Demo account -> returns to preview without auto-activating -> activates exact edited 4-week plan on explicit confirm', async () => {
    seedReadyGuestState();
    render(<App />);

    // Open Hiểu con -> click Xem bản nháp lộ trình 4 tuần
    fireEvent.click(screen.getByRole('button', { name: /^Hiểu con$/i }));
    fireEvent.click(screen.getByRole('button', { name: /Xem bản nháp lộ trình 4 tuần/i }));

    expect(screen.getByRole('heading', { name: /Bản nháp lộ trình 4 tuần/i })).toBeInTheDocument();

    // Remove the first session in preview so we verify exact edited list persistence
    const deleteButtons = screen.getAllByRole('button', { name: /Xóa buổi/i });
    const initialCount = deleteButtons.length;
    fireEvent.click(deleteButtons[0]!);
    expect(screen.getAllByRole('button', { name: /Xóa buổi/i })).toHaveLength(initialCount - 1);

    // Guest is asked to sign in to Demo account before activating
    fireEvent.click(screen.getByRole('button', { name: /Đăng nhập Demo để lưu & kích hoạt/i }));

    // Choose Demo A -> resolve transfer using guest draft -> returns to 4-week preview WITHOUT auto-activating
    fireEvent.click(await screen.findByRole('button', { name: /Chọn Demo A/i }));
    fireEvent.click(await screen.findByRole('button', { name: /Dùng bản nháp hiện tại/i }));

    expect(
      await screen.findByRole('heading', { name: /Bản nháp lộ trình 4 tuần/i })
    ).toBeInTheDocument();
    expect(screen.getAllByRole('button', { name: /Xóa buổi/i })).toHaveLength(initialCount - 1);
    const activateBtn = screen.getByRole('button', {
      name: /Xác nhận & kích hoạt lộ trình 4 tuần/i,
    });
    expect(activateBtn).toBeInTheDocument();

    // Explicit confirm (and test double click idempotency) -> activates 4-tab active shell
    fireEvent.click(activateBtn);
    fireEvent.click(activateBtn);

    expect(await screen.findByRole('button', { name: /^Hôm nay$/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /^Lịch tập$/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /^Tiến bộ$/i })).toBeInTheDocument();
  });

  it('stays on preview and shows error alert when storage write fails during activation', async () => {
    seedReadyGuestState();
    // Sign in directly via session storage to test signed-in commit failure
    localStorage.setItem(
      'app-cau-vong-demo-session-v1',
      JSON.stringify({ accountId: 'demo-parent-a', signedInAt: '2026-12-03T10:00:00Z' })
    );
    const guestVal = localStorage.getItem(getFamilyWorkspaceKey(GUEST_WORKSPACE))!;
    localStorage.setItem('app-cau-vong-family-v5:demo-parent-a', guestVal);

    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: /^Hiểu con$/i }));
    fireEvent.click(screen.getByRole('button', { name: /Xem bản nháp lộ trình 4 tuần/i }));

    const setItemSpy = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('QuotaExceededError');
    });

    fireEvent.click(screen.getByRole('button', { name: /Xác nhận & kích hoạt lộ trình 4 tuần/i }));
    expect(await screen.findByText(/Không thể lưu lịch vào trình duyệt/i)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /^Hôm nay$/i })).not.toBeInTheDocument();
    setItemSpy.mockRestore();
  });
});
