import { fireEvent, render, screen, within } from '@testing-library/react';
import { beforeEach, expect, it } from 'vitest';
import { App } from '@/App';

const key = 'app-cau-vong-demo-state-v3';
const v5GuestKey = 'app-cau-vong-family-v5:guest';
const seedActiveChild = () => {
  localStorage.setItem(
    key,
    JSON.stringify({
      schemaVersion: 4,
      activeMode: 'child',
      parentTab: 'today',
      onboardingState: { step: 'completed', completed: true },
    })
  );
};
const openParent = () => {
  fireEvent.click(screen.getByRole('button', { name: 'Dành cho bố mẹ' }));
  fireEvent.click(screen.getByRole('button', { name: 'Mở' }));
};

beforeEach(() => localStorage.clear());

it.each(['Nghỉ', 'Dừng', 'Giúp con', 'Đau', 'Ồn quá'])(
  'delivers %s only after selection and preserves it through acknowledgment and reload',
  (label) => {
    seedActiveChild();
    const view = render(<App />);
    fireEvent.click(screen.getByRole('button', { name: 'Con cần…' }));
    expect(JSON.parse(localStorage.getItem(v5GuestKey)!).needRequests ?? []).toEqual([]);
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
    const saved = JSON.parse(localStorage.getItem(v5GuestKey)!);
    expect(saved.needRequests).toHaveLength(1);
    expect(saved.activityLogs).toHaveLength(0);
    expect(saved.stars).toBe(0);
  }
);

it('keeps family requests out of child mode and only shows them to parents', () => {
  seedActiveChild();
  render(<App />);
  fireEvent.click(screen.getByRole('button', { name: 'Con cần…' }));
  fireEvent.click(screen.getByRole('button', { name: 'Chọn thẻ: Đau' }));
  fireEvent.click(screen.getByRole('button', { name: 'Quay lại tiếp tục' }));
  expect(screen.queryByRole('region', { name: 'Con vừa cần hỗ trợ' })).not.toBeInTheDocument();
  openParent();
  expect(
    within(screen.getByRole('region', { name: 'Con vừa cần hỗ trợ' })).getByText('Đau')
  ).toBeInTheDocument();
});

it('persists drafted support result without marking the request as supported prematurely', () => {
  seedActiveChild();
  const view = render(<App />);
  fireEvent.click(screen.getByRole('button', { name: 'Con cần…' }));
  fireEvent.click(screen.getByRole('button', { name: 'Chọn thẻ: Đau' }));
  fireEvent.click(screen.getByRole('button', { name: 'Quay lại tiếp tục' }));
  openParent();
  fireEvent.change(screen.getByLabelText('Kết quả hỗ trợ'), {
    target: { value: 'Đã ngồi cạnh con' },
  });
  expect(JSON.parse(localStorage.getItem(v5GuestKey)!).needRequests[0]).toMatchObject({
    result: 'Đã ngồi cạnh con',
  });
  expect(JSON.parse(localStorage.getItem(v5GuestKey)!).needRequests[0].supportedAt).toBeUndefined();
  view.unmount();
  render(<App />);
  expect(screen.getByLabelText('Kết quả hỗ trợ')).toHaveValue('Đã ngồi cạnh con');
});
