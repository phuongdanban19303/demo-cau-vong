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
  const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);

  localStorage.setItem(
    DEMO_SESSION_STORAGE_KEY,
    JSON.stringify({ accountId: 'demo-parent-b', signedInAt: nowIso })
  );
  localStorage.setItem(
    workspaceKey,
    JSON.stringify({
      schemaVersion: 5,
      activeMode: 'parent',
      parentTab: 'progress',
      profileSavedAt: nowIso,
      roadmapStartDate: thirtyDaysAgo,
      childProfile: {
        name: 'Bé Bông',
        birthDate: '2022-06-15',
        companionName: 'Mẹ',
        preferredSlots: ['morning'],
      },
      onboardingState: { step: 'completed', completed: true },
      dailyCheckIns: [
        {
          id: 'ci-m-1',
          category: 'communication',
          observation: 'Chỉ tay xin đồ',
          note: '',
          recordedAt: nowIso,
        },
        {
          id: 'ci-m-2',
          category: 'sleep',
          observation: 'Ngủ thẳng giấc',
          note: '',
          recordedAt: nowIso,
        },
      ],
      completedSocialStoryIds: ['haircut'],
    })
  );
});

it('displays SkillMasteryMap and 4-week reassessment CTA in Tiến bộ tab and opens profile editor on reassess', () => {
  render(<App />);

  const masterySection = screen.getByRole('region', { name: 'Bản đồ thành thạo 5 kỹ năng' });
  expect(within(masterySection).getByText('Biểu đồ 5 nhóm kỹ năng')).toBeInTheDocument();
  expect(within(masterySection).getByText('Chi tiết tiến bộ từng lĩnh vực')).toBeInTheDocument();
  expect(within(masterySection).getAllByText('1 truyện xã hội').length).toBeGreaterThanOrEqual(1);

  const milestone = screen.getByRole('region', { name: 'Mốc đánh giá lại 4 tuần' });
  expect(
    within(milestone).getByText(/Đã tròn 4 tuần đồng hành cùng Bé Bông!/i)
  ).toBeInTheDocument();

  fireEvent.click(within(milestone).getByRole('button', { name: /Đánh giá lại 4 tuần/i }));
  expect(screen.getByRole('button', { name: /Quay lại/i })).toBeInTheDocument();
});
