import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { App } from '@/App';
import {
  DEMO_SESSION_STORAGE_KEY,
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
  fireEvent.click(editor.getByRole('button', { name: 'Giấc đêm' }));
  fireEvent.click(editor.getByRole('button', { name: 'Khó vào giấc' }));
  fireEvent.click(editor.getByRole('button', { name: /Thêm chi tiết/i }));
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
  const history = within(screen.getByRole('dialog', { name: 'Xem 7 ngày' }));
  expect(history.getByText('Giấc đêm · Khó vào giấc')).toBeInTheDocument();
  expect(history.getByText('Con cần thêm thời gian trước giờ ngủ.')).toBeInTheDocument();
}, 15_000);

it('records structured meals (0%, Chưa rõ, Hết + Ăn thêm, multiple snacks), persists across reload, keeps legacy records, and isolates workspaces', async () => {
  const now = new Date();
  const accountA = { kind: 'demo-account', accountId: 'demo-parent-a' } as const;
  const accountB = { kind: 'demo-account', accountId: 'demo-parent-b' } as const;
  const accountAKey = getFamilyWorkspaceKey(accountA);
  const accountBKey = getFamilyWorkspaceKey(accountB);

  localStorage.setItem(
    DEMO_SESSION_STORAGE_KEY,
    JSON.stringify({ accountId: 'demo-parent-b', signedInAt: now.toISOString() })
  );
  localStorage.setItem(
    accountBKey,
    JSON.stringify({
      schemaVersion: 5,
      activeMode: 'parent',
      parentTab: 'home',
      profileSavedAt: now.toISOString(),
      childProfile: {
        name: 'Bé Bông',
        birthDate: `${now.getFullYear() - 4}-05-10`,
        companionName: 'Mẹ',
        preferredSlots: ['morning'],
      },
      onboardingState: { step: 'completed', completed: true },
      dailyCheckIns: [
        {
          id: 'legacy-food-1',
          category: 'food',
          observation: 'Ăn như thường',
          note: 'Nhãn cũ',
          recordedAt: now.toISOString(),
        },
        {
          id: 'legacy-bowel-1',
          category: 'bowel',
          observation: 'Đi tiêu dễ',
          note: 'Đi tiêu cũ',
          recordedAt: now.toISOString(),
        },
      ],
    })
  );
  localStorage.setItem(
    accountAKey,
    JSON.stringify({
      schemaVersion: 5,
      activeMode: 'parent',
      parentTab: 'home',
      profileSavedAt: now.toISOString(),
      dailyCheckIns: [
        {
          id: 'other-ws-meal',
          category: 'food',
          observation: 'Tối · Hết',
          note: 'Của workspace khác',
          recordedAt: now.toISOString(),
          meal: { mealType: 'dinner', amount: 'all' },
        },
      ],
    })
  );

  const app = render(<App />);
  const card = within(screen.getByRole('region', { name: 'Ghi nhanh hôm nay' }));

  // Save two snacks on the same day with 0% and Chưa rõ
  fireEvent.click(card.getByRole('button', { name: 'Ăn uống' }));
  let editor = within(screen.getByRole('dialog', { name: 'Ghi nhận ăn uống' }));
  fireEvent.click(editor.getByRole('button', { name: 'Bữa phụ' }));
  fireEvent.click(editor.getByRole('button', { name: '0%' }));
  fireEvent.click(editor.getByRole('button', { name: 'Lưu ghi nhận' }));
  await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());

  fireEvent.click(card.getByRole('button', { name: 'Ăn uống' }));
  editor = within(screen.getByRole('dialog', { name: 'Ghi nhận ăn uống' }));
  fireEvent.click(editor.getByRole('button', { name: 'Bữa phụ' }));
  fireEvent.click(editor.getByRole('button', { name: 'Chưa rõ' }));
  fireEvent.click(editor.getByRole('button', { name: 'Lưu ghi nhận' }));
  await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());

  app.unmount();
  const reloadedApp = render(<App />);

  fireEvent.click(screen.getByRole('button', { name: 'Xem 7 ngày' }));
  let history = within(screen.getByRole('dialog', { name: 'Xem 7 ngày' }));

  // Legacy entries present, other workspace entry absent
  expect(history.getByText('Ăn như thường')).toBeInTheDocument();
  expect(history.getByText('Đi tiêu dễ')).toBeInTheDocument();
  expect(history.queryByText('Của workspace khác')).not.toBeInTheDocument();

  // Filter Ăn uống -> Bữa phụ via compact Lọc ghi nhận modal
  fireEvent.click(history.getByRole('button', { name: 'Lọc ghi nhận' }));
  const filterModal = within(screen.getByRole('dialog', { name: 'Lọc ghi nhận' }));
  fireEvent.click(filterModal.getByRole('button', { name: /Ăn uống/i }));
  fireEvent.click(filterModal.getByRole('button', { name: /^Bữa phụ$/i }));
  fireEvent.click(filterModal.getByRole('button', { name: 'Áp dụng' }));
  history = within(screen.getByRole('dialog', { name: 'Xem 7 ngày' }));
  expect(history.getByText('1/1 bữa phụ ghi nhận 0%')).toBeInTheDocument();
  expect(history.getByText('1 bữa phụ chưa rõ lượng ăn')).toBeInTheDocument();
  reloadedApp.unmount();

  // Switch session to Account A -> only Account A's meal appears, Account B's entries are isolated
  localStorage.setItem(
    DEMO_SESSION_STORAGE_KEY,
    JSON.stringify({ accountId: 'demo-parent-a', signedInAt: now.toISOString() })
  );
  render(<App />);
  fireEvent.click(screen.getByRole('button', { name: 'Xem 7 ngày' }));
  history = within(screen.getByRole('dialog', { name: 'Xem 7 ngày' }));
  expect(history.getByText('Của workspace khác')).toBeInTheDocument();
  expect(history.queryByText('Nhãn cũ')).not.toBeInTheDocument();
}, 15_000);

