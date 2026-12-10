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

it('opens Truyện Xã Hội sub-tab in Góc Học Tập, completes a story, and persists completion across reload', () => {
  const { unmount } = render(<App />);

  const storiesTab = screen.getByRole('tab', { name: 'Truyện Xã Hội' });
  fireEvent.click(storiesTab);

  const library = screen.getByRole('region', { name: 'Thư viện Truyện Xã Hội' });
  expect(within(library).getByText(/Đã đọc 0\/4 truyện/i)).toBeInTheDocument();

  fireEvent.click(
    within(library).getByRole('button', { name: /Đọc truyện Khi nghe tiếng ồn lớn/i })
  );

  const dialog = screen.getByRole('dialog', { name: /Đọc truyện xã hội: Khi nghe tiếng ồn lớn/i });
  expect(within(dialog).getByText(/Trang 1 \/ 4/i)).toBeInTheDocument();

  fireEvent.click(within(dialog).getByRole('button', { name: /Trang tiếp/i }));
  fireEvent.click(within(dialog).getByRole('button', { name: /Trang tiếp/i }));
  fireEvent.click(within(dialog).getByRole('button', { name: /Trang tiếp/i }));
  fireEvent.click(within(dialog).getByRole('button', { name: /Hoàn thành truyện/i }));

  expect(within(dialog).getByText(/Bé Bông đã đọc xong câu chuyện!/i)).toBeInTheDocument();
  fireEvent.click(within(dialog).getByRole('button', { name: /Về thư viện truyện/i }));

  expect(within(library).getByText(/Đã đọc 1\/4 truyện/i)).toBeInTheDocument();

  // Remount to confirm persistence in FamilyState
  unmount();
  render(<App />);
  fireEvent.click(screen.getByRole('tab', { name: 'Truyện Xã Hội' }));
  expect(screen.getByText(/Đã đọc 1\/4 truyện/i)).toBeInTheDocument();
});
