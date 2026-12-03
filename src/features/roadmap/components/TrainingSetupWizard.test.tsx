import { fireEvent, render, screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { TrainingSetupWizard } from './TrainingSetupWizard';

describe('TrainingSetupWizard (Profile-style step-by-step UI)', () => {
  it('renders 1 domain per step like profile setup with stepper tabs, allows jumping across domains, and picks curated presets on the final step', () => {
    const onSubmit = vi.fn();

    render(<TrainingSetupWizard childName="Bé Na" initialSymptoms={[]} onComplete={onSubmit} />);

    const stepper = screen.getByRole('tablist', { name: /Các bước chọn dấu hiệu và lộ trình/i });
    expect(within(stepper).getAllByRole('tab')).toHaveLength(8);

    // Step 1 shows Giao tiếp & Xã hội only (not all 7 groups stacked at once)
    expect(screen.getByRole('heading', { name: /Giao tiếp & Xã hội/i })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: /Ăn uống & Tiêu hóa/i })).not.toBeInTheDocument();

    // Jump to Ăn uống via stepper tab & pick symptom
    fireEvent.click(within(stepper).getByRole('tab', { name: /Ăn uống/i }));
    expect(screen.getByRole('heading', { name: /Ăn uống & Tiêu hóa/i })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Kén ăn theo màu\/vị/i }));

    // Jump to Ồn ào & Mạnh tay via stepper tab & pick symptom
    fireEvent.click(within(stepper).getByRole('tab', { name: /Mạnh tay/i }));
    fireEvent.click(screen.getByRole('button', { name: /Nói hét quá to nơi yên tĩnh/i }));

    // Jump directly to preset step (Step 8 / Lộ trình)
    fireEvent.click(screen.getByRole('button', { name: /Xem lộ trình gợi ý/i }));

    expect(screen.queryByText(/Điền khung giờ rảnh/i)).not.toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: /Chọn lộ trình có sẵn cho Bé Na/i })
    ).toBeInTheDocument();
    fireEvent.click(screen.getAllByRole('button', { name: /Áp dụng lộ trình này/i })[0]!);

    expect(onSubmit).toHaveBeenCalledWith(
      expect.objectContaining({
        symptoms: ['Kén ăn theo màu/vị', 'Nói hét quá to nơi yên tĩnh'],
        preferredSlots: ['morning', 'noon', 'afternoon', 'evening'],
        slotTimeWindows: {},
        presetId: expect.any(String),
      })
    );
  });
});