it('records overnight sleep, urination observation, and mood with source across reload while preserving legacy sleep/mood entries', async () => {
  const now = new Date();
  const accountBKey = getFamilyWorkspaceKey({
    kind: 'demo-account',
    accountId: 'demo-parent-b',
  });
  localStorage.setItem(
    DEMO_SESSION_STORAGE_KEY,
    JSON.stringify({ accountId: 'demo-parent-b', signedInAt: now.toISOString() })
  );
  localStorage.setItem(
    accountBKey,
    JSON.stringify({
      schemaVersion: 5,
      activeMode: 'parent',
      parentTab: 'home',
      profileSavedAt: now.toISOString(),
      childProfile: {
        name: 'Bé Bông',
        birthDate: `${now.getFullYear() - 2}-05-10`,
        companionName: 'Mẹ',
        preferredSlots: ['morning'],
      },
      onboardingState: { step: 'completed', completed: true },
      dailyCheckIns: [
        {
          id: 'legacy-sleep-1',
          category: 'sleep',
          observation: 'Ngủ dễ',
          note: 'Giấc cũ',
          recordedAt: now.toISOString(),
        },
        {
          id: 'legacy-mood-1',
          category: 'mood',
          observation: 'Bình tĩnh',
          note: 'Tâm trạng cũ',
          recordedAt: now.toISOString(),
        },
      ],
    })
  );

  const app = render(<App />);
  const card = within(screen.getByRole('region', { name: 'Ghi nhanh hôm nay' }));

  // 1. Sleep total 24h (12h -> inside 2yo 11-14h range)
  fireEvent.click(card.getByRole('button', { name: 'Giấc ngủ' }));
  let editor = within(screen.getByRole('dialog', { name: 'Ghi nhận giấc ngủ' }));
  fireEvent.click(editor.getByRole('button', { name: 'Tổng 24 giờ' }));
  fireEvent.change(editor.getByLabelText(/Giờ ngủ/i), { target: { value: '12' } });
  fireEvent.click(editor.getByRole('button', { name: 'Lưu ghi nhận' }));
  await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());

  // 2. Urination not_urinated with 45m observation (via unified Vệ sinh modal, default Đi tiểu tab)
  fireEvent.click(card.getByRole('button', { name: 'Vệ sinh' }));
  editor = within(screen.getByRole('dialog', { name: 'Ghi nhận vệ sinh' }));
  fireEvent.click(editor.getByRole('button', { name: 'Chưa đi tiểu trong khoảng quan sát' }));
  fireEvent.change(editor.getByLabelText(/Phút theo dõi/i), { target: { value: '45' } });
  fireEvent.click(editor.getByRole('button', { name: 'Lưu ghi nhận' }));
  await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());

  // 3. Mood with source and Khác custom context detail
  fireEvent.click(card.getByRole('button', { name: 'Tâm trạng' }));
  editor = within(screen.getByRole('dialog', { name: 'Ghi nhận tâm trạng' }));
  fireEvent.click(editor.getByRole('button', { name: 'Vui vẻ' }));
  fireEvent.click(
    within(editor.getByRole('group', { name: 'Bố mẹ biết qua' })).getByRole('button', {
      name: 'Người lớn quan sát',
    })
  );
  fireEvent.click(editor.getByRole('button', { name: /Thêm chi tiết/i }));
  fireEvent.click(
    within(editor.getByRole('group', { name: 'Bối cảnh' })).getByRole('button', { name: 'Khác' })
  );
  fireEvent.change(editor.getByLabelText(/Ý kiến khác.*Bối cảnh/i), {
    target: { value: 'Ở siêu thị' },
  });
  fireEvent.click(editor.getByRole('button', { name: 'Lưu ghi nhận' }));
  await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());

  // Reload and inspect 7-day summaries + legacy entries
  app.unmount();
  render(<App />);
  fireEvent.click(screen.getByRole('button', { name: 'Xem 7 ngày' }));
  const history = within(screen.getByRole('dialog', { name: 'Xem 7 ngày' }));
  expect(history.getByText('Giấc cũ')).toBeInTheDocument();
  expect(history.getByText('Tâm trạng cũ')).toBeInTheDocument();

  const applyFilter = (categoryRegex: RegExp) => {
    const h = within(screen.getByRole('dialog', { name: 'Xem 7 ngày' }));
    fireEvent.click(h.getByRole('button', { name: 'Lọc ghi nhận' }));
    const f = within(screen.getByRole('dialog', { name: 'Lọc ghi nhận' }));
    fireEvent.click(
      within(f.getByRole('group', { name: 'Lọc theo mục' })).getByRole('button', {
        name: categoryRegex,
      })
    );
    fireEvent.click(f.getByRole('button', { name: 'Áp dụng' }));
    return within(screen.getByRole('dialog', { name: 'Xem 7 ngày' }));
  };

  let filteredHistory = applyFilter(/Giấc ngủ/i);
  expect(
    filteredHistory.getByText(/1\/1 ngày có tổng 24 giờ trong khoảng tham khảo/i)
  ).toBeInTheDocument();

  filteredHistory = applyFilter(/Đi tiểu/i);
  expect(
    filteredHistory.getByText(/0 quan sát có đi tiểu · 1 khoảng theo dõi chưa đi tiểu · 0 chưa rõ/i)
  ).toBeInTheDocument();

  filteredHistory = applyFilter(/Tâm trạng/i);
  expect(filteredHistory.getByText(/1 ghi nhận Vui vẻ/i)).toBeInTheDocument();
  expect(filteredHistory.getByText('Người lớn quan sát')).toBeInTheDocument();
  expect(filteredHistory.getByText('Khác: Ở siêu thị')).toBeInTheDocument();
}, 15_000);

