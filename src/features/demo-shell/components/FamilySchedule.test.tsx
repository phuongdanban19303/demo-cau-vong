import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { AuthProvider } from '@/features/auth';
import { DemoShell } from './DemoShell';

function renderDemoShell() {
  return render(
    <AuthProvider>
      <DemoShell />
    </AuthProvider>
  );
}

beforeEach(() => {
  localStorage.clear();
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date(2026, 10, 23, 10));
});

afterEach(() => vi.useRealTimers());

it('adds a Monday activity to week two and shows it to the child on that Monday', () => {
  const view = renderDemoShell();
  fireEvent.click(screen.getByRole('button', { name: /Góc bố mẹ/ }));
  fireEvent.click(screen.getByRole('button', { name: 'Lịch tập' }));
  fireEvent.click(screen.getByRole('button', { name: 'Tuần 2' }));
  fireEvent.change(screen.getByLabelText('Chọn bài thực hành cho tuần 2'), {
    target: { value: 'self-care-wash-hands' },
  });
  fireEvent.click(screen.getByRole('button', { name: /Thêm vào/ }));
  const timetable = screen.getByRole('table', { name: /Thời khóa biểu/ });
  expect(within(timetable).getByText('Rửa tay sạch trước khi ăn')).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: 'Sang Góc của con' }));
  expect(screen.queryByRole('button', { name: 'Chơi ngay: Rửa tay sạch' })).toBeNull();
  vi.setSystemTime(new Date(2026, 10, 30, 10));
  act(() => window.dispatchEvent(new Event('focus')));
  expect(screen.getByRole('button', { name: 'Chơi ngay: Rửa tay sạch' })).toBeInTheDocument();
  view.unmount();
  renderDemoShell();
  expect(screen.getByRole('button', { name: 'Chơi ngay: Rửa tay sạch' })).toBeInTheDocument();
});

it('retains the current turn when reloading a child activity before switching modes', () => {
  const view = renderDemoShell();
  fireEvent.click(screen.getByRole('button', { name: /Góc của con/ }));
  fireEvent.click(screen.getByRole('button', { name: /Chọn trò khác/ }));
  fireEvent.click(screen.getByRole('button', { name: /Chơi cùng nhau/ }));
  fireEvent.click(screen.getByRole('button', { name: 'Chơi ngay: Chơi bóng' }));
  fireEvent.click(screen.getByRole('button', { name: 'Bắt đầu' }));
  fireEvent.click(screen.getByRole('button', { name: /Đổi lượt/ }));
  view.unmount();
  renderDemoShell();
  fireEvent.click(screen.getByRole('button', { name: /Chơi tiếp/ }));
  expect(screen.getByText('Lượt bố/mẹ')).toBeInTheDocument();
});
