import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { SessionReviewForm } from './SessionReviewForm';

describe('Task 7 — SessionReviewForm', () => {
  it('starts counts empty without pre-filling independent success, validates integers, and computes 60% / 90% for 6/3/1', () => {
    const onSubmit = vi.fn();
    render(<SessionReviewForm mode="counts" unitLabel="lượt" onSubmit={onSubmit} />);

    const indInput = screen.getByLabelText(/Con tự làm/i) as HTMLInputElement;
    const supInput = screen.getByLabelText(/Đạt có hỗ trợ/i) as HTMLInputElement;
    const notYetInput = screen.getByLabelText(/Chưa đạt/i) as HTMLInputElement;

    expect(indInput.value).toBe('');
    expect(supInput.value).toBe('');
    expect(notYetInput.value).toBe('');

    // Entering N=0 shows Chưa đủ dữ liệu instead of 0%
    fireEvent.change(indInput, { target: { value: '0' } });
    fireEvent.change(supInput, { target: { value: '0' } });
    fireEvent.change(notYetInput, { target: { value: '0' } });
    expect(screen.getByText(/Chưa đủ dữ liệu/i)).toBeInTheDocument();
    expect(screen.queryByText(/Tự làm: 0%/i)).not.toBeInTheDocument();

    // Negative integer rejected
    fireEvent.change(indInput, { target: { value: '-1' } });
    fireEvent.click(screen.getByRole('button', { name: /Lưu kết quả đo/i }));
    expect(onSubmit).not.toHaveBeenCalled();
    expect(screen.getByRole('alert')).toBeInTheDocument();

    // Valid 6/3/1 -> 60% and 90%
    fireEvent.change(indInput, { target: { value: '6' } });
    fireEvent.change(supInput, { target: { value: '3' } });
    fireEvent.change(notYetInput, { target: { value: '1' } });
    expect(screen.getByText(/Tự làm: 60%/i)).toBeInTheDocument();
    expect(screen.getByText(/Đạt gồm hỗ trợ: 90%/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Lưu kết quả đo/i }));
    expect(onSubmit).toHaveBeenCalledWith(
      expect.objectContaining({
        mode: 'counts',
        independent: 6,
        supported: 3,
        notYet: 1,
        source: 'parent-confirmed',
      })
    );
  });

  it('supports step-by-step measurement and preserves unobserved steps as partial without counting as failure', () => {
    const onSubmit = vi.fn();
    render(
      <SessionReviewForm
        mode="steps"
        unitLabel="bước"
        initialSteps={[
          { id: 's1', label: 'Tắt màn hình', status: 'unobserved' },
          { id: 's2', label: 'Tắm ấm', status: 'unobserved' },
        ]}
        onSubmit={onSubmit}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: /Tắt màn hình: Tự làm/i }));
    fireEvent.click(screen.getByRole('checkbox', { name: /Dừng sớm giữa buổi/i }));
    fireEvent.click(screen.getByRole('button', { name: /Lưu kết quả đo/i }));

    expect(onSubmit).toHaveBeenCalledWith(
      expect.objectContaining({
        mode: 'steps',
        stoppedEarly: true,
        steps: [
          { id: 's1', label: 'Tắt màn hình', status: 'independent' },
          { id: 's2', label: 'Tắm ấm', status: 'unobserved' },
        ],
      })
    );
  });
});
