import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { DailyCheckInCard } from '@/features/family-records/components/DailyCheckInCard';
import type { DailyCheckIn } from '@/features/family-records/types/familyRecords.types';

describe('DailyCheckInCard', () => {
  it('keeps the observation and note after a failed save and retries the same record', async () => {
    const onSave = vi.fn<(entry: DailyCheckIn) => Promise<boolean>>();
    onSave.mockResolvedValueOnce(false).mockResolvedValueOnce(true);
    const onDialogChange = vi.fn();
    render(<DailyCheckInCard entries={[]} onSave={onSave} onDialogChange={onDialogChange} />);

    const card = within(screen.getByRole('region', { name: 'Ghi nhanh hôm nay' }));
    for (const category of ['Ăn uống', 'Giấc ngủ', 'Đi tiêu', 'Tâm trạng']) {
      expect(card.getByRole('button', { name: category })).toBeInTheDocument();
    }
    fireEvent.click(card.getByRole('button', { name: 'Giấc ngủ' }));
    const dialog = within(screen.getByRole('dialog'));
    const submit = dialog.getByRole('button', { name: 'Lưu ghi nhận' });
    const option = dialog.getByRole('button', { name: 'Khó vào giấc' });
    const note = dialog.getByRole('textbox', { name: 'Ghi chú (tùy chọn)' });
    expect(onDialogChange).toHaveBeenLastCalledWith(true);
    expect(submit).toBeDisabled();
    expect(note).toHaveAttribute('maxlength', '160');

    fireEvent.click(option);
    fireEvent.change(note, { target: { value: '  Chợp mắt muộn  ' } });
    fireEvent.click(submit);
    fireEvent.click(submit);
    expect(onSave).toHaveBeenCalledTimes(1);
    expect(await dialog.findByRole('alert')).toHaveTextContent('Chưa lưu được ghi nhận');
    expect(option).toHaveAttribute('aria-pressed', 'true');
    expect(note).toHaveValue('  Chợp mắt muộn  ');
    const [entry] = onSave.mock.calls[0]!;
    expect(entry).toMatchObject({
      category: 'sleep',
      observation: 'Khó vào giấc',
      note: 'Chợp mắt muộn',
    });

    fireEvent.click(submit);
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(onSave).toHaveBeenNthCalledWith(2, entry);
    expect(onDialogChange).toHaveBeenLastCalledWith(false);
    expect(card.getByRole('status')).toHaveTextContent('Đã lưu ghi nhận');
  });

  it('shows recorded observations and handles history with no records', () => {
    const onSave = vi.fn<(entry: DailyCheckIn) => Promise<boolean>>();
    const onDialogChange = vi.fn();
    const { rerender } = render(
      <DailyCheckInCard entries={[]} onSave={onSave} onDialogChange={onDialogChange} />
    );
    fireEvent.click(screen.getByRole('button', { name: 'Xem 7 ngày' }));
    const history = within(screen.getByRole('dialog', { name: 'Ghi nhận 7 ngày' }));
    expect(history.getByText('Chưa có ghi nhận trong 7 ngày qua.')).toBeInTheDocument();

    rerender(
      <DailyCheckInCard
        entries={[
          {
            id: '1',
            category: 'food',
            observation: 'Ăn ít hơn',
            note: 'Bữa trưa',
            recordedAt: new Date().toISOString(),
          },
        ]}
        onSave={onSave}
        onDialogChange={onDialogChange}
      />
    );
    expect(history.getByText('Ăn uống')).toBeInTheDocument();
    expect(history.getByText('Ăn ít hơn')).toBeInTheDocument();
    expect(history.getByText('Bữa trưa')).toBeInTheDocument();
  });

  it('renders 3D category icons, note character counter, and 7-day category filtering', () => {
    const onSave = vi.fn<(entry: DailyCheckIn) => Promise<boolean>>().mockResolvedValue(true);
    const onDialogChange = vi.fn();
    const now = new Date().toISOString();

    const { container } = render(
      <DailyCheckInCard
        entries={[
          {
            id: '1',
            category: 'food',
            observation: 'Ăn ít hơn',
            note: 'Bữa trưa',
            recordedAt: now,
          },
          {
            id: '2',
            category: 'sleep',
            observation: 'Khó vào giấc',
            note: '',
            recordedAt: now,
          },
        ]}
        onSave={onSave}
        onDialogChange={onDialogChange}
      />
    );

    for (const icon of ['checkin-food', 'checkin-sleep', 'checkin-bowel', 'checkin-mood']) {
      expect(container.querySelector(`svg[data-zdog-icon="${icon}"]`)).not.toBeNull();
    }

    fireEvent.click(screen.getByRole('button', { name: 'Ăn uống' }));
    const editor = within(screen.getByRole('dialog', { name: 'Ghi nhận ăn uống' }));
    expect(editor.getByText('0/160')).toBeInTheDocument();
    fireEvent.change(editor.getByRole('textbox', { name: 'Ghi chú (tùy chọn)' }), {
      target: { value: 'Nửa chén cơm' },
    });
    expect(editor.getByText('12/160')).toBeInTheDocument();

    fireEvent.click(editor.getByRole('button', { name: 'Đóng' }));

    fireEvent.click(screen.getByRole('button', { name: 'Xem 7 ngày' }));
    const history = within(screen.getByRole('dialog', { name: 'Ghi nhận 7 ngày' }));
    expect(history.getByText(/Hôm nay/)).toBeInTheDocument();
    expect(history.getByText('Ăn ít hơn')).toBeInTheDocument();
    expect(history.getByText('Khó vào giấc')).toBeInTheDocument();

    const foodFilter = history.getByRole('button', { name: /Lọc Ăn uống/i });
    fireEvent.click(foodFilter);
    expect(foodFilter).toHaveAttribute('aria-pressed', 'true');
    expect(history.getByText('Ăn ít hơn')).toBeInTheDocument();
    expect(history.queryByText('Khó vào giấc')).not.toBeInTheDocument();

    fireEvent.click(foodFilter);
    expect(foodFilter).toHaveAttribute('aria-pressed', 'false');
    expect(history.getByText('Khó vào giấc')).toBeInTheDocument();
  });

  it('auto-hides the saved status banner after 3 seconds', async () => {
    vi.useFakeTimers();
    try {
      const onSave = vi.fn<(entry: DailyCheckIn) => Promise<boolean>>().mockResolvedValue(true);
      const onDialogChange = vi.fn();
      render(<DailyCheckInCard entries={[]} onSave={onSave} onDialogChange={onDialogChange} />);

      fireEvent.click(screen.getByRole('button', { name: 'Tâm trạng' }));
      const editor = within(screen.getByRole('dialog', { name: 'Ghi nhận tâm trạng' }));
      fireEvent.click(editor.getByRole('button', { name: 'Vui vẻ' }));

      await act(async () => {
        fireEvent.click(editor.getByRole('button', { name: 'Lưu ghi nhận' }));
      });

      const status = screen.getByRole('status');
      expect(status).toHaveTextContent('Đã lưu ghi nhận.');

      act(() => {
        vi.advanceTimersByTime(2900);
      });
      expect(status).toHaveTextContent('Đã lưu ghi nhận.');

      act(() => {
        vi.advanceTimersByTime(150);
      });
      expect(status).not.toHaveTextContent('Đã lưu ghi nhận.');
    } finally {
      vi.useRealTimers();
    }
  });

  it('keeps 7-day history compact with collapsed older days and per-day expansion', () => {
    const onSave = vi.fn<(entry: DailyCheckIn) => Promise<boolean>>().mockResolvedValue(true);
    const onDialogChange = vi.fn();
    const now = new Date();
    const yesterday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1, 18, 30);

    const todayEntries: DailyCheckIn[] = Array.from({ length: 7 }, (_, idx) => ({
      id: `today-${idx}`,
      category: 'mood',
      observation: 'Vui vẻ',
      note: `Ghi chú số ${idx + 1}`,
      recordedAt: new Date(now.getTime() - idx * 60_000).toISOString(),
    }));

    render(
      <DailyCheckInCard
        entries={[
          ...todayEntries,
          {
            id: 'yesterday-1',
            category: 'bowel',
            observation: 'Đi tiêu dễ',
            note: 'Hôm qua buổi tối',
            recordedAt: yesterday.toISOString(),
          },
        ]}
        onSave={onSave}
        onDialogChange={onDialogChange}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: 'Xem 7 ngày' }));
    const history = within(screen.getByRole('dialog', { name: 'Ghi nhận 7 ngày' }));

    expect(history.getByText('Ghi chú số 1')).toBeInTheDocument();
    expect(history.getByText('Ghi chú số 5')).toBeInTheDocument();
    expect(history.queryByText('Ghi chú số 6')).not.toBeInTheDocument();
    expect(history.queryByText('Hôm qua buổi tối')).not.toBeInTheDocument();

    fireEvent.click(history.getByRole('button', { name: /Xem thêm 2 ghi nhận/i }));
    expect(history.getByText('Ghi chú số 6')).toBeInTheDocument();
    expect(history.getByText('Ghi chú số 7')).toBeInTheDocument();

    const yesterdayToggle = history.getByRole('button', { name: /Hôm qua/i });
    expect(yesterdayToggle).toHaveAttribute('aria-expanded', 'false');
    fireEvent.click(yesterdayToggle);
    expect(yesterdayToggle).toHaveAttribute('aria-expanded', 'true');
    expect(history.getByText('Hôm qua buổi tối')).toBeInTheDocument();
  });
});
