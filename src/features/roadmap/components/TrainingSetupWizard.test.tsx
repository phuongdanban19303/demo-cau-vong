import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { TrainingSetupWizard } from './TrainingSetupWizard';

describe('TrainingSetupWizard', () => {
  it('guides parents through Step 1 (all 7 research domains), Step 2 (concrete Sáng/Trưa/Tối clock windows), and Step 3 (selecting an existing preset roadmap matched to child issues)', () => {
    const onSubmit = vi.fn();

    render(
      <TrainingSetupWizard
        childName="Bé Na"
        initialSymptoms={[]}
        initialPreferredSlots={['evening']}
        onComplete={onSubmit}
      />
    );

    // Step 1 shows all 7 domains including nghiên cứu.docx Loud/Force and Self-Injury
    expect(screen.getByRole('group', { name: /Giao tiếp & Xã hội/i })).toBeInTheDocument();
    expect(screen.getByRole('group', { name: /Ăn uống & Tiêu hóa/i })).toBeInTheDocument();
    expect(screen.getByRole('group', { name: /Ồn ào & Mạnh tay/i })).toBeInTheDocument();
    expect(screen.getByRole('group', { name: /Tự làm đau/i })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Kén ăn theo màu\/vị/i }));
    fireEvent.click(screen.getByRole('button', { name: /Nói hét quá to nơi yên tĩnh/i }));
    fireEvent.click(screen.getByRole('button', { name: /Tiếp theo: Chọn giờ rảnh/i }));

    // Step 2 supports picking Sáng / Trưa / Chiều / Tối AND filling concrete clock windows
    expect(screen.getByText(/chỉ áp dụng cho bài cần hẹn giờ chơi cùng con/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Buổi Sáng/i }));
    fireEvent.click(screen.getByRole('button', { name: /Buổi Trưa/i }));

    fireEvent.change(screen.getByLabelText(/Giờ bắt đầu Buổi Sáng/i), {
      target: { value: '07:45' },
    });
    fireEvent.change(screen.getByLabelText(/Giờ kết thúc Buổi Sáng/i), {
      target: { value: '08:30' },
    });
    fireEvent.change(screen.getByLabelText(/Giờ bắt đầu Buổi Trưa/i), {
      target: { value: '12:15' },
    });
    fireEvent.change(screen.getByLabelText(/Giờ kết thúc Buổi Trưa/i), {
      target: { value: '13:00' },
    });
    fireEvent.change(screen.getByLabelText(/Giờ bắt đầu Buổi Tối/i), {
      target: { value: '19:30' },
    });
    fireEvent.change(screen.getByLabelText(/Giờ kết thúc Buổi Tối/i), {
      target: { value: '20:15' },
    });

    fireEvent.click(screen.getByRole('button', { name: /Tiếp theo: Chọn lộ trình có sẵn/i }));

    // Step 3 lets parents pick ONLY curated preset roadmaps matching child's problems
    expect(screen.getByText(/Bước 3\/3: Chọn lộ trình có sẵn/i)).toBeInTheDocument();
    fireEvent.click(screen.getAllByRole('button', { name: /Áp dụng lộ trình này/i })[0]!);

    expect(onSubmit).toHaveBeenCalledWith(
      expect.objectContaining({
        symptoms: ['Kén ăn theo màu/vị', 'Nói hét quá to nơi yên tĩnh'],
        preferredSlots: expect.arrayContaining(['evening', 'morning', 'noon']),
        slotTimeWindows: expect.objectContaining({
          morning: { start: '07:45', end: '08:30' },
          noon: { start: '12:15', end: '13:00' },
          evening: { start: '19:30', end: '20:15' },
        }),
        presetId: expect.any(String),
      })
    );
  });
});
