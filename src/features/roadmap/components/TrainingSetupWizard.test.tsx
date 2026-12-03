import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { TrainingSetupWizard } from './TrainingSetupWizard';

describe('TrainingSetupWizard', () => {
  it('guides parents through Step 1 (all 7 research domains) directly to Step 2 (curated preset roadmap matched to child issues) without locking clock windows', () => {
    const onSubmit = vi.fn();

    render(<TrainingSetupWizard childName="Bé Na" initialSymptoms={[]} onComplete={onSubmit} />);

    // Step 1 shows all 7 domains including nghiên cứu.docx Loud/Force and Self-Injury
    expect(screen.getByRole('group', { name: /Giao tiếp & Xã hội/i })).toBeInTheDocument();
    expect(screen.getByRole('group', { name: /Ăn uống & Tiêu hóa/i })).toBeInTheDocument();
    expect(screen.getByRole('group', { name: /Ồn ào & Mạnh tay/i })).toBeInTheDocument();
    expect(screen.getByRole('group', { name: /Tự làm đau/i })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Kén ăn theo màu\/vị/i }));
    fireEvent.click(screen.getByRole('button', { name: /Nói hét quá to nơi yên tĩnh/i }));
    fireEvent.click(screen.getByRole('button', { name: /Tiếp theo: Chọn lộ trình có sẵn/i }));

    // Step 2 skips clock-window inputs completely and lets parents pick preset roadmaps directly
    expect(screen.queryByText(/Điền khung giờ rảnh/i)).not.toBeInTheDocument();
    expect(screen.getByText(/Bước 2\/2: Chọn lộ trình có sẵn/i)).toBeInTheDocument();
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
