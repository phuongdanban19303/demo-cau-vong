import { fireEvent, render, screen, within } from '@testing-library/react';
import { beforeEach, expect, it } from 'vitest';
import { App } from '@/App';

const key = 'app-cau-vong-demo-state-v3';
const openParent = () => {
  fireEvent.click(screen.getByRole('button', { name: 'Dành cho bố mẹ' }));
  fireEvent.click(screen.getByRole('button', { name: 'Mở' }));
};

beforeEach(() => localStorage.clear());

it.each(['Nghỉ', 'Dừng', 'Giúp con', 'Đau', 'Ồn quá'])(
  'delivers %s only after selection and preserves it through acknowledgment and reload',
  (label) => {
    const view = render(<App />);
    fireEvent.click(screen.getByRole('button', { name: /Góc của con/ }));
    fireEvent.click(screen.getByRole('button', { name: 'Con cần…' }));
    expect(JSON.parse(localStorage.getItem(key)!).needRequests).toEqual([]);
    fireEvent.click(screen.getByRole('button', { name: 'Chọn thẻ: ' + label }));
    fireEvent.click(screen.getByRole('button', { name: 'Quay lại tiếp tục' }));
    openParent();
    const panel = within(screen.getByRole('region', { name: 'Con vừa cần hỗ trợ' }));
    expect(panel.getByText(label)).toBeInTheDocument();
    fireEvent.change(panel.getByLabelText('Kết quả hỗ trợ'), {
      target: { value: 'Đã ngồi nghỉ cùng con' },
    });
    fireEvent.click(panel.getByRole('button', { name: 'Đã hỗ trợ con' }));
    expect(panel.queryByRole('button', { name: 'Đã hỗ trợ con' })).not.toBeInTheDocument();
    view.unmount();
    render(<App />);
    fireEvent.click(screen.getByText('Đã hỗ trợ (1)'));
    expect(screen.getByText('Đã ngồi nghỉ cùng con')).toBeInTheDocument();
    const saved = JSON.parse(localStorage.getItem(key)!);
    expect(saved.needRequests).toHaveLength(1);
    expect(saved.abcIncidents).toHaveLength(0);
    expect(saved.activityLogs).toHaveLength(0);
    expect(saved.stars).toBe(0);
  }
);

it('keeps family requests private and restores them after using demonstration data', () => {
  render(<App />);
  fireEvent.click(screen.getByRole('button', { name: /Góc của con/ }));
  fireEvent.click(screen.getByRole('button', { name: 'Con cần…' }));
  fireEvent.click(screen.getByRole('button', { name: 'Chọn thẻ: Đau' }));
  fireEvent.click(screen.getByRole('button', { name: 'Quay lại tiếp tục' }));
  expect(screen.queryByRole('region', { name: 'Con vừa cần hỗ trợ' })).not.toBeInTheDocument();
  openParent();
  fireEvent.click(screen.getByRole('button', { name: 'Cho ông bà xem' }));
  expect(screen.queryByRole('region', { name: 'Con vừa cần hỗ trợ' })).not.toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: 'Góc bố mẹ' }));
  fireEvent.click(screen.getByRole('button', { name: 'Mở' }));
  fireEvent.click(screen.getByRole('button', { name: 'Dữ liệu minh họa' }));
  fireEvent.click(screen.getAllByRole('button', { name: 'Mở dữ liệu minh họa' })[0]!);
  expect(screen.queryByRole('region', { name: 'Con vừa cần hỗ trợ' })).not.toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: 'Thoát dữ liệu minh họa' }));
  expect(
    within(screen.getByRole('region', { name: 'Con vừa cần hỗ trợ' })).getByText('Đau')
  ).toBeInTheDocument();
});

it('opens a request as an editable ABC draft and reopens the saved record', () => {
  render(<App />);
  fireEvent.click(screen.getByRole('button', { name: /Góc của con/ }));
  fireEvent.click(screen.getByRole('button', { name: 'Con cần…' }));
  fireEvent.click(screen.getByRole('button', { name: 'Chọn thẻ: Đau' }));
  fireEvent.click(screen.getByRole('button', { name: 'Quay lại tiếp tục' }));
  openParent();
  fireEvent.change(screen.getByLabelText('Kết quả hỗ trợ'), {
    target: { value: 'Đã ngồi cạnh con' },
  });
  fireEvent.click(screen.getByRole('button', { name: 'Mở nhật ký ABC' }));
  expect(screen.getByLabelText(/Người lớn đã phản hồi/i)).toHaveValue('Đã ngồi cạnh con');
  expect(JSON.parse(localStorage.getItem(key)!).needRequests[0]).toMatchObject({
    result: 'Đã ngồi cạnh con',
  });
  expect(JSON.parse(localStorage.getItem(key)!).needRequests[0].supportedAt).toBeUndefined();
  expect(screen.getByLabelText('Con đã làm gì?')).toHaveValue('Con chọn thẻ “Đau”');
  expect(JSON.parse(localStorage.getItem(key)!).abcIncidents).toHaveLength(0);
  fireEvent.change(screen.getByLabelText('Trước đó có gì?'), { target: { value: 'Sau bữa ăn' } });
  fireEvent.click(screen.getByRole('button', { name: 'Lưu sự việc ABC' }));
  // Return via the parent gate to the main page.
  fireEvent.click(screen.getByRole('button', { name: /Sang Góc của con/ }));
  openParent();
  fireEvent.click(screen.getByRole('button', { name: 'Mở nhật ký ABC' }));
  expect(screen.getByLabelText('Trước đó có gì?')).toHaveValue('Sau bữa ăn');
  fireEvent.click(screen.getByRole('button', { name: 'Lưu sự việc ABC' }));
  expect(JSON.parse(localStorage.getItem(key)!).abcIncidents).toHaveLength(1);
});
