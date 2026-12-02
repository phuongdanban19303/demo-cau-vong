import { useState } from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { createDefaultOnboardingState } from '@/features/demo-shell';
import type { OnboardingState } from '@/types/care';
import { AssessmentFlow } from './components/AssessmentFlow';

function DraftHarness() {
  const [onboarding, setOnboarding] = useState<OnboardingState>(() => {
    const saved = localStorage.getItem('test-onboarding-draft');
    return saved ? (JSON.parse(saved) as OnboardingState) : createDefaultOnboardingState();
  });

  return (
    <AssessmentFlow
      onboardingState={onboarding}
      onUpdateOnboarding={(next) => {
        localStorage.setItem('test-onboarding-draft', JSON.stringify(next));
        setOnboarding(next);
      }}
      onComplete={vi.fn()}
    />
  );
}

describe('Task 5 — AssessmentFlow & onboarding draft', () => {
  it('saves profile and observation draft across reload without pre-filling positive/independent results', () => {
    localStorage.clear();
    const view = render(<DraftHarness />);

    fireEvent.change(screen.getByLabelText(/Tên gọi của con/i), { target: { value: 'Bé Bông' } });
    fireEvent.change(screen.getByLabelText(/Tháng sinh/i), { target: { value: '5' } });
    fireEvent.change(screen.getByLabelText(/Năm sinh/i), { target: { value: '2022' } });
    fireEvent.click(screen.getByRole('button', { name: /Buổi tối/i }));
    fireEvent.click(screen.getByRole('button', { name: /Tiếp tục: Đánh giá quan sát/i }));

    // Observation questions must NOT be pre-filled as positive/no-issue/independent
    expect(screen.getByText(/không thay thế chẩn đoán y khoa/i)).toBeInTheDocument();
    const pressedButtons = screen
      .getAllByRole('button')
      .filter((btn) => btn.getAttribute('aria-pressed') === 'true');
    for (const btn of pressedButtons) {
      expect(btn.textContent).toMatch(/Chưa rõ/i);
    }

    fireEvent.click(screen.getByRole('button', { name: /Chậm nói \/ nhại lời: Thường xuyên/i }));
    fireEvent.click(screen.getByRole('button', { name: /Táo bón \/ đầy hơi: Chưa quan sát/i }));

    // Reload component and verify draft persists
    view.unmount();
    render(<DraftHarness />);
    expect(screen.getByText(/Bé Bông/i)).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: /Chậm nói \/ nhại lời: Thường xuyên/i })
    ).toHaveAttribute('aria-pressed', 'true');
    expect(
      screen.getByRole('button', { name: /Táo bón \/ đầy hơi: Chưa quan sát/i })
    ).toHaveAttribute('aria-pressed', 'true');
  });

  it('explains symptom-to-goal rationale, keeps health monitoring separate, and splits >2 selections into 1-2 priority goals + unlimited secondary tracking goals', () => {
    const onComplete = vi.fn();
    const draft: OnboardingState = {
      ...createDefaultOnboardingState(),
      step: 'results',
      profileDraft: {
        name: 'Bé Bông',
        birthMonth: 5,
        birthYear: 2022,
        companionName: 'Mẹ',
        preferredSlots: ['evening'],
      },
      draftAnswers: {
        'comm-speech': 'often',
        'rep-transition': 'sometimes',
        'sen-noise': 'often',
        'gi-constipation': 'often',
      },
      draftObservedSymptoms: [
        'Chậm nói / nhại lời',
        'Căng thẳng khi đổi việc',
        'Nhạy cảm âm thanh / ánh sáng',
        'Táo bón / đầy hơi',
      ],
      draftCapabilities: {
        communicationLevel: 'gestures-cards',
        visualSupport: 'two-cards',
        adultSupport: 'full-together',
      },
    };

    function ResultsHarness() {
      const [state, setState] = useState<OnboardingState>(draft);
      return (
        <AssessmentFlow
          onboardingState={state}
          onUpdateOnboarding={setState}
          onComplete={onComplete}
        />
      );
    }

    render(<ResultsHarness />);

    expect(screen.getAllByText(/Vì sao gợi ý/i).length).toBeGreaterThanOrEqual(3);
    expect(screen.getAllByText(/Theo dõi sức khỏe/i).length).toBeGreaterThanOrEqual(1);

    // Select 1st and 2nd -> priority goals
    const firstBtn = screen.getAllByRole('button', { name: /^Chọn mục tiêu ưu tiên$/i })[0]!;
    fireEvent.click(firstBtn);
    const secondBtn = screen.getAllByRole('button', { name: /^Chọn mục tiêu ưu tiên$/i })[0]!;
    fireEvent.click(secondBtn);
    expect(screen.getByText(/Ưu tiên tuần này: 2\/2/i)).toBeInTheDocument();

    // Select 3rd -> added cleanly to secondary tracking (no hard block!)
    const thirdBtn = screen.getAllByRole('button', { name: /^Thêm vào theo dõi thêm$/i })[0]!;
    fireEvent.click(thirdBtn);
    expect(screen.getByText(/Theo dõi thêm: 1/i)).toBeInTheDocument();

    // Complete -> verifies first 2 have isPriority: true and 3rd has isPriority: false
    fireEvent.click(screen.getByRole('button', { name: /Tiếp tục: Học liệu & Lịch tập/i }));
    fireEvent.click(screen.getByRole('button', { name: /Hoàn tất thiết lập/i }));

    expect(onComplete).toHaveBeenCalledTimes(1);
    const payload = onComplete.mock.calls[0]![0];
    expect(payload.selectedGoals).toHaveLength(3);
    expect(payload.selectedGoals.filter((g: { isPriority: boolean }) => g.isPriority)).toHaveLength(
      2
    );
    expect(
      payload.selectedGoals.filter((g: { isPriority: boolean }) => !g.isPriority)
    ).toHaveLength(1);
    expect(payload.goalDefinitions).toHaveLength(2);
  });

  it('preserves Vietnamese IME composition without committing intermediate keystrokes until compositionEnd', () => {
    const onUpdateOnboarding = vi.fn();
    render(
      <AssessmentFlow
        onboardingState={createDefaultOnboardingState()}
        onUpdateOnboarding={onUpdateOnboarding}
        onComplete={vi.fn()}
      />
    );

    const nameInput = screen.getByLabelText(/Tên gọi của con/i) as HTMLInputElement;
    fireEvent.compositionStart(nameInput);
    fireEvent.change(nameInput, { target: { value: 'Bee' } });
    expect(nameInput.value).toBe('Bee');
    expect(onUpdateOnboarding).not.toHaveBeenCalled();

    fireEvent.change(nameInput, { target: { value: 'Bé' } });
    fireEvent.compositionEnd(nameInput, { currentTarget: { value: 'Bé' } });
    expect(nameInput.value).toBe('Bé');
    expect(onUpdateOnboarding).toHaveBeenCalledTimes(1);
    expect(onUpdateOnboarding.mock.calls[0]![0].profileDraft.name).toBe('Bé');
  });
});
