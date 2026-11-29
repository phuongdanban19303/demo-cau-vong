import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { App } from '@/App';

beforeEach(() => {
  localStorage.clear();
  vi.useFakeTimers();
});

afterEach(() => vi.useRealTimers());

it.each(['Thêm một chút', 'Cần giúp'])('keeps home reminders after choosing %s', (request) => {
  render(<App />);
  fireEvent.click(screen.getByRole('button', { name: /Góc bố mẹ/ }));
  fireEvent.click(screen.getByRole('button', { name: 'Lịch tập' }));
  fireEvent.click(screen.getByRole('button', { name: /Mẫu: Xem tivi/ }));
  fireEvent.change(screen.getByLabelText('Số phút đếm ngược'), { target: { value: '1' } });
  fireEvent.click(screen.getByRole('button', { name: /Bắt đầu hẹn giờ Bây giờ/ }));
  fireEvent.click(screen.getByRole('button', { name: /Sang Góc của con/ }));
  fireEvent.click(screen.getByRole('button', { name: request }));
  act(() => vi.advanceTimersByTime(30_000));
  expect(screen.getByRole('status')).toHaveTextContent('Còn 30 giây nữa mình chuyển sang Đi tắm');
  act(() => vi.advanceTimersByTime(20_000));
  expect(screen.getByRole('status')).toHaveTextContent('Còn 10 giây nữa mình chuyển sang Đi tắm');
});

it('opens transition setup without selected assessment problems', () => {
  localStorage.setItem(
    'app-cau-vong-demo-state-v3',
    JSON.stringify({ activeMode: 'parent', selectedProblems: [] })
  );
  render(<App />);
  fireEvent.click(screen.getByRole('button', { name: 'Lịch tập' }));
  expect(screen.getByRole('button', { name: /Mẫu: Xem tivi/ })).toBeInTheDocument();
});

it('keeps child home free of an unassigned transition', () => {
  render(<App />);
  fireEvent.click(screen.getByRole('button', { name: /Góc của con/i }));
  expect(screen.queryByRole('region', { name: 'Bây giờ và Tiếp theo' })).not.toBeInTheDocument();
});

it('delivers the selected reminder outside home, keeps time after a request and finishes without inventing a next task', () => {
  render(<App />);
  fireEvent.click(screen.getByRole('button', { name: /Góc bố mẹ/i }));
  const schedule = () => fireEvent.click(screen.getByRole('button', { name: 'Lịch tập' }));
  schedule();
  const start = screen.getByRole('button', { name: /Bắt đầu hẹn giờ Bây giờ/ });
  expect(start).toBeDisabled();
  fireEvent.click(screen.getByRole('button', { name: /Mẫu: Xem tivi/ }));
  fireEvent.change(screen.getByLabelText('Số phút đếm ngược'), { target: { value: '1' } });
  fireEvent.click(screen.getByLabelText('30 giây'));
  fireEvent.click(start);
  fireEvent.click(screen.getByRole('button', { name: /Sang Góc của con/ }));
  fireEvent.click(screen.getByRole('button', { name: 'Thêm một chút' }));
  expect(
    screen.getByRole('progressbar', { name: 'Thời gian chuyển hoạt động' })
  ).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: /Bắt đầu trò: Ghép chữ theo hình/ }));
  act(() => vi.advanceTimersByTime(30_000));
  expect(screen.queryByText(/Còn 30 giây nữa mình chuyển/)).not.toBeInTheDocument();
  act(() => vi.advanceTimersByTime(20_000));
  expect(screen.getByText(/Còn 10 giây nữa mình chuyển sang Đi tắm/)).toBeInTheDocument();
});

it('publishes just the chosen pair and clears the completed transition on the child screen', () => {
  render(<App />);
  fireEvent.click(screen.getByRole('button', { name: /Góc bố mẹ/i }));
  fireEvent.click(screen.getByRole('button', { name: 'Lịch tập' }));
  fireEvent.click(screen.getByRole('button', { name: /Mẫu: Xem tivi/ }));
  fireEvent.click(screen.getByRole('button', { name: /Bắt đầu hẹn giờ Bây giờ/ }));
  fireEvent.click(screen.getByRole('button', { name: /Cùng con chuyển sang việc tiếp theo/ }));
  fireEvent.click(screen.getByRole('button', { name: /Sang Góc của con/ }));
  const region = within(screen.getByRole('region', { name: 'Bây giờ và Tiếp theo' }));
  expect(region.getByText('Đi tắm')).toBeInTheDocument();
  expect(region.queryByText('Xem tivi')).not.toBeInTheDocument();
  expect(region.queryByRole('button', { name: 'Thêm một chút' })).not.toBeInTheDocument();
});
