import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { DEFAULT_REWARD_CONFIGS } from './data/rewards.data';
import { EntertainmentAppView } from './components/EntertainmentAppView';
import { ParentRewardsManager } from './components/ParentRewardsManager';
import { redeemRewardAtomically } from './services/rewardRedemption';
import { App } from '@/App';

describe('ParentRewardsManager & EntertainmentAppView', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-11-27T14:00:00.000Z'));
    localStorage.clear();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  it('opens the quick need board from the redemption dialog without spending stars', () => {
    localStorage.setItem(
      'app-cau-vong-demo-state-v3',
      JSON.stringify({
        schemaVersion: 4,
        activeMode: 'child',
        onboardingState: { step: 'completed', completed: true },
      })
    );
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: 'Vẽ tranh' }));
    const dialog = screen.getByRole('dialog', { name: 'Vẽ tranh' });
    fireEvent.click(within(dialog).getByRole('button', { name: 'Con cần…' }));
    expect(screen.getByRole('dialog', { name: 'Con cần…' })).toBeInTheDocument();
    expect(screen.queryByRole('dialog', { name: 'Vẽ tranh' })).not.toBeInTheDocument();
  });

  it('stops active media and waits for the child to restart playback after a rest', () => {
    const props = {
      appId: 'music' as const,
      isFreeMode: true,
      onBackToChildHome: vi.fn(),
      onSaveDrawing: vi.fn(),
    };
    const { rerender } = render(<EntertainmentAppView {...props} />);
    fireEvent.click(screen.getByRole('button', { name: 'Phát nhạc' }));
    expect(screen.getByRole('button', { name: 'Dừng nhạc' })).toBeInTheDocument();
    rerender(<EntertainmentAppView {...props} {...{ paused: true }} />);
    rerender(<EntertainmentAppView {...props} />);
    expect(screen.getByRole('button', { name: 'Phát nhạc' })).toBeInTheDocument();
  });

  it('silences playing music when the child chooses too loud and keeps it stopped until replay', () => {
    const close = vi.fn().mockResolvedValue(undefined);
    const tone = {
      connect: vi.fn(),
      start: vi.fn(),
      stop: vi.fn(),
      frequency: { value: 0 },
      type: 'sine',
    };
    vi.stubGlobal(
      'AudioContext',
      class {
        currentTime = 0;
        destination = {};
        close = close;
        createOscillator = () => tone;
        createGain = () => ({
          connect: vi.fn(),
          gain: { setValueAtTime: vi.fn(), exponentialRampToValueAtTime: vi.fn() },
        });
      }
    );
    localStorage.setItem(
      'app-cau-vong-demo-state-v3',
      JSON.stringify({
        activeMode: 'child',
        rewardConfigs: {
          ...DEFAULT_REWARD_CONFIGS,
          music: { ...DEFAULT_REWARD_CONFIGS.music, locked: false },
        },
      })
    );
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: 'Nghe nhạc' }));
    fireEvent.click(screen.getByRole('button', { name: 'Phát nhạc' }));
    expect(tone.start).toHaveBeenCalledTimes(1);
    fireEvent.click(screen.getByRole('button', { name: 'Con cần…' }));
    fireEvent.click(screen.getByRole('button', { name: 'Chọn thẻ: Ồn quá' }));
    expect(close).toHaveBeenCalledTimes(1);
    expect(screen.getByRole('button', { name: 'Sang góc yên tĩnh' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Quay lại tiếp tục' }));
    act(() => vi.advanceTimersByTime(2_000));
    expect(tone.start).toHaveBeenCalledTimes(1);
    fireEvent.click(screen.getByRole('button', { name: 'Chơi tiếp' }));
    expect(screen.getByRole('button', { name: 'Phát nhạc' })).toBeInTheDocument();
  });

  it('renders compact 1-button summary initially, opens entertainment selector on click, validates positive integers, displays summary beside Save, and supports demo top-up', () => {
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

    // Compact summary card only — no inline forms or top-up button until clicked
    expect(screen.getByRole('button', { name: /Cấu hình giờ giải trí/i })).toBeInTheDocument();
    expect(screen.queryByLabelText(/Số phút mỗi lượt Vẽ tranh/i)).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Nạp 5 sao demo/i })).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Cấu hình giờ giải trí/i }));

    expect(screen.getByText(/Mô phỏng khóa ứng dụng trên thiết bị/i)).toBeInTheDocument();
    expect(screen.getByRole('tablist', { name: /Chọn hình thức giải trí/i })).toBeInTheDocument();
    // Defaults to Xem hoạt hình tab; Vẽ tranh form is hidden until selected
    expect(screen.getByLabelText(/Số phút mỗi lượt Xem hoạt hình/i)).toBeInTheDocument();
    expect(screen.queryByLabelText(/Số phút mỗi lượt Vẽ tranh/i)).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('tab', { name: /Vẽ tranh/i }));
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

  it('serializes concurrent redemptions for different apps and only buys the same grant once', async () => {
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
    let releaseLock!: () => void;
    let queue = new Promise<void>((resolve) => {
      releaseLock = resolve;
    });
    const names: string[] = [];
    const locks = {
      request: (name: string, action: () => unknown) => {
        names.push(name);
        const transaction = queue.then(action);
        queue = transaction.then(() => undefined);
        return transaction;
      },
    };
    vi.stubGlobal('navigator', Object.create(navigator, { locks: { value: locks } }));
    const pending = Promise.all([
      redeemRewardAtomically(storageKey, 'drawing', now),
      redeemRewardAtomically(storageKey, 'drawing', now + 50),
      redeemRewardAtomically(storageKey, 'music', now + 50),
    ]);
    expect(names).toEqual([storageKey, storageKey, storageKey]);
    expect(JSON.parse(localStorage.getItem(storageKey)!).stars).toBe(5);
    releaseLock();
    const [first, second, music] = await pending;

    expect(first.ok).toBe(true);
    expect(first.starsAfter).toBe(2);
    expect(second.ok).toBe(true);
    expect(second.alreadyActive).toBe(true);
    expect(second.starsAfter).toBe(2);

    const saved = JSON.parse(localStorage.getItem(storageKey)!) as {
      stars: number;
      rewardRedemptions: unknown[];
    };
    expect(music.ok).toBe(true);
    expect(saved.stars).toBe(0);
    expect(saved.rewardRedemptions).toHaveLength(2);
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

    fireEvent.click(screen.getByRole('button', { name: /Cấu hình giờ giải trí/i }));

    expect(screen.getAllByText(/Báo trước khi hết giờ/i).length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText(/5 phút, 1 phút/i)).toBeInTheDocument();

    // Select Vẽ tranh and change duration to 1 minute -> milestones update to 30 giây, 10 giây
    fireEvent.click(screen.getByRole('tab', { name: /Vẽ tranh/i }));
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

  it('keeps the first visual warning consistent with the live countdown', () => {
    render(
      <EntertainmentAppView
        appId="drawing"
        isFreeMode={false}
        expiresAt={Date.now() + 60_000}
        warningMilestonesSeconds={[30, 10]}
        onBackToChildHome={vi.fn()}
      />
    );
    act(() => vi.advanceTimersByTime(30_000));
    act(() => vi.advanceTimersByTime(19_000));
    expect(screen.getByText('00:11')).toBeInTheDocument();
    expect(screen.queryByText(/Còn 30 giây để vẽ/)).not.toBeInTheDocument();
    expect(screen.getByRole('status', { name: /Còn 11 giây/i })).toBeInTheDocument();
  });

  it('persists a legacy plan date on first read and preserves newer wallet data on old storage events', () => {
    const legacyKey = 'app-cau-vong-demo-state-v3';
    const v5Key = 'app-cau-vong-family-v5:guest';
    localStorage.setItem(legacyKey, JSON.stringify({ activeMode: 'child', stars: 4 }));
    render(<App />);
    const migrated = JSON.parse(localStorage.getItem(v5Key)!);
    expect(migrated.roadmapStartDate).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    vi.setSystemTime(new Date('2026-12-15T14:00:00Z'));
    localStorage.setItem(v5Key, JSON.stringify({ ...migrated, activeMode: 'child', stars: 12 }));
    act(() =>
      window.dispatchEvent(new StorageEvent('storage', { key: v5Key, newValue: '{"stars":4}' }))
    );
    expect(JSON.parse(localStorage.getItem(v5Key)!)).toMatchObject({
      roadmapStartDate: migrated.roadmapStartDate,
      stars: 12,
    });
  });

  it('stops a mounted app after early completion in another tab', () => {
    const props = {
      appId: 'drawing' as const,
      isFreeMode: false,
      expiresAt: Date.now() + 60_000,
      onBackToChildHome: vi.fn(),
    };
    const { rerender } = render(<EntertainmentAppView {...props} />);
    expect(screen.getByLabelText('Bảng vẽ của con')).toBeInTheDocument();
    rerender(<EntertainmentAppView {...props} finishedEarly />);
    expect(screen.queryByLabelText('Bảng vẽ của con')).not.toBeInTheDocument();
  });

  it('renders saved lines on the live drawing and keeps a line held through expiry', () => {
    const save = vi.fn();
    const saved = [
      {
        color: '#123456',
        points: [
          { x: 10, y: 10 },
          { x: 20, y: 20 },
        ],
      },
    ];
    render(
      <EntertainmentAppView
        appId="drawing"
        isFreeMode={false}
        expiresAt={Date.now() + 60_000}
        savedDrawingStrokes={saved}
        onSaveDrawing={save}
        onBackToChildHome={vi.fn()}
      />
    );
    const board = screen.getByLabelText('Bảng vẽ của con');
    expect(board.querySelector('[stroke="#123456"]')).toBeInTheDocument();
    fireEvent.pointerDown(board);
    fireEvent.pointerMove(board);
    act(() => vi.advanceTimersByTime(60_000));
    expect(save).toHaveBeenLastCalledWith(undefined, [saved[0], expect.any(Object)]);
    expect(
      screen.getByLabelText('Tranh con vừa vẽ').querySelectorAll('polyline,circle')
    ).toHaveLength(2);
  });

  it('honors the chosen destination and shows early completion before the original deadline', () => {
    const key = 'app-cau-vong-demo-state-v3';
    localStorage.setItem(
      key,
      JSON.stringify({
        activeMode: 'child',
        stars: 5,
        selectedProblems: [{ id: 'communication', priority: 'moderate' }],
        rewardConfigs: {
          ...DEFAULT_REWARD_CONFIGS,
          drawing: { ...DEFAULT_REWARD_CONFIGS.drawing, nextActivity: 'pick-activity' },
        },
      })
    );
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: 'Vẽ tranh' }));
    fireEvent.click(screen.getByRole('button', { name: 'Đổi và mở' }));
    fireEvent.click(screen.getByRole('button', { name: 'Con xong rồi' }));
    fireEvent.click(screen.getByRole('button', { name: 'Chọn hoạt động mới' }));
    expect(screen.getByRole('heading', { name: 'Con muốn chơi nhóm nào?' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Dành cho bố mẹ' }));
    fireEvent.click(screen.getByRole('button', { name: 'Mở' }));
    fireEvent.click(screen.getByRole('button', { name: /Cài đặt phụ huynh/i }));
    fireEvent.click(screen.getByRole('button', { name: /Cấu hình giờ giải trí/i }));
    fireEvent.click(screen.getByRole('button', { name: /Xem lịch sử đổi giờ & ví sao/i }));
    expect(screen.getByText('Đã kết thúc sớm')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('tab', { name: /Vẽ tranh/i }));
    fireEvent.click(screen.getByLabelText('Khóa bằng sao Vẽ tranh'));
    fireEvent.click(screen.getByLabelText('Lưu cấu hình Vẽ tranh'));
    fireEvent.click(screen.getByRole('button', { name: /Quay lại cài đặt/i }));
    expect(screen.getByText('Thông tin ban đầu của bé')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /^Đóng$/i }));
    fireEvent.click(screen.getByRole('button', { name: /Sang Góc của con/ }));
    fireEvent.click(screen.getByRole('button', { name: 'Vẽ tranh' }));
    expect(screen.getByLabelText('Bảng vẽ của con')).toBeInTheDocument();
  });

  it('defaults to visual-voice reminders, renders playful hourglass countdown, and supports voice preview & replay', () => {
    const speakMock = vi.fn();
    const viVoice = { name: 'Google Tiếng Việt', lang: 'vi-VN' } as SpeechSynthesisVoice;
    class MockUtterance {
      text: string;
      lang = '';
      rate = 1;
      pitch = 1;
      volume = 1;
      voice: SpeechSynthesisVoice | null = null;
      constructor(text: string) {
        this.text = text;
      }
    }
    Object.defineProperty(window, 'SpeechSynthesisUtterance', {
      value: MockUtterance,
      configurable: true,
    });
    Object.defineProperty(window, 'speechSynthesis', {
      value: {
        speak: speakMock,
        cancel: vi.fn(),
        getVoices: () => [viVoice],
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
      },
      configurable: true,
    });

    expect(DEFAULT_REWARD_CONFIGS.drawing.warningMode).toBe('visual-voice');
    expect(DEFAULT_REWARD_CONFIGS.music.warningMode).toBe('visual-voice');
    expect(DEFAULT_REWARD_CONFIGS.cartoon.warningMode).toBe('visual-voice');

    const { unmount } = render(
      <ParentRewardsManager
        stars={5}
        configs={DEFAULT_REWARD_CONFIGS}
        activeGrants={{}}
        redemptions={[]}
        starTransactions={[]}
        onSaveConfig={vi.fn()}
        onTopUpDemoStars={vi.fn()}
      />
    );
    fireEvent.click(screen.getByRole('button', { name: /Cấu hình giờ giải trí/i }));
    fireEvent.click(screen.getByRole('tab', { name: /Vẽ tranh/i }));
    fireEvent.click(screen.getByRole('button', { name: /Nghe thử giọng nhắc Vẽ tranh/i }));
    expect(speakMock).toHaveBeenLastCalledWith(
      expect.objectContaining({
        text: expect.stringMatching(/Còn 15 giây để vẽ nhé/i),
      })
    );
    unmount();

    const now = Date.now();
    const { container } = render(
      <EntertainmentAppView
        appId="drawing"
        expiresAt={now + 60_000}
        totalDurationMs={60_000}
        warningMilestonesSeconds={[30, 10]}
        warningMode={DEFAULT_REWARD_CONFIGS.drawing.warningMode}
        nextActivity="view-drawing"
        shownWarningMilestones={[]}
        isFreeMode={false}
        onBackToChildHome={vi.fn()}
      />
    );

    expect(container.querySelector('.reward-hourglass-svg')).toBeInTheDocument();
    expect(container.querySelector('.reward-hourglass-stream')).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(30_000);
    });
    expect(speakMock).toHaveBeenLastCalledWith(
      expect.objectContaining({
        text: 'Còn 30 giây để vẽ nhé',
      })
    );
    fireEvent.click(screen.getByRole('button', { name: /Nghe nhắc nhở/i }));
    expect(speakMock).toHaveBeenLastCalledWith(
      expect.objectContaining({
        text: 'Còn 30 giây để vẽ nhé',
      })
    );
  });

  it('continues speaking entertainment milestone and expiry alerts automatically after exiting to Child Home', () => {
    const speakMock = vi.fn();
    const viVoice = { name: 'Google Tiếng Việt', lang: 'vi-VN' } as SpeechSynthesisVoice;
    class MockUtterance {
      text: string;
      lang = '';
      rate = 1;
      pitch = 1;
      volume = 1;
      voice: SpeechSynthesisVoice | null = null;
      constructor(text: string) {
        this.text = text;
      }
    }
    Object.defineProperty(window, 'SpeechSynthesisUtterance', {
      value: MockUtterance,
      configurable: true,
    });
    Object.defineProperty(window, 'speechSynthesis', {
      value: {
        speak: speakMock,
        cancel: vi.fn(),
        getVoices: () => [viVoice],
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
      },
      configurable: true,
    });

    const storageKey = 'app-cau-vong-demo-state-v3';
    localStorage.setItem(
      storageKey,
      JSON.stringify({
        activeMode: 'child',
        stars: 5,
        selectedProblems: [{ id: 'communication', priority: 'moderate' }],
        rewardConfigs: {
          ...DEFAULT_REWARD_CONFIGS,
          music: {
            ...DEFAULT_REWARD_CONFIGS.music,
            durationMinutes: 1,
            warningMilestonesSeconds: [30, 10],
          },
        },
      })
    );

    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: 'Nghe nhạc' }));
    fireEvent.click(screen.getByRole('button', { name: 'Đổi và mở' }));
    // Exit back to Child Home before the 30s milestone hits
    fireEvent.click(screen.getByRole('button', { name: /Về Góc của con/i }));

    act(() => {
      vi.advanceTimersByTime(30_000);
    });
    expect(speakMock).toHaveBeenLastCalledWith(
      expect.objectContaining({
        text: 'Còn 30 giây để nghe nhạc nhé',
      })
    );
    expect(
      screen.getByRole('status', { name: /Còn 30 giây để nghe nhạc nhé/i })
    ).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(30_000);
    });
    expect(speakMock).toHaveBeenLastCalledWith(
      expect.objectContaining({
        text: 'Đã hết giờ nghe nhạc rồi',
      })
    );
  });

  it('alerts both drawing and cartoon timers when both are redeemed concurrently and cartoon is currently open', () => {
    const speakMock = vi.fn();
    const viVoice = { name: 'Google Tiếng Việt', lang: 'vi-VN' } as SpeechSynthesisVoice;
    class MockUtterance {
      text: string;
      lang = '';
      rate = 1;
      pitch = 1;
      volume = 1;
      voice: SpeechSynthesisVoice | null = null;
      constructor(text: string) {
        this.text = text;
      }
    }
    Object.defineProperty(window, 'SpeechSynthesisUtterance', {
      value: MockUtterance,
      configurable: true,
    });
    Object.defineProperty(window, 'speechSynthesis', {
      value: {
        speak: speakMock,
        cancel: vi.fn(),
        getVoices: () => [viVoice],
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
      },
      configurable: true,
    });

    const storageKey = 'app-cau-vong-demo-state-v3';
    localStorage.setItem(
      storageKey,
      JSON.stringify({
        activeMode: 'child',
        stars: 15,
        rewardConfigs: {
          ...DEFAULT_REWARD_CONFIGS,
          drawing: {
            ...DEFAULT_REWARD_CONFIGS.drawing,
            durationMinutes: 1,
            warningMilestonesSeconds: [30, 10],
          },
          cartoon: {
            ...DEFAULT_REWARD_CONFIGS.cartoon,
            durationMinutes: 1,
            warningMilestonesSeconds: [30, 10],
          },
        },
      })
    );

    render(<App />);
    // Redeem Vẽ tranh first, exit back to Child Home, then redeem Xem hoạt hình and stay inside Xem hoạt hình
    fireEvent.click(screen.getByRole('button', { name: 'Vẽ tranh' }));
    fireEvent.click(screen.getByRole('button', { name: 'Đổi và mở' }));
    fireEvent.click(screen.getByRole('button', { name: /Về Góc của con/i }));

    fireEvent.click(screen.getByRole('button', { name: 'Xem hoạt hình' }));
    fireEvent.click(screen.getByRole('button', { name: 'Đổi và mở' }));

    act(() => {
      vi.advanceTimersByTime(30_000);
    });

    const spokenTexts = speakMock.mock.calls.map((call) => (call[0] as MockUtterance).text);
    expect(spokenTexts).toContain('Còn 30 giây để vẽ nhé');
    expect(spokenTexts).toContain('Còn 30 giây để xem hoạt hình nhé');
  });

  it('caps reward and star history lists initially to 5 items with filter pills and expand toggle', () => {
    const now = Date.now();
    const redemptions = Array.from({ length: 7 }, (_, idx) => ({
      id: `red-${idx + 1}`,
      appId: (idx % 2 === 0 ? 'drawing' : 'music') as 'drawing' | 'music',
      appName: idx % 2 === 0 ? 'Vẽ tranh' : 'Nghe nhạc',
      starCost: idx % 2 === 0 ? 3 : 2,
      durationMinutes: 5,
      grantedAt: now - (idx + 1) * 600_000,
      expiresAt: now - idx * 600_000 - 300_000,
    }));
    const starTransactions = Array.from({ length: 7 }, (_, idx) => ({
      id: `tx-${idx + 1}`,
      kind: (idx % 2 === 0 ? 'activity' : 'reward') as 'activity' | 'reward',
      delta: idx % 2 === 0 ? 1 : -3,
      label: `Giao dịch số ${idx + 1}`,
      createdAt: new Date(now - idx * 60_000).toISOString(),
    }));

    render(
      <ParentRewardsManager
        stars={10}
        configs={DEFAULT_REWARD_CONFIGS}
        activeGrants={{}}
        redemptions={redemptions}
        starTransactions={starTransactions}
        onSaveConfig={vi.fn()}
        onTopUpDemoStars={vi.fn()}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: /Cấu hình giờ giải trí/i }));
    fireEvent.click(screen.getByRole('button', { name: /Xem lịch sử đổi giờ & ví sao/i }));

    expect(screen.getByText('7 lượt')).toBeInTheDocument();
    expect(screen.getByText('7 giao dịch')).toBeInTheDocument();

    // Only first 5 transactions shown initially
    expect(screen.getByText('Giao dịch số 5')).toBeInTheDocument();
    expect(screen.queryByText('Giao dịch số 6')).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Xem tất cả \(7 giao dịch\)/i }));
    expect(screen.getByText('Giao dịch số 7')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /- Đổi sao/i }));
    expect(screen.queryByText('Giao dịch số 1')).not.toBeInTheDocument();
    expect(screen.getByText('Giao dịch số 2')).toBeInTheDocument();
  });

  it('prevents concurrent reward redemptions from spending below zero under the shared lock', async () => {
    const key = 'app-cau-vong-demo-state-v3';
    localStorage.setItem(
      key,
      JSON.stringify({
        schemaVersion: 4,
        stars: 3,
        rewardConfigs: DEFAULT_REWARD_CONFIGS,
        activeRewardGrants: {},
        rewardRedemptions: [],
        starTransactions: [],
      })
    );

    const [first, second] = await Promise.all([
      redeemRewardAtomically(key, 'drawing'),
      redeemRewardAtomically(key, 'music'),
    ]);

    expect(first.ok).toBe(true);
    expect(second.ok).toBe(false);
    expect(second.reason).toBe('insufficient-stars');
    const saved = JSON.parse(localStorage.getItem(key) ?? '{}');
    expect(saved.stars).toBe(0);
    expect(saved.rewardRedemptions).toHaveLength(1);
  });
});
