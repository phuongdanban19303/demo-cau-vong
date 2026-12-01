import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { App } from './App';

describe('App Demo Flow', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('renders bottom app menu and walks through all 4 steps cleanly', () => {
    render(<App />);

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(/App Cầu Vồng/i);
    const bottomNav = screen.getByRole('navigation', { name: /Menu điều hướng chính/i });
    expect(bottomNav).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /^Vấn đề$/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /^Học liệu$/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /^Lịch tập$/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /^Tiến bộ$/i })).toBeInTheDocument();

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

  it('opens login modal from header, persists multi-role session, and logs out cleanly', () => {
    const { unmount } = render(<App />);

    const headerLoginBtn = screen.getByRole('button', { name: /^Đăng nhập$/i });
    fireEvent.click(headerLoginBtn);

    expect(screen.getByRole('dialog', { name: /Đăng nhập App Cầu Vồng/i })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Vào nhanh Giáo viên/i }));

    expect(
      screen.queryByRole('dialog', { name: /Đăng nhập App Cầu Vồng/i })
    ).not.toBeInTheDocument();
    expect(screen.getByText(/Cô Thu Hà/i)).toBeInTheDocument();
    expect(screen.getByText(/Chế độ Giáo viên/i)).toBeInTheDocument();

    unmount();
    render(<App />);
    expect(screen.getByText(/Cô Thu Hà/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /^Đăng xuất$/i }));
    expect(screen.queryByText(/Cô Thu Hà/i)).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: /^Đăng nhập$/i })).toBeInTheDocument();
  });
});
