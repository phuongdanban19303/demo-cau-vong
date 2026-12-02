import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import type { TimetableTask } from '../types/roadmap.types';
import { FeedingOutcomeModal } from './FeedingOutcomeModal';

const sampleTask: TimetableTask = {
  id: 'w1-feeding-gi-1',
  problemId: 'feeding-gi',
  materialId: 'sol-gi-2',
  methodId: 'sos-6-steps',
  methodTag: 'SOS 6 nấc & Khay 80/20',
  targetFood: 'Bông cải xanh hấp nhỏ',
  weekNumber: 1,
  dayIndex: 0,
  slot: 'evening',
  title: 'Làm quen 1 mẩu bông cải ở đĩa phụ',
  goal: 'Cho con nhìn, ngửi hoặc chạm nhẹ không ép ăn.',
  durationMinutes: 15,
  completed: false,
};

describe('FeedingOutcomeModal', () => {
  it('renders 3 outcome levels, validates missing selection, and saves Con chưa ăn with note', () => {
    const onSave = vi.fn();

    render(
      <FeedingOutcomeModal
        isOpen={true}
        task={sampleTask}
        defaultDate="2026-12-02"
        onClose={vi.fn()}
        onSave={onSave}
      />
    );

    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Con chưa ăn/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Con đã ăn/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Con thích ăn/i })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Lưu đánh giá/i }));
    expect(screen.getByRole('alert')).toHaveTextContent(/chọn 1 mức độ/i);
    expect(onSave).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole('button', { name: /Con chưa ăn/i }));
    fireEvent.change(screen.getByLabelText(/Ghi chú sau hoạt động/i), {
      target: { value: 'Con đã chịu ngửi thử' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Lưu đánh giá/i }));

    expect(onSave).toHaveBeenCalledWith({
      taskId: 'w1-feeding-gi-1',
      date: '2026-12-02',
      rating: 'not-eaten',
      note: 'Con đã chịu ngửi thử',
    });
  });
});
