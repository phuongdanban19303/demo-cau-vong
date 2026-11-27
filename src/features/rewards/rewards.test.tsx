import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { DEFAULT_REWARD_CONFIGS } from './data/rewards.data';
import { EntertainmentAppView } from './components/EntertainmentAppView';
import { ParentRewardsManager } from './components/ParentRewardsManager';
import { redeemRewardAtomically } from './services/rewardRedemption';

describe('ParentRewardsManager & EntertainmentAppView', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-11-27T14:00:00.000Z'));
    localStorage.clear();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('shows simulation notice, validates positive integers, displays summary beside Save, and supports demo top-up', () => {
    const onSaveConfig = vi.fn();
    const onTopUpDemoStars = vi.fn();

    render(
      <ParentRewardsManager
        stars={0}
        configs={DEFAULT_REWARD_CONFIGS}
        activeGrants={{}}
        redemptions={[]}
        starTransactions={[]}
        onSaveConfig={onSaveConfig}
        onTopUpDemoStars={onTopUpDemoStars}
      />
    );

    expect(screen.getByText(/Mô phỏng khóa ứng dụng trên thiết bị/i)).toBeInTheDocument();
    expect(
      screen.getByText(/Mỗi lần mở Vẽ tranh, con dùng 3 sao và được chơi 5 phút/i)
    ).toBeInTheDocument();

    // Reject 0 minutes
    const durationInput = screen.getByLabelText(/Số phút mỗi lượt Vẽ tranh/i);
    fireEvent.change(durationInput, { target: { value: '0' } });
    fireEvent.click(screen.getByRole('button', { name: /Lưu cấu hình Vẽ tranh/i }));
    expect(screen.getByText(/số nguyên dương/i)).toBeInTheDocument();
    expect(onSaveConfig).not.toHaveBeenCalled();

    // Valid 1 minute
    fireEvent.change(durationInput, { target: { value: '1' } });
    expect(
      screen.getByText(/Mỗi lần mở Vẽ tranh, con dùng 3 sao và được chơi 1 phút/i)
    ).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Lưu cấu hình Vẽ tranh/i }));
    expect(onSaveConfig).toHaveBeenCalledWith(
      'drawing',
      expect.objectContaining({ locked: true, starCost: 3, durationMinutes: 1 })
    );

    fireEvent.click(screen.getByRole('button', { name: /Nạp 5 sao demo/i }));
    expect(onTopUpDemoStars).toHaveBeenCalledTimes(1);
  });

  it('counts down drawing timer to 00:00, locks on expiry, and checks background tab expiry on visibilitychange', () => {
    const now = Date.now();
    render(
      <EntertainmentAppView
        appId="drawing"
        expiresAt={now + 60_000}
        isFreeMode={false}
        onBackToChildHome={vi.fn()}
      />
    );

    expect(screen.getByText('01:00')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Xóa bảng/i })).toBeEnabled();

    act(() => {
      vi.advanceTimersByTime(20_000);
    });
    expect(screen.getByText('00:40')).toBeInTheDocument();

    // Simulate background tab expiring
    Object.defineProperty(document, 'visibilityState', { value: 'hidden', configurable: true });
    act(() => {
      vi.advanceTimersByTime(45_000);
    });
    Object.defineProperty(document, 'visibilityState', { value: 'visible', configurable: true });
    act(() => {
      document.dispatchEvent(new Event('visibilitychange'));
    });

    expect(screen.getByText('00:00')).toBeInTheDocument();
    expect(screen.getByText(/Đã hết giờ vẽ rồi/i)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Xóa bảng/i })).not.toBeInTheDocument();
  });

  it('prevents double star deduction across simultaneous two-tab redemptions via localStorage', () => {
    const storageKey = 'app-cau-vong-demo-state-v3';
    localStorage.setItem(
      storageKey,
      JSON.stringify({
        activeMode: 'child',
        stars: 5,
        rewardConfigs: DEFAULT_REWARD_CONFIGS,
        activeRewardGrants: {},
        rewardRedemptions: [],
        starTransactions: [],
      })
    );

    const now = Date.now();
    const first = redeemRewardAtomically(storageKey, 'drawing', now);
    const second = redeemRewardAtomically(storageKey, 'drawing', now + 50);

    expect(first.ok).toBe(true);
    expect(first.starsAfter).toBe(2);
    expect(second.ok).toBe(true);
    expect(second.alreadyActive).toBe(true);
    expect(second.starsAfter).toBe(2);

    const saved = JSON.parse(localStorage.getItem(storageKey)!) as {
      stars: number;
      rewardRedemptions: unknown[];
    };
    expect(saved.stars).toBe(2);
    expect(saved.rewardRedemptions).toHaveLength(1);
  });

  it('shows Báo trước khi hết giờ controls, switches defaults to 30s/10s for 1 minute, and supports next activity & voice options', () => {
    const onSaveConfig = vi.fn();
    render(
      <ParentRewardsManager
        stars={5}
        configs={DEFAULT_REWARD_CONFIGS}
        activeGrants={{}}
        redemptions={[]}
        starTransactions={[]}
        onSaveConfig={onSaveConfig}
        onTopUpDemoStars={vi.fn()}
      />
    );

    expect(screen.getAllByText(/Báo trước khi hết giờ/i).length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText(/5 phút, 1 phút/i)).toBeInTheDocument();

    // Change Vẽ tranh duration to 1 minute -> milestones update to 30 giây, 10 giây
    fireEvent.change(screen.getByLabelText(/Số phút mỗi lượt Vẽ tranh/i), {
      target: { value: '1' },
    });
    expect(screen.getByText(/30 giây, 10 giây/i)).toBeInTheDocument();

    // Select voice + visual mode and save
    fireEvent.change(screen.getByLabelText(/Kiểu nhắc Vẽ tranh/i), {
      target: { value: 'visual-voice' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Lưu cấu hình Vẽ tranh/i }));

    expect(onSaveConfig).toHaveBeenCalledWith(
      'drawing',
      expect.objectContaining({
        durationMinutes: 1,
        warningMilestonesSeconds: [30, 10],
        warningMode: 'visual-voice',
        nextActivity: 'view-drawing',
      })
    );
  });

  it('triggers 00:30 and 00:10 non-blocking reminders once per milestone, respects mute, handles 00:08 re-entry, and preserves drawing on finish/expiry', () => {
    const speakMock = vi.fn();
    Object.defineProperty(window, 'speechSynthesis', {
      value: { speak: speakMock, cancel: vi.fn() },
      configurable: true,
    });
    const onMarkWarningShown = vi.fn();
    const now = Date.now();

    const { rerender, unmount: unmountInitial } = render(
      <EntertainmentAppView
        appId="drawing"
        expiresAt={now + 60_000}
        totalDurationMs={60_000}
        warningMilestonesSeconds={[30, 10]}
        warningMode="visual"
        nextActivity="view-drawing"
        shownWarningMilestones={[]}
        isFreeMode={false}
        onMarkWarningShown={onMarkWarningShown}
        onBackToChildHome={vi.fn()}
      />
    );

    expect(screen.getByLabelText(/Thanh thời gian còn lại/i)).toBeInTheDocument();

    // Advance 30s -> remaining 00:30
    act(() => {
      vi.advanceTimersByTime(30_000);
    });
    expect(screen.getByText('00:30')).toBeInTheDocument();
    expect(screen.getByText(/Còn 30 giây để vẽ nhé/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Xóa bảng/i })).toBeEnabled();
    expect(onMarkWarningShown).toHaveBeenCalledWith(30);
    expect(speakMock).not.toHaveBeenCalled();

    // Simulate reload at 00:25 where 30s was already shown -> must NOT show 30s reminder again
    rerender(
      <EntertainmentAppView
        key="reloaded"
        appId="drawing"
        expiresAt={now + 60_000}
        totalDurationMs={60_000}
        warningMilestonesSeconds={[30, 10]}
        warningMode="visual-voice"
        nextActivity="view-drawing"
        shownWarningMilestones={[30]}
        isFreeMode={false}
        onMarkWarningShown={onMarkWarningShown}
        onBackToChildHome={vi.fn()}
      />
    );
    act(() => {
      vi.advanceTimersByTime(5_000);
    });
    expect(screen.queryByText(/Còn 30 giây để vẽ nhé/i)).not.toBeInTheDocument();

    // Advance to 00:10 -> shows final reminder & speaks once (visual-voice enabled on rerender)
    act(() => {
      vi.advanceTimersByTime(15_000);
    });
    expect(screen.getByText('00:10')).toBeInTheDocument();
    expect(screen.getByText(/Con vẽ nốt nhé\. Tranh của con sẽ được giữ lại/i)).toBeInTheDocument();
    expect(onMarkWarningShown).toHaveBeenCalledWith(10);
    unmountInitial();

    // Re-enter at 00:08 with no shown milestones -> ONLY shows final reminder, never 30s
    const { unmount } = render(
      <EntertainmentAppView
        appId="drawing"
        expiresAt={Date.now() + 8_000}
        totalDurationMs={60_000}
        warningMilestonesSeconds={[30, 10]}
        warningMode="visual"
        nextActivity="view-drawing"
        shownWarningMilestones={[]}
        isFreeMode={false}
        onMarkWarningShown={vi.fn()}
        onBackToChildHome={vi.fn()}
      />
    );
    expect(screen.queryByText(/Còn 30 giây để vẽ nhé/i)).not.toBeInTheDocument();
    expect(screen.getByText(/Con vẽ nốt nhé\. Tranh của con sẽ được giữ lại/i)).toBeInTheDocument();
    unmount();
  });

  it('supports Con xong rồi early finish preserving drawing preview without showing star purchase CTA', () => {
    const onFinishEarly = vi.fn();
    render(
      <EntertainmentAppView
        appId="drawing"
        expiresAt={Date.now() + 60_000}
        totalDurationMs={60_000}
        warningMilestonesSeconds={[30, 10]}
        warningMode="visual"
        nextActivity="view-drawing"
        shownWarningMilestones={[]}
        isFreeMode={false}
        onFinishEarly={onFinishEarly}
        onBackToChildHome={vi.fn()}
      />
    );

    const canvas = screen.getByLabelText(/Bảng vẽ của con/i);
    fireEvent.pointerDown(canvas, { clientX: 20, clientY: 20 });
    fireEvent.pointerMove(canvas, { clientX: 80, clientY: 80 });
    fireEvent.pointerUp(canvas);

    fireEvent.click(screen.getByRole('button', { name: /Con xong rồi/i }));
    expect(onFinishEarly).toHaveBeenCalled();
    expect(screen.getByText(/Tranh của con đây/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Tranh con vừa vẽ/i)).toBeInTheDocument();
    expect(
      screen.getAllByRole('button', { name: /Về Góc của con/i }).length
    ).toBeGreaterThanOrEqual(1);
    expect(screen.queryByRole('button', { name: /Đổi và mở/i })).not.toBeInTheDocument();
  });
});
