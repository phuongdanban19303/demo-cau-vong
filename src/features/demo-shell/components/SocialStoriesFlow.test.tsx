import { fireEvent, render, screen, within } from '@testing-library/react';
import { beforeEach, expect, it, vi } from 'vitest';
import { App } from '@/App';
import { DEMO_SESSION_STORAGE_KEY, getFamilyWorkspaceKey } from '@/services/familyWorkspace';

vi.mock('@/utils/vietnameseSpeech', () => ({
  speakVietnamese: vi.fn(),
  stopVietnameseSpeech: vi.fn(),
  unlockSpeechAudio: vi.fn(),
}));

const workspaceKey = getFamilyWorkspaceKey({
  kind: 'demo-account',
  accountId: 'demo-parent-b',
});

beforeEach(() => {
  localStorage.clear();
  const nowIso = new Date().toISOString();
  localStorage.setItem(
    DEMO_SESSION_STORAGE_KEY,
    JSON.stringify({ accountId: 'demo-parent-b', signedInAt: nowIso })
  );
  localStorage.setItem(
    workspaceKey,
    JSON.stringify({
      schemaVersion: 5,
      activeMode: 'parent',
      parentTab: 'materials',
      profileSavedAt: nowIso,
      childProfile: {
        name: 'Bé Bông',
        birthDate: '2022-06-15',
        companionName: 'Mẹ',
        preferredSlots: ['morning'],
      },
      onboardingState: { step: 'completed', completed: true },
    })
  );
});

it('opens Truyện Xã Hội sub-tab in Góc Học Tập, completes practice videos, and persists completion across reload', () => {
  const pauseSpy = vi
    .spyOn(HTMLMediaElement.prototype, 'pause')
    .mockImplementation(() => undefined);
  const { unmount } = render(<App />);

  const storiesTab = screen.getByRole('tab', { name: 'Truyện Xã Hội' });
  fireEvent.click(storiesTab);

  const library = screen.getByRole('region', { name: 'Thư viện Truyện Xã Hội' });
  expect(within(library).getByText(/Đã xem 0\/4 video/i)).toBeInTheDocument();

  // 1. Complete 2-way interactive practice video for Khi nghe tiếng ồn lớn
  fireEvent.click(
    within(library).getByRole('button', { name: /Xem video thực hành Khi nghe tiếng ồn lớn/i })
  );

  const videoDialog = screen.getByRole('dialog', {
    name: /Video thực hành cùng con: Khi nghe tiếng ồn lớn/i,
  });
  expect(within(videoDialog).getByTestId('practice-stage-backdrop')).toBeInTheDocument();
  fireEvent.click(within(videoDialog).getByRole('button', { name: /Hoàn thành thực hành/i }));

  expect(within(videoDialog).getByText(/Bé Bông đã xem và thực hành xong!/i)).toBeInTheDocument();
  fireEvent.click(within(videoDialog).getByRole('button', { name: /Về thư viện truyện/i }));
  expect(within(library).getByText(/Đã xem 1\/4 video/i)).toBeInTheDocument();

  // 2. Complete 2-way interactive practice video for Chờ đến lượt chơi
  fireEvent.click(
    within(library).getByRole('button', { name: /Xem video thực hành Chờ đến lượt chơi/i })
  );
  const waitTurnDialog = screen.getByRole('dialog', {
    name: /Video thực hành cùng con: Chờ đến lượt chơi/i,
  });
  expect(within(waitTurnDialog).getByTestId('practice-stage-backdrop')).toBeInTheDocument();
  expect(
    within(waitTurnDialog).getByRole('group', { name: /Chọn nhanh 4 ngôi sao thực hành/i })
  ).toBeInTheDocument();
  fireEvent.click(within(waitTurnDialog).getByRole('button', { name: /Hoàn thành thực hành/i }));
  expect(
    within(waitTurnDialog).getByText(/Bé Bông đã xem và thực hành xong!/i)
  ).toBeInTheDocument();
  expect(within(waitTurnDialog).getByText(/4 ngôi sao “Chờ đến lượt chơi”/i)).toBeInTheDocument();
  fireEvent.click(within(waitTurnDialog).getByRole('button', { name: /Về thư viện truyện/i }));

  expect(within(library).getByText(/Đã xem 2\/4 video/i)).toBeInTheDocument();

  // Remount to confirm persistence in FamilyState
  unmount();
  render(<App />);
  fireEvent.click(screen.getByRole('tab', { name: 'Truyện Xã Hội' }));
  expect(screen.getByText(/Đã xem 2\/4 video/i)).toBeInTheDocument();
  pauseSpy.mockRestore();
});