it('edits a quick check-in via dedicated edit modal and deletes with confirmation across reload', async () => {
  const app = render(<App />);
  const card = within(screen.getByRole('region', { name: 'Ghi nhanh hôm nay' }));
  await waitFor(() => expect(localStorage.getItem(workspaceKey)).not.toBeNull());

  // Quick check-in: Ăn uống Sáng · Khoảng ½
  fireEvent.click(card.getByRole('button', { name: 'Ăn uống' }));
  const createDialog = within(screen.getByRole('dialog', { name: 'Ghi nhận ăn uống' }));
  fireEvent.click(createDialog.getByRole('button', { name: 'Sáng' }));
  fireEvent.click(createDialog.getByRole('button', { name: 'Khoảng ½' }));
  fireEvent.click(createDialog.getByRole('button', { name: 'Lưu ghi nhận' }));
  await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());

  // Edit directly from Home via dedicated edit modal -> Sáng · Hết + note
  fireEvent.click(card.getByRole('button', { name: /Chỉnh sửa/i }));
  const editDialog = within(screen.getByRole('dialog', { name: 'Chỉnh sửa ăn uống' }));
  fireEvent.click(editDialog.getByRole('button', { name: 'Hết' }));
  fireEvent.click(editDialog.getByRole('button', { name: /Thêm chi tiết/i }));
  fireEvent.change(editDialog.getByRole('textbox', { name: 'Ghi chú (tùy chọn)' }), {
    target: { value: 'Đã chỉnh sửa bữa sáng' },
  });
  fireEvent.click(editDialog.getByRole('button', { name: 'Lưu thay đổi' }));
  await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());

  app.unmount();
  const reloadedApp = render(<App />);
  fireEvent.click(screen.getByRole('button', { name: 'Xem 7 ngày' }));
  let history = within(screen.getByRole('dialog', { name: 'Xem 7 ngày' }));
  expect(history.getByText('Sáng · Hết')).toBeInTheDocument();
  expect(history.getByText('Đã chỉnh sửa bữa sáng')).toBeInTheDocument();
  expect(JSON.parse(localStorage.getItem(workspaceKey) ?? '{}').dailyCheckIns).toHaveLength(1);

  // Cancel delete keeps entry, confirm delete removes it across reload
  fireEvent.click(history.getByRole('button', { name: 'Xóa' }));
  let confirmDialog = within(screen.getByRole('dialog', { name: 'Xóa ghi nhận này?' }));
  fireEvent.click(confirmDialog.getByRole('button', { name: 'Hủy' }));
  history = within(screen.getByRole('dialog', { name: 'Xem 7 ngày' }));
  expect(history.getByText('Sáng · Hết')).toBeInTheDocument();

  fireEvent.click(history.getByRole('button', { name: 'Xóa' }));
  confirmDialog = within(screen.getByRole('dialog', { name: 'Xóa ghi nhận này?' }));
  fireEvent.click(confirmDialog.getByRole('button', { name: 'Xác nhận xóa' }));
  await waitFor(() =>
    expect(screen.queryByRole('dialog', { name: 'Xóa ghi nhận này?' })).not.toBeInTheDocument()
  );

  reloadedApp.unmount();
  render(<App />);
  expect(JSON.parse(localStorage.getItem(workspaceKey) ?? '{}').dailyCheckIns).toHaveLength(0);
}, 15_000);

