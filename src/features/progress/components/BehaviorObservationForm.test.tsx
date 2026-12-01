import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { BehaviorObservationForm } from './BehaviorObservationForm';

describe('Task 7 — BehaviorObservationForm', () => {
  it('records short observation with 3 statuses and scope without any ABC antecedent/consequence fields', () => {
    const onSave = vi.fn();
    render(<BehaviorObservationForm onSave={onSave} />);

    expect(screen.queryByLabelText(/Tiền đề|Hậu quả|ABC/i)).not.toBeInTheDocument();

    fireEvent.change(screen.getByLabelText(/Nhóm dấu hiệu/i), { target: { value: 'sensory' } });
    fireEvent.click(screen.getByRole('button', { name: /Đã quan sát nhưng không xuất hiện/i }));
    fireEvent.change(screen.getByLabelText(/Thời điểm & phạm vi quan sát/i), {
      target: { value: 'Buổi chiều ở phòng khách' },
    });
    fireEvent.change(screen.getByLabelText(/Điều quan sát được/i), {
      target: { value: 'Không thấy bịt tai khi bật quạt' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Lưu quan sát/i }));

    expect(onSave).toHaveBeenCalledWith(
      expect.objectContaining({
        problemId: 'sensory',
        status: 'observed-absent',
        observationScope: 'Buổi chiều ở phòng khách',
        contextNote: 'Không thấy bịt tai khi bật quạt',
      })
    );
  });
});
