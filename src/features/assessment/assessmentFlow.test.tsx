import { useState } from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { createDefaultOnboardingState } from '@/features/demo-shell';
import type { OnboardingState } from '@/types/care';
import { AssessmentFlow } from './components/AssessmentFlow';

describe('AssessmentFlow — minimal 2-field child registration', () => {
  it('renders only Tên gọi của con and Năm sinh fields, removes extra survey steps, and lets parents enter the app immediately even with optional empty inputs', () => {
    localStorage.clear();
    const onComplete = vi.fn();

    function MinimalHarness() {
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
          onComplete={onComplete}
        />
      );
    }

    const view = render(<MinimalHarness />);

    expect(screen.getByLabelText(/Tên gọi của con/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Năm sinh/i)).toBeInTheDocument();
    expect(screen.queryByLabelText(/Tháng sinh/i)).not.toBeInTheDocument();
    expect(screen.queryByLabelText(/Người đồng hành chính/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/Khung giờ thuận tiện/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/Tiếp tục: Đánh giá quan sát/i)).not.toBeInTheDocument();

    fireEvent.change(screen.getByLabelText(/Tên gọi của con/i), { target: { value: 'Bé Bông' } });
    fireEvent.change(screen.getByLabelText(/Năm sinh/i), { target: { value: '2022' } });

    // Draft persists across reload before submitting
    view.unmount();
    render(<MinimalHarness />);
    expect((screen.getByLabelText(/Tên gọi của con/i) as HTMLInputElement).value).toBe('Bé Bông');
    expect((screen.getByLabelText(/Năm sinh/i) as HTMLInputElement).value).toBe('2022');

    fireEvent.click(screen.getByRole('button', { name: /Vào app ngay/i }));
    expect(onComplete).toHaveBeenCalledTimes(1);
    const payload = onComplete.mock.calls[0]![0];
    expect(payload.childProfile.name).toBe('Bé Bông');
    expect(payload.childProfile.birthYear).toBe(2022);
    expect(payload.childProfile.preferredSlots.length).toBeGreaterThanOrEqual(1);
  });

  it('allows entering immediately when Tên gọi của con and Năm sinh are left blank, while validating invalid birth year', () => {
    const onComplete = vi.fn();
    function EmptyHarness() {
      const [onboarding, setOnboarding] = useState<OnboardingState>(() =>
        createDefaultOnboardingState()
      );
      return (
        <AssessmentFlow
          onboardingState={onboarding}
          onUpdateOnboarding={setOnboarding}
          onComplete={onComplete}
        />
      );
    }
    render(<EmptyHarness />);

    fireEvent.change(screen.getByLabelText(/Năm sinh/i), { target: { value: '1999' } });
    fireEvent.click(screen.getByRole('button', { name: /Vào app ngay/i }));
    expect(screen.getByRole('alert')).toHaveTextContent(/2010/i);
    expect(onComplete).not.toHaveBeenCalled();

    fireEvent.change(screen.getByLabelText(/Năm sinh/i), { target: { value: '' } });
    fireEvent.click(screen.getByRole('button', { name: /Vào app ngay/i }));
    expect(onComplete).toHaveBeenCalledTimes(1);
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