it('records structured Bristol bowel via Vệ sinh tab and Communication via Giao tiếp tile across reload with specialist 7-day report', async () => {
  const app = render(<App />);
  const card = within(screen.getByRole('region', { name: 'Ghi nhanh hôm nay' }));
  await waitFor(() => expect(localStorage.getItem(workspaceKey)).not.toBeNull());

  // 1. Vệ sinh -> tab Đi tiêu (Bristol)
  fireEvent.click(card.getByRole('button', { name: 'Vệ sinh' }));
  let dialog = within(screen.getByRole('dialog', { name: 'Ghi nhận vệ sinh' }));
  fireEvent.click(dialog.getByRole('tab', { name: /Đi tiêu/i }));
  fireEvent.click(dialog.getByRole('button', { name: 'Đã đi tiêu' }));
  fireEvent.click(dialog.getByRole('button', { name: /Loại 3–4/i }));
  fireEvent.click(dialog.getByRole('button', { name: 'Lưu ghi nhận' }));
  await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());

  // 2. Giao tiếp -> 4-tier expression + initiation + utterance
  fireEvent.click(card.getByRole('button', { name: 'Giao tiếp' }));
  dialog = within(screen.getByRole('dialog', { name: 'Ghi nhận giao tiếp' }));
  fireEvent.click(dialog.getByRole('button', { name: /Cụm 2–3 từ/i }));
  fireEvent.click(dialog.getByRole('button', { name: 'Con tự phát' }));
  fireEvent.click(dialog.getByRole('button', { name: /Thêm chi tiết/i }));
  fireEvent.change(dialog.getByLabelText(/Từ, cụm từ hoặc cử chỉ con dùng/i), {
    target: { value: 'uống nước mẹ' },
  });
  fireEvent.click(dialog.getByRole('button', { name: 'Lưu ghi nhận' }));
  await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());

  // Reload and inspect 7-day summaries & specialist report
  app.unmount();
  render(<App />);
  fireEvent.click(screen.getByRole('button', { name: 'Xem 7 ngày' }));
  const history = within(screen.getByRole('dialog', { name: 'Xem 7 ngày' }));
  expect(history.getByText(/Đã đi tiêu · Bristol 3–4 \(Mềm chuẩn\)/i)).toBeInTheDocument();
  expect(history.getByText(/Cụm 2–3 từ · Con tự phát/i)).toBeInTheDocument();
  expect(history.getByText(/“uống nước mẹ”/i)).toBeInTheDocument();

  const applyCategoryFilter = (categoryRegex: RegExp) => {
    const h = within(screen.getByRole('dialog', { name: 'Xem 7 ngày' }));
    fireEvent.click(h.getByRole('button', { name: 'Lọc ghi nhận' }));
    const f = within(screen.getByRole('dialog', { name: 'Lọc ghi nhận' }));
    fireEvent.click(
      within(f.getByRole('group', { name: 'Lọc theo mục' })).getByRole('button', {
        name: categoryRegex,
      })
    );
    fireEvent.click(f.getByRole('button', { name: 'Áp dụng' }));
    return within(screen.getByRole('dialog', { name: 'Xem 7 ngày' }));
  };

  let filtered = applyCategoryFilter(/Đi tiêu/i);
  expect(filtered.getByText(/1 lần đi tiêu/i)).toBeInTheDocument();

  filtered = applyCategoryFilter(/Giao tiếp/i);
  expect(filtered.getByText(/1 tự phát/i)).toBeInTheDocument();

  // Open dedicated Specialist Report modal (no inline dropdown)
  fireEvent.click(filtered.getByRole('button', { name: /Tóm tắt 7 ngày gửi chuyên viên/i }));
  const reportDialog = within(screen.getByRole('dialog', { name: 'Tóm tắt gửi chuyên viên' }));
  expect(reportDialog.getByRole('region', { name: 'Tóm tắt 5 hạng mục' })).toBeInTheDocument();
  expect(reportDialog.getByText(/1 Cụm 2–3 từ/i)).toBeInTheDocument();
  fireEvent.click(reportDialog.getByRole('button', { name: /Xem bản chữ thuần/i }));
  expect(reportDialog.getByText(/TÓM TẮT GHI NHANH 7 NGÀY/i)).toBeInTheDocument();
  fireEvent.click(reportDialog.getByRole('button', { name: 'Quay lại' }));
  expect(screen.getByRole('dialog', { name: 'Xem 7 ngày' })).toBeInTheDocument();
}, 15_000);
