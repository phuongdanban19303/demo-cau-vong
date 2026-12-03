import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { App } from '@/App';
import { createDefaultNowNextPlan } from '@/features/now-next';
import {
  speakVietnamese,
  playGentleTransitionChime,
  unlockSpeechAudio,
} from '@/utils/vietnameseSpeech';

vi.mock('@/utils/vietnameseSpeech', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/utils/vietnameseSpeech')>();
  return {
    ...actual,
    speakVietnamese: vi.fn(),
    playGentleTransitionChime: vi.fn(),
    unlockSpeechAudio: vi.fn(),
  };
});
beforeEach(() => {
  localStorage.clear();
  vi.useFakeTimers();
  vi.clearAllMocks();
});
afterEach(() => vi.useRealTimers());

it('enables card speech from a phone tap, persists it, and lets the child silence it again', () => {
  localStorage.setItem(
    'app-cau-vong-demo-state-v3',
    JSON.stringify({
      activeMode: 'child',
      remindersMuted: true,
      quickNeedSoundEnabled: false,
    })
  );
  const view = render(<App />);
  fireEvent.click(screen.getByRole('button', { name: 'Con cần…' }));
  fireEvent.click(screen.getByRole('button', { name: 'Bật âm thanh' }));
  expect(unlockSpeechAudio).toHaveBeenCalled();
  expect(speakVietnamese).toHaveBeenCalled();
  expect(vi.mocked(unlockSpeechAudio).mock.invocationCallOrder[0]).toBeLessThan(
    vi.mocked(speakVietnamese).mock.invocationCallOrder[0]!
  );
  expect(JSON.parse(localStorage.getItem('app-cau-vong-family-v5:guest')!)).toMatchObject({
    remindersMuted: false,
    quickNeedSoundEnabled: true,
    needRequests: [],
  });
  view.unmount();
  render(<App />);
  fireEvent.click(screen.getByRole('button', { name: 'Con cần…' }));
  expect(screen.getByRole('button', { name: 'Tắt âm thanh' })).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: 'Chọn thẻ: Giúp con' }));
  expect(speakVietnamese).toHaveBeenLastCalledWith(
    'Con cần người lớn hỗ trợ',
    expect.objectContaining({ enabled: true })
  );
  fireEvent.click(screen.getByRole('button', { name: 'Tắt âm thanh' }));
  expect(screen.getByRole('button', { name: 'Bật âm thanh' })).toBeInTheDocument();
  expect(
    JSON.parse(localStorage.getItem('app-cau-vong-family-v5:guest')!).quickNeedSoundEnabled
  ).toBe(false);
  fireEvent.click(screen.getByRole('button', { name: 'Bật âm thanh' }));
  fireEvent.click(screen.getByRole('button', { name: 'Chọn lại thẻ khác' }));
  vi.mocked(speakVietnamese).mockClear();
  fireEvent.click(screen.getByRole('button', { name: 'Chọn thẻ: Ồn quá' }));
  expect(speakVietnamese).not.toHaveBeenCalled();
  expect(screen.getByRole('button', { name: 'Bật âm thanh' })).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: 'Bật âm thanh' }));
  expect(JSON.parse(localStorage.getItem('app-cau-vong-family-v5:guest')!).remindersMuted).toBe(
    false
  );
});

it('keeps reminder audio muted across reload until the child explicitly enables it', () => {
  localStorage.setItem(
    'app-cau-vong-demo-state-v3',
    JSON.stringify({
      activeMode: 'child',
      nowNextPlan: {
        ...createDefaultNowNextPlan(),
        status: 'active',
        nowLabel: 'Chơi',
        nextLabel: 'Tắm',
        startedAt: Date.now(),
        expiresAt: Date.now() + 60_000,
        voiceEnabled: true,
        warningMilestonesSeconds: [30, 10],
      },
    })
  );
  const view = render(<App />);
  fireEvent.click(screen.getByRole('button', { name: 'Con cần…' }));
  fireEvent.click(screen.getByRole('button', { name: 'Chọn thẻ: Ồn quá' }));
  fireEvent.click(screen.getByRole('button', { name: 'Quay lại tiếp tục' }));
  view.unmount();
  render(<App />);
  vi.mocked(speakVietnamese).mockClear();
  vi.mocked(playGentleTransitionChime).mockClear();
  act(() => vi.advanceTimersByTime(30_000));
  expect(screen.getByRole('status')).toHaveTextContent('30 giây');
  expect(speakVietnamese).not.toHaveBeenCalled();
  expect(playGentleTransitionChime).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole('button', { name: 'Bật lại âm báo' }));
  act(() => vi.advanceTimersByTime(20_000));
  expect(speakVietnamese).toHaveBeenCalled();
  expect(playGentleTransitionChime).toHaveBeenCalled();
});
