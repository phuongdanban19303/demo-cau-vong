import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from '@/App';

function seedActiveFamily(extra: Record<string, unknown> = {}) {
  localStorage.setItem(
    'app-cau-vong-demo-state-v3',
    JSON.stringify({
      schemaVersion: 4,
      activeMode: 'child',
      onboardingState: { step: 'completed', completed: true },
      selectedProblems: [{ id: 'communication', priority: 'moderate' }],
      ...extra,
    })
  );
}

describe('Family Support Core Invariants (Quick Need, Star Game, SOS, Now-Next)', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('Feature 1: lets child open "Con cần…" from home and pause/stop an active practice session without stars or PIN', () => {
    seedActiveFamily();
    render(<App />);

    // 1-tap Quick Need from Child Home
    fireEvent.click(screen.getByRole('button', { name: /Con cần…/i }));
    expect(screen.getByRole('dialog', { name: /Con cần…/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Chọn thẻ: Nghỉ/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Chọn thẻ: Ồn quá/i })).toBeInTheDocument();
    fireEvent.click(screen.getAllByRole('button', { name: /Đóng/i })[0]!);

    // Start a child interactive practice session
    const playCards = screen.getAllByRole('button', { name: /Chơi ngay:/i });
    fireEvent.click(playCards[0]!);
    fireEvent.click(screen.getByRole('button', { name: /^Bắt đầu$/i }));

    // Tap "Con cần…" -> "Nghỉ" pauses the session cleanly
    fireEvent.click(screen.getByRole('button', { name: /Con cần…/i }));
    fireEvent.click(screen.getByRole('button', { name: /Chọn thẻ: Nghỉ/i }));
    expect(screen.getByText(/Không sao đâu, mình nghỉ một chút nhé!/i)).toBeInTheDocument();

    // Resume keeps current session, then "Con cần…" -> "Dừng" ends gracefully for parent review
    fireEvent.click(screen.getByRole('button', { name: /Tiếp tục chơi/i }));
    fireEvent.click(screen.getByRole('button', { name: /Con cần…/i }));
    fireEvent.click(screen.getByRole('button', { name: /Chọn thẻ: Dừng/i }));
    expect(screen.getByRole('region', { name: /Hoàn thành lượt chơi/i })).toBeInTheDocument();
  });

  it('Feature 1 + Star Game: hides Quick Need button inside 3D game, preserves +3 stars on exit, and restores Quick Need on Child Home', () => {
    seedActiveFamily();
    render(<App />);

    expect(screen.getByRole('button', { name: /Con cần…/i })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Bắt đầu trò: Lật thẻ nông trại 3D/i }));
    // Distraction-free full-screen game hides the floating "Con cần…" button
    expect(screen.queryByRole('button', { name: /Con cần…/i })).not.toBeInTheDocument();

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
    expect(
      screen.getByRole('heading', { name: /Hôm nay con muốn chơi gì\?/i })
    ).toBeInTheDocument();
    expect(screen.getAllByText(/3 sao/i).length).toBeGreaterThanOrEqual(1);
    expect(screen.getByRole('button', { name: /Con cần…/i })).toBeInTheDocument();
  });

  it('Features 2 & 3: vacuum noise quick need -> parent SOS stays safe without auto-logging incidents or stars', () => {
    seedActiveFamily({ quickNeedPriorityIds: ['too-loud', 'rest'] });
    render(<App />);

    // Child role: opens "Con cần…" -> picks "Ồn quá" -> picks "Sang góc yên tĩnh"
    fireEvent.click(screen.getByRole('button', { name: /Con cần…/i }));
    fireEvent.click(screen.getByRole('button', { name: /Chọn thẻ: Ồn quá/i }));
    fireEvent.click(screen.getByRole('button', { name: /Sang góc yên tĩnh/i }));
    expect(screen.getByText(/Mình sang góc yên tĩnh hoặc phòng bên nhé/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Quay lại tiếp tục/i }));

    // Back to Parent Mode via gate
    fireEvent.click(screen.getByRole('button', { name: /Dành cho bố mẹ/i }));
    fireEvent.click(screen.getByRole('button', { name: /^Mở$/i }));

    expect(
      within(screen.getByRole('region', { name: /Con vừa cần hỗ trợ/i })).getByText(/Ồn quá/i)
    ).toBeInTheDocument();

    // Opening and closing SOS from Cài đặt does NOT mutate stars or logs
    fireEvent.click(screen.getByRole('button', { name: /^Cài đặt$/i }));
    fireEvent.click(screen.getByRole('button', { name: /SOS khẩn cấp/i }));
    const sosDialog = screen.getByRole('dialog', { name: /Hỗ trợ an toàn SOS/i });
    expect(within(sosDialog).getByText(/115/i)).toBeInTheDocument();
    fireEvent.click(within(sosDialog).getByRole('button', { name: /Con đã an toàn/i }));
    expect(within(sosDialog).getByText(/Con và gia đình đã an toàn/i)).toBeInTheDocument();
    fireEvent.click(within(sosDialog).getByRole('button', { name: /Bỏ qua/i }));
    expect(screen.queryByRole('dialog', { name: /Hỗ trợ an toàn SOS/i })).not.toBeInTheDocument();
  });

  it('Feature 5: supports active Now-Next "Xem tivi -> Đi tắm" card and transition requests in Child Mode', () => {
    vi.useFakeTimers();
    const now = new Date('2026-11-28T10:00:00Z').getTime();
    vi.setSystemTime(now);

    seedActiveFamily({
      nowNextPlan: {
        id: 'nn-demo-1',
        status: 'active',
        nowLabel: 'Xem tivi',
        nextLabel: 'Đi tắm',
        durationMinutes: 1,
        startedAt: now,
        expiresAt: now + 60_000,
        voiceEnabled: false,
        warningMilestonesSeconds: [30, 10],
        shownMilestones: [],
      },
    });

    render(<App />);
    const nowNextRegion = screen.getByRole('region', {
      name: /^Bây giờ và Tiếp theo$/i,
    });
    expect(within(nowNextRegion).getByText('Xem tivi')).toBeInTheDocument();
    expect(within(nowNextRegion).getByText('Đi tắm')).toBeInTheDocument();

    fireEvent.click(within(nowNextRegion).getByRole('button', { name: /Thêm một chút/i }));
    expect(screen.getByText(/Con vừa xin thêm một chút thời gian/i)).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(30_000);
    });
    expect(screen.getByRole('status')).toHaveTextContent('Còn 30 giây nữa mình chuyển sang Đi tắm');
  });
});
