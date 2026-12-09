import { fireEvent, render, screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import type { JourneyReadinessInput } from '@/types/parentJourney';
import { createParentJourneyState } from '../services/journeyReadiness';
import { ChildProfileEditor } from './ChildProfileEditor';

function createPrefilledInput(): JourneyReadinessInput {
  return {
    journey: createParentJourneyState(),
    onboarding: {
      step: 'profile',
      completed: false,
      profileDraft: {
        name: 'Bé Kem',
        birthDate: '2021-06-15',
        birthYear: 2021,
        birthMonth: 6,
        ageGroup: '4-6',
        companionName: 'Mẹ Thu Hà',
        preferredSlots: ['morning'],
      },
      draftAnswers: {},
      draftCapabilities: {
        communicationLevel: 'unknown',
        visualSupport: 'unknown',
        adultSupport: 'unknown',
      },
      draftObservedSymptoms: [],
      draftSelectedGoalIds: [],
      updatedAt: '',
    },
  };
}

describe('ChildProfileEditor', () => {
  it('shows compact prefilled identity bar, renders one step at a time (1→5) to avoid long scrolling, and saves completed profile', () => {
    const onSave = vi.fn();
    render(
      <ChildProfileEditor initialInput={createPrefilledInput()} isEditing={false} onSave={onSave} />
    );

    // Compact summary shows prefilled registration details without expanding 3 stacked inputs
    expect(screen.getByText(/Bé Kem/)).toBeInTheDocument();
    expect(screen.getByText(/Từ 4 đến dưới 6 tuổi/i)).toBeInTheDocument();
    expect(screen.getByText(/Mẹ Thu Hà/)).toBeInTheDocument();
    expect(screen.queryByLabelText(/Tên gọi của bé/i)).not.toBeInTheDocument();

    // Tapping Chỉnh sửa opens a centered floating popup modal instead of expanding inline
    fireEvent.click(screen.getByRole('button', { name: /Chỉnh sửa thông tin bé/i }));
    const editModal = screen.getByRole('dialog', { name: /Chỉnh sửa thông tin bé/i });
    expect(editModal).toBeInTheDocument();
    expect(editModal).toHaveClass('ui-modal-backdrop--center');
    expect((within(editModal).getByLabelText(/Tên gọi của bé/i) as HTMLInputElement).value).toBe(
      'Bé Kem'
    );
    expect((within(editModal).getByLabelText(/Người đồng hành/i) as HTMLInputElement).value).toBe(
      'Mẹ Thu Hà'
    );
    fireEvent.change(within(editModal).getByLabelText(/Tên gọi của bé/i), {
      target: { value: 'Bé Kem Mới' },
    });
    fireEvent.click(within(editModal).getByRole('button', { name: /Bé gái/i }));
    fireEvent.click(within(editModal).getByRole('button', { name: /Cập nhật/i }));
    expect(
      screen.queryByRole('dialog', { name: /Chỉnh sửa thông tin bé/i })
    ).not.toBeInTheDocument();
    expect(screen.getByText(/Bé Kem Mới/)).toBeInTheDocument();
    expect(screen.getByText(/Bé gái/i)).toBeInTheDocument();

    // Only Step 1 is rendered initially (no long vertical stack of Steps 2–5)
    expect(screen.getByText('Câu 1/5')).toBeInTheDocument();
    expect(screen.queryByText('Câu 2/5')).not.toBeInTheDocument();

    // Step 1: Autism support level — checkmark status sits in dedicated top row (never below title)
    fireEvent.click(screen.getByRole('button', { name: /Mức 1 · Cần hỗ trợ nhẹ/i }));
    expect(screen.getByText('Đã chọn')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Tiếp theo/i }));

    // Step 2: Concerns
    expect(screen.getByText('Câu 2/5')).toBeInTheDocument();
    expect(screen.queryByText('Câu 1/5')).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Giao tiếp & Xã hội/i }));
    fireEvent.click(screen.getByRole('button', { name: /Tiếp theo/i }));

    // Step 3: Communication level (multi-select)
    expect(screen.getByText('Câu 3/5')).toBeInTheDocument();
    const gestureBtn = screen.getByRole('button', { name: /Chỉ tay, cử chỉ hoặc dùng thẻ hình/i });
    const singleWordsBtn = screen.getByRole('button', { name: /Nói từ đơn hoặc cụm 2–3 từ/i });
    fireEvent.click(gestureBtn);
    fireEvent.click(singleWordsBtn);
    expect(gestureBtn).toHaveAttribute('aria-pressed', 'true');
    expect(singleWordsBtn).toHaveAttribute('aria-pressed', 'true');
    fireEvent.click(screen.getByRole('button', { name: /Tiếp theo/i }));

    // Step 4: Visual & Adult support
    expect(screen.getByText('Câu 4/5')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Chọn dễ nhất với 2 thẻ ảnh lớn/i }));
    fireEvent.click(
      screen.getByRole('button', { name: /Chỉ cần nhắc nhẹ bằng lời hoặc chỉ tay/i })
    );
    fireEvent.click(screen.getByRole('button', { name: /Tiếp theo/i }));

    // Step 5: Priority goal & slot + Save
    expect(screen.getByText('Câu 5/5')).toBeInTheDocument();
    const saveBtn = screen.getByRole('button', { name: /Lưu hồ sơ & Mở Góc Học Tập/i });
    expect(saveBtn).toBeDisabled();

    fireEvent.click(
      screen.getByRole('button', { name: /Bày tỏ nhu cầu\/lựa chọn bằng thẻ hình/i })
    );
    fireEvent.click(screen.getByRole('button', { name: /^Tối$/i }));

    expect(saveBtn).toBeEnabled();
    fireEvent.click(saveBtn);

    expect(onSave).toHaveBeenCalledTimes(1);
    const savedInput = onSave.mock.calls[0]?.[0] as JourneyReadinessInput;
    expect(savedInput.journey.confirmedSections).toEqual([
      'about',
      'concerns',
      'capabilities',
      'goals',
    ]);
    expect(savedInput.onboarding.profileDraft.autismSupportLevel).toBe('level-1');
    expect(savedInput.journey.concernIds).toContain('communication');
    expect(savedInput.onboarding.draftCapabilities.communicationLevels).toEqual([
      'gestures-cards',
      'short-phrases',
    ]);
    expect(savedInput.onboarding.profileDraft.preferredSlots).toContain('evening');
  });

  it('persists identity changes immediately via onSaveIdentity when clicking Cập nhật in the modal', () => {
    const onSave = vi.fn();
    const onSaveIdentity = vi.fn();
    render(
      <ChildProfileEditor
        initialInput={createPrefilledInput()}
        isEditing
        onSave={onSave}
        onSaveIdentity={onSaveIdentity}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: /Chỉnh sửa thông tin bé/i }));
    const editModal = screen.getByRole('dialog', { name: /Chỉnh sửa thông tin bé/i });
    fireEvent.change(within(editModal).getByLabelText(/Tên gọi của bé/i), {
      target: { value: 'Bé Na' },
    });
    fireEvent.click(within(editModal).getByRole('button', { name: /Bé trai/i }));
    fireEvent.change(within(editModal).getByLabelText(/Người đồng hành/i), {
      target: { value: 'Bố Nam' },
    });

    fireEvent.click(within(editModal).getByRole('button', { name: /Cập nhật/i }));

    expect(
      screen.queryByRole('dialog', { name: /Chỉnh sửa thông tin bé/i })
    ).not.toBeInTheDocument();
    expect(onSaveIdentity).toHaveBeenCalledTimes(1);
    expect(onSaveIdentity).toHaveBeenCalledWith(
      expect.objectContaining({
        name: 'Bé Na',
        gender: 'boy',
        companionName: 'Bố Nam',
      })
    );
    expect(onSave).not.toHaveBeenCalled();
    expect(screen.getByText(/Bé Na/)).toBeInTheDocument();
    expect(screen.getByText('Bé trai')).toBeInTheDocument();
  });

  it('allows updating child birth date to exact 8 years old while rejecting age 9', () => {
    const now = new Date();
    const eightYearsAgo = `${now.getFullYear() - 8}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    const nineYearsAgo = `${now.getFullYear() - 9}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    const onSave = vi.fn();
    const onSaveIdentity = vi.fn();

    render(
      <ChildProfileEditor
        initialInput={createPrefilledInput()}
        isEditing
        onSave={onSave}
        onSaveIdentity={onSaveIdentity}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: /Chỉnh sửa thông tin bé/i }));
    const editModal = screen.getByRole('dialog', { name: /Chỉnh sửa thông tin bé/i });
    const birthDateInput = within(editModal).getByLabelText(/Ngày sinh của bé/i);

    fireEvent.change(birthDateInput, { target: { value: nineYearsAgo } });
    fireEvent.click(within(editModal).getByRole('button', { name: /Cập nhật/i }));
    expect(within(editModal).getByRole('alert')).toBeInTheDocument();
    expect(onSaveIdentity).not.toHaveBeenCalled();

    fireEvent.change(birthDateInput, { target: { value: eightYearsAgo } });
    fireEvent.click(within(editModal).getByRole('button', { name: /Cập nhật/i }));
    expect(
      screen.queryByRole('dialog', { name: /Chỉnh sửa thông tin bé/i })
    ).not.toBeInTheDocument();
    expect(onSaveIdentity).toHaveBeenCalledWith(
      expect.objectContaining({
        birthDate: eightYearsAgo,
        ageGroup: undefined,
      })
    );
  });
});
