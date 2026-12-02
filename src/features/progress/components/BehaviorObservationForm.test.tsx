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

  it('supports embedded modal mode without duplicate card heading and saves count & duration minutes', () => {
    const onSave = vi.fn();
    render(<BehaviorObservationForm embedded onSave={onSave} onCancel={vi.fn()} />);

    expect(
      screen.queryByRole('heading', { name: /Ghi nhận dấu hiệu & bối cảnh/i })
    ).not.toBeInTheDocument();

    fireEvent.change(screen.getByLabelText(/Thời điểm & phạm vi quan sát/i), {
      target: { value: 'Buổi sáng khi ăn' },
    });
    fireEvent.change(screen.getByLabelText(/Điều quan sát được/i), {
      target: { value: 'Nhăn mặt khi chạm thìa lạnh' },
    });
    fireEvent.change(screen.getByLabelText(/Số lần/i), { target: { value: '2' } });
    fireEvent.change(screen.getByLabelText(/Số phút/i), { target: { value: '3' } });
    fireEvent.click(screen.getByRole('button', { name: /Lưu quan sát/i }));

    expect(onSave).toHaveBeenCalledWith(
      expect.objectContaining({
        observationScope: 'Buổi sáng khi ăn',
        contextNote: 'Nhăn mặt khi chạm thìa lạnh',
        count: 2,
        durationMinutes: 3,
      })
    );
  });
});
