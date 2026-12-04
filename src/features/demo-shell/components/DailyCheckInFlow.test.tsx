import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { App } from '@/App';
import {
  getFamilyWorkspaceKey,
  GUEST_WORKSPACE,
  LEGACY_FAMILY_STATE_KEY,
} from '@/services/familyWorkspace';

const workspaceKey = getFamilyWorkspaceKey(GUEST_WORKSPACE);

beforeEach(() => {
  localStorage.clear();
  localStorage.setItem(
    LEGACY_FAMILY_STATE_KEY,
    JSON.stringify({
      schemaVersion: 4,
      activeMode: 'parent',
      parentTab: 'home',
      onboardingState: { step: 'completed', completed: true },
      stars: 2,
    })
  );
});

afterEach(() => vi.restoreAllMocks());

it('records a daily observation from Home and keeps it after a reload and a failed first save', async () => {
  const app = render(<App />);
  const card = within(screen.getByRole('region', { name: 'Ghi nhanh hôm nay' }));
  await waitFor(() => expect(localStorage.getItem(workspaceKey)).not.toBeNull());

  fireEvent.click(card.getByRole('button', { name: 'Giấc ngủ' }));
  const editor = within(screen.getByRole('dialog', { name: /giấc ngủ/i }));
  fireEvent.click(editor.getByRole('button', { name: 'Khó vào giấc' }));
  const note = editor.getByRole('textbox', { name: 'Ghi chú (tùy chọn)' });
  fireEvent.change(note, { target: { value: 'Con cần thêm thời gian trước giờ ngủ.' } });

  const originalSetItem = Storage.prototype.setItem;
  const write = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(function (
    this: Storage,
    key: string,
    value: string
  ) {
    if (key === workspaceKey) throw new DOMException('Full', 'QuotaExceededError');
    originalSetItem.call(this, key, value);
  });
  const save = editor.getByRole('button', { name: 'Lưu ghi nhận' });
  fireEvent.click(save);
  expect(await editor.findByRole('alert')).toBeInTheDocument();
  expect(note).toHaveValue('Con cần thêm thời gian trước giờ ngủ.');
  write.mockRestore();

  fireEvent.click(save);
  await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
  expect(JSON.parse(localStorage.getItem(workspaceKey) ?? '{}').dailyCheckIns).toHaveLength(1);
  app.unmount();

  render(<App />);
  fireEvent.click(screen.getByRole('button', { name: 'Xem 7 ngày' }));
  const history = within(screen.getByRole('dialog', { name: 'Ghi nhận 7 ngày' }));
  expect(history.getByText('Khó vào giấc')).toBeInTheDocument();
  expect(history.getByText('Con cần thêm thời gian trước giờ ngủ.')).toBeInTheDocument();
});
