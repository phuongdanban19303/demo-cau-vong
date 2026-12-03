import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from '@/App';
import { DEMO_SESSION_STORAGE_KEY, getFamilyWorkspaceKey } from '@/services/familyWorkspace';
import { createInitialFamilyState } from '../services/familyStateStorage';

describe('Child Profile 5-Question Completion -> Unlock Góc Học Tập & Schedule', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
  });

  it('requires completing and saving the 5-question child profile before unlocking Góc Học Tập, then activates tailored schedule', async () => {
    const state = createInitialFamilyState();
    state.onboardingState.profileDraft = {
      name: 'Bé Bông',
      birthDate: '2022-06-15',
      birthYear: 2022,
      birthMonth: 6,
      ageGroup: '4-6',
      companionName: 'Mẹ',
      preferredSlots: ['morning'],
    };
    state.childProfile = { ...state.onboardingState.profileDraft };

    localStorage.setItem(
      DEMO_SESSION_STORAGE_KEY,
      JSON.stringify({ accountId: 'demo-parent-b', signedInAt: '2026-12-03T10:00:00Z' })
    );
    localStorage.setItem(
      getFamilyWorkspaceKey({ kind: 'demo-account', accountId: 'demo-parent-b' }),
      JSON.stringify(state)
    );

    render(<App />);

    // Initially opens on 5-question profile setup
    expect(screen.getByRole('heading', { name: /Hoàn tất hồ sơ cho con/i })).toBeInTheDocument();

    // Navigating to Góc Học Tập before saving shows lock card
    fireEvent.click(screen.getByRole('button', { name: /^Góc Học Tập$/i }));
    expect(screen.getByRole('region', { name: /Khóa Góc Học Tập/i })).toBeInTheDocument();

    // Open profile editor from lock card
    fireEvent.click(screen.getByRole('button', { name: /Chỉnh sửa hồ sơ ngay/i }));
    expect(screen.getByRole('heading', { name: /Hoàn tất hồ sơ cho con/i })).toBeInTheDocument();

    // Answer the 5 concise questions
    fireEvent.click(screen.getByRole('button', { name: /Mức 2 · Cần hỗ trợ vừa/i }));
    fireEvent.click(screen.getByRole('button', { name: /Giao tiếp & Xã hội/i }));
    fireEvent.click(screen.getByRole('button', { name: /Chỉ tay, cử chỉ hoặc dùng thẻ hình/i }));
    fireEvent.click(screen.getByRole('button', { name: /Chọn dễ nhất với 2 thẻ ảnh lớn/i }));
    fireEvent.click(
      screen.getByRole('button', { name: /Chỉ cần nhắc nhẹ bằng lời hoặc chỉ tay/i })
    );
    fireEvent.click(
      screen.getByRole('button', { name: /Bày tỏ nhu cầu\/lựa chọn bằng thẻ hình/i })
    );
    fireEvent.click(screen.getByRole('button', { name: /^Tối$/i }));

    fireEvent.click(screen.getByRole('button', { name: /Lưu hồ sơ & Mở Góc Học Tập/i }));

    // Unlocks Góc Học Tập immediately
    expect(screen.queryByRole('region', { name: /Khóa Góc Học Tập/i })).not.toBeInTheDocument();
    expect(
      (await screen.findAllByRole('button', { name: /Mở học liệu/i })).length
    ).toBeGreaterThanOrEqual(2);
  });
});
