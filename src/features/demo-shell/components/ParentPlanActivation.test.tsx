import { fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from '@/App';
import {
  ACCOUNT_REGISTRY_STORAGE_KEY,
  DEMO_SESSION_STORAGE_KEY,
  getFamilyWorkspaceKey,
} from '@/services/familyWorkspace';
import { createInitialFamilyState } from '../services/familyStateStorage';

describe('Child Profile 5-Question Completion -> Unlock Góc Học Tập & Schedule', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('unlocks the study catalog after saving the profile and selects its age group', async () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date(2026, 11, 7, 9));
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

    // Answer the 5 concise steps
    fireEvent.click(screen.getByRole('button', { name: /Mức 2 · Cần hỗ trợ vừa/i }));
    fireEvent.click(screen.getByRole('button', { name: /Tiếp theo/i }));
    fireEvent.click(screen.getByRole('button', { name: /Giao tiếp & Xã hội/i }));
    fireEvent.click(screen.getByRole('button', { name: /Tiếp theo/i }));
    fireEvent.click(screen.getByRole('button', { name: /Chỉ tay, cử chỉ hoặc dùng thẻ hình/i }));
    fireEvent.click(screen.getByRole('button', { name: /Tiếp theo/i }));
    fireEvent.click(screen.getByRole('button', { name: /Chọn dễ nhất với 2 thẻ ảnh lớn/i }));
    fireEvent.click(
      screen.getByRole('button', { name: /Chỉ cần nhắc nhẹ bằng lời hoặc chỉ tay/i })
    );
    fireEvent.click(screen.getByRole('button', { name: /Tiếp theo/i }));
    fireEvent.click(
      screen.getByRole('button', { name: /Bày tỏ nhu cầu\/lựa chọn bằng thẻ hình/i })
    );
    fireEvent.click(screen.getByRole('button', { name: /^Tối$/i }));

    fireEvent.click(screen.getByRole('button', { name: /Lưu hồ sơ & Mở Góc Học Tập/i }));

    // Unlocks Góc Học Tập immediately on one unified page locked to Bé Bông's exact age (4-6)
    expect(screen.queryByRole('region', { name: /Khóa Góc Học Tập/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('combobox', { name: /Độ tuổi/i })).not.toBeInTheDocument();
    const studyCorner = await screen.findByRole('region', { name: 'Góc Học Tập' });
    expect(within(studyCorner).getByLabelText(/Độ tuổi học liệu cho Bé Bông/i)).toHaveTextContent(
      'Độ tuổi học liệu: Từ 4 đến dưới 6 tuổi'
    );
    fireEvent.click(within(studyCorner).getByRole('button', { name: /Mở bộ lọc chủ đề/i }));
    const filterDialog = screen.getByRole('dialog', { name: /Lọc theo chủ đề/i });
    fireEvent.click(within(filterDialog).getByRole('button', { name: /Giao tiếp & Xã hội/i }));
    fireEvent.click(within(filterDialog).getByRole('button', { name: /Áp dụng/i }));
    expect(
      within(studyCorner).getAllByRole('link', { name: /Mở bài học:/i }).length
    ).toBeGreaterThanOrEqual(2);
  });

  it('preserves registered child nickname, birthDate, and parent name when opening or resetting profile', async () => {
    localStorage.setItem(
      ACCOUNT_REGISTRY_STORAGE_KEY,
      JSON.stringify([
        {
          id: 'user-0868920271-test',
          phone: '0868920271',
          password: 'password123',
          parent: {
            name: 'Bố Trung',
            phone: '0868920271',
            email: 'trung8d2005@gmail.com',
          },
          child: {
            name: 'Bé Bí',
            fullName: 'Nguyễn Bé Bí',
            birthDate: '2024-01-03',
            ageGroup: '2-4',
          },
          createdAt: '2026-12-03T08:00:00Z',
        },
      ])
    );
    localStorage.setItem(
      DEMO_SESSION_STORAGE_KEY,
      JSON.stringify({ accountId: 'user-0868920271-test', signedInAt: '2026-12-03T08:00:00Z' })
    );
    // Simulate workspace whose profileDraft became empty (e.g. after reset or incomplete storage)
    const emptyWorkspace = createInitialFamilyState();
    emptyWorkspace.profileSavedAt = '2026-12-03T08:05:00Z';
    localStorage.setItem(
      getFamilyWorkspaceKey({ kind: 'user-account', accountId: 'user-0868920271-test' }),
      JSON.stringify(emptyWorkspace)
    );

    render(<App />);

    // Open Settings -> Đặt lại dữ liệu ban đầu -> Confirm reset
    fireEvent.click(screen.getByRole('button', { name: /^Cài đặt$/i }));
    fireEvent.click(screen.getByRole('button', { name: /Đặt lại dữ liệu ban đầu/i }));
    const confirmDialog = screen.getByRole('dialog', { name: /Xác nhận đặt lại dữ liệu/i });
    fireEvent.click(within(confirmDialog).getByRole('button', { name: /Đặt lại dữ liệu/i }));

    // Reopen Hoàn tất hồ sơ -> registered nickname, birthDate, and parent name are restored
    fireEvent.click(await screen.findByRole('button', { name: /Hoàn tất hồ sơ/i }));
    expect(
      await screen.findByRole('heading', { name: /Hoàn tất hồ sơ cho con/i })
    ).toBeInTheDocument();
    expect(screen.getAllByText(/Bé Bí/).length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText(/Bố Trung/).length).toBeGreaterThanOrEqual(1);
    fireEvent.click(screen.getByRole('button', { name: /Chỉnh sửa thông tin bé/i }));
    expect((screen.getByLabelText(/Tên gọi của bé/i) as HTMLInputElement).value).toBe('Bé Bí');
    expect((screen.getByLabelText(/Ngày sinh của bé/i) as HTMLInputElement).value).toBe(
      '03/01/2024'
    );
    expect((screen.getByLabelText(/Người đồng hành/i) as HTMLInputElement).value).toBe('Bố Trung');
  });
});
