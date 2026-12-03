import { fireEvent, render, screen } from '@testing-library/react';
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
  it('shows prefilled registration info, 5 concise questions, and saves completed profile to unlock learning corner', () => {
    const onSave = vi.fn();
    render(
      <ChildProfileEditor initialInput={createPrefilledInput()} isEditing={false} onSave={onSave} />
    );

    // Prefilled registration details visible
    expect((screen.getByLabelText(/Tên gọi của bé/i) as HTMLInputElement).value).toBe('Bé Kem');
    expect(screen.getByText(/Từ 4 đến dưới 6 tuổi/i)).toBeInTheDocument();
    expect((screen.getByLabelText(/Người đồng hành/i) as HTMLInputElement).value).toBe('Mẹ Thu Hà');

    // Save button disabled until all 5 questions are answered
    const saveBtn = screen.getByRole('button', { name: /Lưu hồ sơ & Mở Góc Học Tập/i });
    expect(saveBtn).toBeDisabled();

    // Q1: Autism support level
    fireEvent.click(screen.getByRole('button', { name: /Mức 1 · Cần hỗ trợ nhẹ/i }));
    // Q2: Concerns
    fireEvent.click(screen.getByRole('button', { name: /Giao tiếp & Xã hội/i }));
    // Q3: Communication level
    fireEvent.click(screen.getByRole('button', { name: /Chỉ tay, cử chỉ hoặc dùng thẻ hình/i }));
    // Q4: Visual & Adult support
    fireEvent.click(screen.getByRole('button', { name: /Chọn dễ nhất với 2 thẻ ảnh lớn/i }));
    fireEvent.click(
      screen.getByRole('button', { name: /Chỉ cần nhắc nhẹ bằng lời hoặc chỉ tay/i })
    );
    // Q5: Priority goal & slot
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
    expect(savedInput.onboarding.profileDraft.preferredSlots).toContain('evening');
  });
});
