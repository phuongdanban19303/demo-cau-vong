import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { App } from './App';

describe('App Demo Flow', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('walks through all 4 steps from problem selection to timetable and visual charts', () => {
    render(<App />);

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(/App Cầu Vồng/i);

    // Step 1 -> Step 2
    fireEvent.click(screen.getByRole('button', { name: /Tiếp tục: Xem Học liệu/i }));
    expect(screen.getAllByRole('button', { name: /Mở học liệu/i }).length).toBeGreaterThanOrEqual(
      2
    );

    // Step 2 -> Step 3 (Timetable)
    fireEvent.click(screen.getByRole('button', { name: /Lên Thời khóa biểu/i }));
    expect(screen.getByRole('table', { name: /Thời khóa biểu đồng hành/i })).toBeInTheDocument();

    // Complete first task on timetable and verify star increment
    fireEvent.click(screen.getAllByRole('button', { name: 'Hoàn thành' })[0]!);
    expect(screen.getByText(/1 sao khích lệ/i)).toBeInTheDocument();

    // Step 3 -> Step 4 (Charts & Summary)
    fireEvent.click(screen.getByRole('button', { name: /Xem Biểu đồ & Đánh giá/i }));
    expect(screen.getByLabelText(/Biểu đồ xu hướng tiến bộ/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Biểu đồ so sánh Trước và Sau lộ trình/i)).toBeInTheDocument();
  });
});
