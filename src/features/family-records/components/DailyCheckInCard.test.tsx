import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { DailyCheckInCard } from '@/features/family-records/components/DailyCheckInCard';
import type { DailyCheckIn } from '@/features/family-records/types/familyRecords.types';

describe('DailyCheckInCard', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('shows 4 home tiles (Ăn uống, Giấc ngủ, Đi tiểu, Tâm trạng), keeps observation/note on failed save, and retries the same ID & timestamp', async () => {
    const onSave = vi.fn<(entry: DailyCheckIn) => Promise<boolean>>();
    onSave.mockResolvedValueOnce(false).mockResolvedValueOnce(true);
    const onDialogChange = vi.fn();
    render(<DailyCheckInCard entries={[]} onSave={onSave} onDialogChange={onDialogChange} />);

    const card = within(screen.getByRole('region', { name: 'Ghi nhanh hôm nay' }));
    for (const category of ['Ăn uống', 'Giấc ngủ', 'Đi tiểu', 'Tâm trạng']) {
      expect(card.getByRole('button', { name: category })).toBeInTheDocument();
    }
    expect(card.queryByRole('button', { name: 'Đi tiêu' })).not.toBeInTheDocument();

    fireEvent.click(card.getByRole('button', { name: 'Giấc ngủ' }));
    const dialog = within(screen.getByRole('dialog', { name: 'Ghi nhận giấc ngủ' }));
    const submit = dialog.getByRole('button', { name: 'Lưu ghi nhận' });
    expect(onDialogChange).toHaveBeenLastCalledWith(true);
    expect(submit).toBeDisabled();

    fireEvent.click(dialog.getByRole('button', { name: 'Giấc đêm' }));
    expect(submit).toBeDisabled();
    const option = dialog.getByRole('button', { name: 'Khó vào giấc' });
    fireEvent.click(option);
    expect(submit).toBeEnabled();

    fireEvent.click(dialog.getByRole('button', { name: /Thêm chi tiết/i }));
    const note = dialog.getByRole('textbox', { name: 'Ghi chú (tùy chọn)' });
    expect(note).toHaveAttribute('maxlength', '160');

    fireEvent.change(note, { target: { value: '  Chợp mắt muộn  ' } });
    fireEvent.click(submit);
    fireEvent.click(submit);
    expect(onSave).toHaveBeenCalledTimes(1);
    expect(await dialog.findByRole('alert')).toHaveTextContent('Chưa lưu được ghi nhận');
    expect(dialog.getByRole('button', { name: 'Thử lại' })).toBeInTheDocument();
    expect(option).toHaveAttribute('aria-pressed', 'true');
    expect(note).toHaveValue('  Chợp mắt muộn  ');
    const [entry] = onSave.mock.calls[0]!;
    expect(entry).toMatchObject({
      category: 'sleep',
      observation: 'Giấc đêm · Khó vào giấc',
      note: 'Chợp mắt muộn',
      sleep: {
        recordType: 'night',
        quality: 'hard_to_fall_asleep',
      },
    });

    fireEvent.click(dialog.getByRole('button', { name: 'Thử lại' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(onSave).toHaveBeenNthCalledWith(2, entry);
    expect(onDialogChange).toHaveBeenLastCalledWith(false);
    expect(card.getByRole('status')).toHaveTextContent('Đã lưu ghi nhận');
  });

  it('saves Đi tiểu with urination payload, requires duration when Chưa đi tiểu trong khoảng quan sát, and supports Chưa rõ', async () => {
    const onSave = vi.fn<(entry: DailyCheckIn) => Promise<boolean>>().mockResolvedValue(true);
    render(
      <DailyCheckInCard
        entries={[]}
        childBirthDate="2022-05-10"
        onSave={onSave}
        onDialogChange={vi.fn()}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: 'Đi tiểu' }));
    let dialog = within(screen.getByRole('dialog', { name: 'Ghi nhận đi tiểu' }));
    for (const label of ['Đã đi tiểu', 'Chưa đi tiểu trong khoảng quan sát', 'Chưa rõ']) {
      expect(dialog.getByRole('button', { name: label })).toBeInTheDocument();
    }
    expect(dialog.getByRole('button', { name: 'Lưu ghi nhận' })).toBeDisabled();

    // Selecting "Chưa đi tiểu trong khoảng quan sát" requires positive duration
    fireEvent.click(dialog.getByRole('button', { name: 'Chưa đi tiểu trong khoảng quan sát' }));
    expect(dialog.getByText(/Đã theo dõi trong bao lâu/i)).toBeInTheDocument();
    expect(dialog.getByRole('button', { name: 'Lưu ghi nhận' })).toBeDisabled();

    fireEvent.change(dialog.getByLabelText(/Giờ theo dõi/i), { target: { value: '1' } });
    fireEvent.change(dialog.getByLabelText(/Phút theo dõi/i), { target: { value: '15' } });
    expect(dialog.getByRole('button', { name: 'Lưu ghi nhận' })).toBeEnabled();

    await act(async () => {
      fireEvent.click(dialog.getByRole('button', { name: 'Lưu ghi nhận' }));
    });
    expect(onSave).toHaveBeenCalledTimes(1);
    expect(onSave.mock.calls[0]?.[0]).toMatchObject({
      category: 'urination',
      observation: 'Chưa đi tiểu trong khoảng quan sát',
      urination: {
        status: 'not_urinated',
        observedDurationMinutes: 75,
      },
    });

    // Chưa rõ saves without duration
    fireEvent.click(screen.getByRole('button', { name: 'Đi tiểu' }));
    dialog = within(screen.getByRole('dialog', { name: 'Ghi nhận đi tiểu' }));
    fireEvent.click(dialog.getByRole('button', { name: 'Chưa rõ' }));
    expect(dialog.queryByText(/Đã theo dõi trong bao lâu/i)).not.toBeInTheDocument();
    await act(async () => {
      fireEvent.click(dialog.getByRole('button', { name: 'Lưu ghi nhận' }));
    });
    expect(onSave).toHaveBeenCalledTimes(2);
    expect(onSave.mock.calls[1]?.[0]).toMatchObject({
      category: 'urination',
      observation: 'Chưa rõ',
      urination: { status: 'unknown' },
    });
  });

  it('supports Sleep overnight 21:00–06:00, Tổng 24 giờ (duration or Chưa rõ), and age-specific sleep references at 2, 3, and 8', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    vi.setSystemTime(new Date(2026, 11, 9, 10, 0, 0));
    const onSave = vi.fn<(entry: DailyCheckIn) => Promise<boolean>>().mockResolvedValue(true);

    // Age 2 -> 11-14h reference & support prioritized
    const { rerender } = render(
      <DailyCheckInCard
        entries={[]}
        childBirthDate="2024-12-09"
        onSave={onSave}
        onDialogChange={vi.fn()}
      />
    );
    fireEvent.click(screen.getByRole('button', { name: 'Giấc ngủ' }));
    let dialog = within(screen.getByRole('dialog', { name: 'Ghi nhận giấc ngủ' }));
    fireEvent.click(dialog.getByRole('button', { name: /Tham khảo theo tuổi/i }));
    expect(dialog.getByText(/Thời lượng ngủ tham khảo trong 24 giờ/i)).toBeInTheDocument();
    expect(dialog.getByText(/11–14 giờ/i)).toBeInTheDocument();
    expect(dialog.getByRole('link', { name: /AASM/i })).toBeInTheDocument();

    fireEvent.click(dialog.getByRole('button', { name: /Thêm chi tiết/i }));
    const detailOrder2 = dialog
      .getAllByTestId('sleep-detail-field')
      .map((el) => el.getAttribute('data-field'));
    expect(detailOrder2[0]).toBe('sleepSupport');

    // Record overnight 21:00 -> 06:00 with 9 hours
    fireEvent.click(dialog.getByRole('button', { name: 'Giấc đêm' }));
    fireEvent.click(dialog.getByRole('button', { name: 'Ngủ dễ' }));
    fireEvent.change(dialog.getByLabelText(/Giờ ngủ/i), { target: { value: '21:00' } });
    fireEvent.change(dialog.getByLabelText(/Giờ thức/i), { target: { value: '06:00' } });
    fireEvent.change(dialog.getByLabelText(/Giờ thực ngủ/i), { target: { value: '9' } });
    await act(async () => {
      fireEvent.click(dialog.getByRole('button', { name: 'Lưu ghi nhận' }));
    });
    expect(onSave.mock.calls[0]?.[0]).toMatchObject({
      category: 'sleep',
      sleep: {
        recordType: 'night',
        quality: 'easy',
        sleepStartTime: '21:00',
        wakeEndTime: '06:00',
        durationMinutes: 540,
        ageYearsAtRecord: 2,
      },
    });

    // Exact 3rd birthday -> 10-13h reference and Tổng 24 giờ mode
    rerender(
      <DailyCheckInCard
        entries={[]}
        childBirthDate="2023-12-09"
        onSave={onSave}
        onDialogChange={vi.fn()}
      />
    );
    fireEvent.click(screen.getByRole('button', { name: 'Giấc ngủ' }));
    dialog = within(screen.getByRole('dialog', { name: 'Ghi nhận giấc ngủ' }));
    fireEvent.click(dialog.getByRole('button', { name: /Tham khảo theo tuổi/i }));
    expect(dialog.getByText(/10–13 giờ/i)).toBeInTheDocument();

    fireEvent.click(dialog.getByRole('button', { name: 'Tổng 24 giờ' }));
    expect(dialog.queryByRole('button', { name: 'Ngủ dễ' })).not.toBeInTheDocument();
    expect(dialog.getByText('Tổng thời gian thực ngủ')).toBeInTheDocument();
    const saveBtn = dialog.getByRole('button', { name: 'Lưu ghi nhận' });
    expect(saveBtn).toBeDisabled();

    fireEvent.click(dialog.getByRole('button', { name: 'Chưa rõ' }));
    expect(saveBtn).toBeEnabled();
    await act(async () => {
      fireEvent.click(saveBtn);
    });
    expect(onSave.mock.calls[1]?.[0]).toMatchObject({
      category: 'sleep',
      observation: 'Tổng 24 giờ · Chưa rõ',
      sleep: {
        recordType: 'daily_total',
        durationUnknown: true,
        ageYearsAtRecord: 3,
      },
    });

    // Age 8 -> 9-12h reference and sleepStartTime/wakeEndTime prioritized
    rerender(
      <DailyCheckInCard
        entries={[]}
        childBirthDate="2018-12-09"
        onSave={onSave}
        onDialogChange={vi.fn()}
      />
    );
    fireEvent.click(screen.getByRole('button', { name: 'Giấc ngủ' }));
    dialog = within(screen.getByRole('dialog', { name: 'Ghi nhận giấc ngủ' }));
    fireEvent.click(dialog.getByRole('button', { name: /Tham khảo theo tuổi/i }));
    expect(dialog.getByText(/9–12 giờ/i)).toBeInTheDocument();
    fireEvent.click(dialog.getByRole('button', { name: /Thêm chi tiết/i }));
    const detailOrder8 = dialog
      .getAllByTestId('sleep-detail-field')
      .map((el) => el.getAttribute('data-field'));
    expect(detailOrder8[0]).toBe('scheduleTimes');
    fireEvent.click(dialog.getByRole('button', { name: 'Đóng' }));
  });

  it('supports Tâm trạng with 6 emotions, optional Bố mẹ biết qua source, age priorities, and retry preserving ID', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    vi.setSystemTime(new Date(2026, 11, 9, 15, 0, 0));
    const onSave = vi
      .fn<(entry: DailyCheckIn) => Promise<boolean>>()
      .mockResolvedValueOnce(false)
      .mockResolvedValueOnce(true);

    render(
      <DailyCheckInCard
        entries={[]}
        childBirthDate="2022-05-10"
        onSave={onSave}
        onDialogChange={vi.fn()}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: 'Tâm trạng' }));
    const dialog = within(screen.getByRole('dialog', { name: 'Ghi nhận tâm trạng' }));

    const emotionGroup = within(dialog.getByRole('group', { name: 'Tâm trạng hiện tại' }));
    for (const emotion of ['Vui vẻ', 'Bình tĩnh', 'Buồn', 'Lo lắng', 'Khó chịu', 'Chưa rõ']) {
      expect(emotionGroup.getByRole('button', { name: emotion })).toBeInTheDocument();
    }
    const sourceGroup = within(dialog.getByRole('group', { name: 'Bố mẹ biết qua' }));
    for (const source of ['Con nói/chọn thẻ', 'Người lớn quan sát', 'Chưa rõ']) {
      expect(sourceGroup.getByRole('button', { name: source })).toBeInTheDocument();
    }

    fireEvent.click(emotionGroup.getByRole('button', { name: 'Buồn' }));
    fireEvent.click(sourceGroup.getByRole('button', { name: 'Con nói/chọn thẻ' }));
    fireEvent.click(dialog.getByRole('button', { name: /Thêm chi tiết/i }));
    const moodDetails = dialog
      .getAllByTestId('mood-detail-field')
      .map((el) => el.getAttribute('data-field'));
    expect(moodDetails[0]).toBe('childSignal');

    fireEvent.click(dialog.getByRole('button', { name: /Tham khảo theo tuổi/i }));
    expect(dialog.getByRole('link', { name: /AAP/i })).toBeInTheDocument();

    await act(async () => {
      fireEvent.click(dialog.getByRole('button', { name: 'Lưu ghi nhận' }));
    });
    expect(dialog.getByRole('alert')).toHaveTextContent('Chưa lưu được ghi nhận');
    const first = onSave.mock.calls[0]?.[0];

    await act(async () => {
      fireEvent.click(dialog.getByRole('button', { name: 'Thử lại' }));
    });
    expect(onSave).toHaveBeenCalledTimes(2);
    expect(onSave.mock.calls[1]?.[0]).toMatchObject({
      id: first?.id,
      recordedAt: first?.recordedAt,
      category: 'mood',
      observation: 'Buồn',
      mood: {
        emotion: 'sad',
        source: 'child_expressed',
        ageYearsAtRecord: 4,
      },
    });
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('follows meal -> amount -> save flow with collapsed optional sections, 0% hint, Hết + Ăn thêm, and retry preserving ID across midnight', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    vi.setSystemTime(new Date(2026, 11, 9, 23, 59, 0));

    const onSave = vi
      .fn<(entry: DailyCheckIn) => Promise<boolean>>()
      .mockResolvedValueOnce(false)
      .mockResolvedValueOnce(true);
    const onDialogChange = vi.fn();

    render(
      <DailyCheckInCard
        entries={[]}
        childBirthDate="2022-05-10"
        onSave={onSave}
        onDialogChange={onDialogChange}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: 'Ăn uống' }));
    const dialog = within(screen.getByRole('dialog', { name: 'Ghi nhận ăn uống' }));

    // Required groups & collapsed accordions
    const saveBtn = dialog.getByRole('button', { name: 'Lưu ghi nhận' });
    expect(saveBtn).toBeDisabled();
    expect(dialog.getByText('Chọn loại bữa và lượng đã ăn để lưu.')).toBeInTheDocument();
    expect(dialog.getByText('Ước lượng theo phần đã dọn.')).toBeInTheDocument();

    const detailsToggle = dialog.getByRole('button', { name: /Thêm chi tiết/i });
    const referenceToggle = dialog.getByRole('button', { name: /Tham khảo theo tuổi/i });
    expect(detailsToggle).toHaveAttribute('aria-expanded', 'false');
    expect(referenceToggle).toHaveAttribute('aria-expanded', 'false');
    expect(dialog.queryByRole('textbox', { name: /Món đã ăn/i })).not.toBeInTheDocument();

    // Selecting 0% shows guidance
    fireEvent.click(dialog.getByRole('button', { name: 'Trưa' }));
    expect(saveBtn).toBeDisabled();
    fireEvent.click(dialog.getByRole('button', { name: '0%' }));
    expect(saveBtn).toBeEnabled();
    expect(dialog.getByText('Chọn 0% khi bữa đã dọn và con không ăn.')).toBeInTheDocument();

    // Change to Hết and expand Thêm chi tiết -> Ăn thêm: Có + note
    fireEvent.click(dialog.getByRole('button', { name: 'Hết' }));
    expect(dialog.queryByText('Chọn 0% khi bữa đã dọn và con không ăn.')).not.toBeInTheDocument();

    fireEvent.click(detailsToggle);
    expect(detailsToggle).toHaveAttribute('aria-expanded', 'true');
    const noteInput = dialog.getByRole('textbox', { name: 'Ghi chú (tùy chọn)' });
    expect(dialog.getByText('0/160')).toBeInTheDocument();
    fireEvent.change(noteInput, { target: { value: 'Nửa chén cơm' } });
    expect(dialog.getByText('12/160')).toBeInTheDocument();

    const extraGroup = within(dialog.getByRole('group', { name: 'Ăn thêm' }));
    fireEvent.click(extraGroup.getByRole('button', { name: 'Có' }));

    // First save fails -> preserves inputs and allows editing & retrying past midnight with same ID & recordedAt
    await act(async () => {
      fireEvent.click(saveBtn);
    });
    expect(dialog.getByRole('alert')).toHaveTextContent(
      'Chưa lưu được ghi nhận. Bố mẹ thử lại nhé.'
    );
    const firstAttempt = onSave.mock.calls[0]?.[0];
    expect(firstAttempt).toMatchObject({
      category: 'food',
      observation: 'Trưa · Hết',
      note: 'Nửa chén cơm',
      meal: {
        mealType: 'lunch',
        amount: 'all',
        hadExtra: true,
        ageYearsAtRecord: 4,
      },
    });

    // Advance past midnight & edit location before retry
    vi.setSystemTime(new Date(2026, 11, 10, 0, 2, 0));
    const locationGroup = within(dialog.getByRole('group', { name: 'Địa điểm' }));
    fireEvent.click(locationGroup.getByRole('button', { name: 'Ở nhà' }));

    await act(async () => {
      fireEvent.click(dialog.getByRole('button', { name: 'Thử lại' }));
    });
    expect(onSave).toHaveBeenCalledTimes(2);
    const retryAttempt = onSave.mock.calls[1]?.[0];
    expect(retryAttempt?.id).toBe(firstAttempt?.id);
    expect(retryAttempt?.recordedAt).toBe(firstAttempt?.recordedAt);
    expect(retryAttempt?.meal?.location).toBe('home');
    expect(retryAttempt?.meal?.hadExtra).toBe(true);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('adapts Thêm chi tiết field order and Tham khảo theo tuổi sources at exact birthday milestones (2, 3, 4, 6, 8) and handles missing or out-of-range birth dates', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 11, 9, 10, 0, 0));
    const onSave = vi.fn<(entry: DailyCheckIn) => Promise<boolean>>().mockResolvedValue(true);

    // 1. Exact 2 years -> 2-3 UI order (Cách trẻ ăn first) & Tài liệu 2–5 tuổi
    const { rerender, unmount } = render(
      <DailyCheckInCard
        entries={[]}
        childBirthDate="2024-12-09"
        onSave={onSave}
        onDialogChange={vi.fn()}
      />
    );
    fireEvent.click(screen.getByRole('button', { name: 'Ăn uống' }));
    let dialog = within(screen.getByRole('dialog', { name: 'Ghi nhận ăn uống' }));
    fireEvent.click(dialog.getByRole('button', { name: /Thêm chi tiết/i }));
    let detailLabels = dialog
      .getAllByTestId('meal-detail-field')
      .map((el) => el.getAttribute('data-field'));
    expect(detailLabels[0]).toBe('feedingSupport');

    fireEvent.click(dialog.getByRole('button', { name: /Tham khảo theo tuổi/i }));
    expect(dialog.getByText('Mức tham khảo theo ngày')).toBeInTheDocument();
    expect(dialog.getByRole('link', { name: /Tài liệu 2–5 tuổi, Tranh 8/i })).toBeInTheDocument();
    expect(dialog.queryByRole('link', { name: /^Tháp 3–5 tuổi$/i })).not.toBeInTheDocument();
    fireEvent.click(dialog.getByRole('button', { name: 'Đóng' }));

    // 2. Exact 3rd birthday -> STILL 2-3 UI order, but reference switches to Tháp 3–5 tuổi
    rerender(
      <DailyCheckInCard
        entries={[]}
        childBirthDate="2023-12-09"
        onSave={onSave}
        onDialogChange={vi.fn()}
      />
    );
    fireEvent.click(screen.getByRole('button', { name: 'Ăn uống' }));
    dialog = within(screen.getByRole('dialog', { name: 'Ghi nhận ăn uống' }));
    fireEvent.click(dialog.getByRole('button', { name: /Thêm chi tiết/i }));
    detailLabels = dialog
      .getAllByTestId('meal-detail-field')
      .map((el) => el.getAttribute('data-field'));
    expect(detailLabels[0]).toBe('feedingSupport');
    fireEvent.click(dialog.getByRole('button', { name: /Tham khảo theo tuổi/i }));
    expect(dialog.getByRole('link', { name: /^Tháp 3–5 tuổi$/i })).toBeInTheDocument();
    fireEvent.click(dialog.getByRole('button', { name: 'Đóng' }));

    // 3. Age 4 -> 4-5 UI order (Món đã ăn / Món để lại first) & Tháp 3–5 tuổi
    rerender(
      <DailyCheckInCard
        entries={[]}
        childBirthDate="2022-12-09"
        onSave={onSave}
        onDialogChange={vi.fn()}
      />
    );
    fireEvent.click(screen.getByRole('button', { name: 'Ăn uống' }));
    dialog = within(screen.getByRole('dialog', { name: 'Ghi nhận ăn uống' }));
    fireEvent.click(dialog.getByRole('button', { name: /Thêm chi tiết/i }));
    detailLabels = dialog
      .getAllByTestId('meal-detail-field')
      .map((el) => el.getAttribute('data-field'));
    expect(detailLabels.slice(0, 2)).toEqual(['foodsEaten', 'foodsLeft']);
    fireEvent.click(dialog.getByRole('button', { name: 'Đóng' }));

    // 4. Age 8 -> 6-8 UI order (Địa điểm first) & Tháp 6–11 tuổi
    rerender(
      <DailyCheckInCard
        entries={[]}
        childBirthDate="2018-12-09"
        onSave={onSave}
        onDialogChange={vi.fn()}
      />
    );
    fireEvent.click(screen.getByRole('button', { name: 'Ăn uống' }));
    dialog = within(screen.getByRole('dialog', { name: 'Ghi nhận ăn uống' }));
    fireEvent.click(dialog.getByRole('button', { name: /Thêm chi tiết/i }));
    detailLabels = dialog
      .getAllByTestId('meal-detail-field')
      .map((el) => el.getAttribute('data-field'));
    expect(detailLabels[0]).toBe('location');
    fireEvent.click(dialog.getByRole('button', { name: /Tham khảo theo tuổi/i }));
    expect(dialog.getByRole('link', { name: /^Tháp 6–11 tuổi$/i })).toBeInTheDocument();
    fireEvent.click(dialog.getByRole('button', { name: 'Đóng' }));

    // 5. Missing birth date -> common form works & saves
    rerender(<DailyCheckInCard entries={[]} onSave={onSave} onDialogChange={vi.fn()} />);
    fireEvent.click(screen.getByRole('button', { name: 'Ăn uống' }));
    dialog = within(screen.getByRole('dialog', { name: 'Ghi nhận ăn uống' }));
    fireEvent.click(dialog.getByRole('button', { name: 'Bữa phụ' }));
    fireEvent.click(dialog.getByRole('button', { name: 'Chưa rõ' }));
    expect(dialog.getByRole('button', { name: 'Lưu ghi nhận' })).toBeEnabled();
    fireEvent.click(dialog.getByRole('button', { name: 'Đóng' }));

    // 6. Out of range (age 9) -> notice shown, 7-day history still accessible
    rerender(
      <DailyCheckInCard
        entries={[
          {
            id: 'old-1',
            category: 'food',
            observation: 'Ăn như thường',
            note: '',
            recordedAt: new Date(2026, 11, 9, 8).toISOString(),
          },
        ]}
        childBirthDate="2017-12-09"
        onSave={onSave}
        onDialogChange={vi.fn()}
      />
    );
    fireEvent.click(screen.getByRole('button', { name: 'Ăn uống' }));
    dialog = within(screen.getByRole('dialog', { name: 'Ghi nhận ăn uống' }));
    expect(dialog.getByText('Ghi nhận ăn uống dành cho trẻ 2–8 tuổi.')).toBeInTheDocument();
    expect(dialog.queryByRole('button', { name: 'Lưu ghi nhận' })).not.toBeInTheDocument();
    unmount();
  });

  it('shows recorded observations, handles history with no records, and filters 7-day history including legacy Đi tiêu & food summary', () => {
    const onSave = vi.fn<(entry: DailyCheckIn) => Promise<boolean>>();
    const onDialogChange = vi.fn();
    const { rerender } = render(
      <DailyCheckInCard entries={[]} onSave={onSave} onDialogChange={onDialogChange} />
    );
    fireEvent.click(screen.getByRole('button', { name: 'Xem 7 ngày' }));
    const history = within(screen.getByRole('dialog', { name: 'Xem 7 ngày' }));
    expect(history.getByText('Chưa có ghi nhận trong 7 ngày qua.')).toBeInTheDocument();

    const today = new Date();
    const mkLunch = (
      id: string,
      amount: NonNullable<DailyCheckIn['meal']>['amount'],
      extra?: Partial<NonNullable<DailyCheckIn['meal']>>
    ): DailyCheckIn => ({
      id,
      category: 'food',
      observation:
        amount === 'zero'
          ? 'Trưa · 0%'
          : amount === 'all'
            ? 'Trưa · Hết'
            : amount === 'unknown'
              ? 'Trưa · Chưa rõ'
              : 'Trưa · Khoảng ½',
      note: '',
      recordedAt: today.toISOString(),
      meal: { mealType: 'lunch', amount, ...extra },
    });

    rerender(
      <DailyCheckInCard
        entries={[
          mkLunch('l1', 'about_half'),
          mkLunch('l2', 'about_half'),
          mkLunch('l3', 'about_half'),
          mkLunch('l4', 'zero'),
          mkLunch('l5', 'all', { hadExtra: true }),
          mkLunch('l6', 'unknown'),
          {
            id: 'legacy-food',
            category: 'food',
            observation: 'Ăn ít hơn',
            note: 'Bữa trưa cũ',
            recordedAt: today.toISOString(),
          },
          {
            id: 'legacy-bowel',
            category: 'bowel',
            observation: 'Đi tiêu dễ',
            note: 'Ghi nhận cũ',
            recordedAt: today.toISOString(),
          },
          {
            id: 'sleep-1',
            category: 'sleep',
            observation: 'Khó vào giấc',
            note: '',
            recordedAt: today.toISOString(),
          },
        ]}
        onSave={onSave}
        onDialogChange={onDialogChange}
      />
    );

    // Filter "Tất cả" shows legacy Đi tiêu and legacy food (click Xem thêm if > 5 items in same day)
    fireEvent.click(history.getByRole('button', { name: /Xem thêm/i }));
    expect(history.getByText('Đi tiêu')).toBeInTheDocument();
    expect(history.getByText('Đi tiêu dễ')).toBeInTheDocument();
    expect(history.getByText('Ăn ít hơn')).toBeInTheDocument();
    expect(history.getByText('Ăn thêm: Có')).toBeInTheDocument();

    // Filter Ăn uống -> keeps legacy food when no meal sub-filter selected
    const foodFilter = history.getByRole('button', { name: /Ăn uống/i });
    fireEvent.click(foodFilter);
    expect(foodFilter).toHaveAttribute('aria-pressed', 'true');
    expect(history.getByText('Ăn ít hơn')).toBeInTheDocument();
    expect(history.queryByText('Khó vào giấc')).not.toBeInTheDocument();

    // Sub-filter Trưa -> shows quantitative 3/5 summary & separate 1 unknown
    fireEvent.click(history.getByRole('button', { name: /^Trưa$/i }));
    expect(history.getByText('3/5 bữa trưa ghi nhận ăn khoảng ½ phần')).toBeInTheDocument();
    expect(history.getByText('1 bữa trưa chưa rõ lượng ăn')).toBeInTheDocument();
    expect(history.queryByText('Ăn ít hơn')).not.toBeInTheDocument();

    // Return to Tất cả in category filter
    const categoryFilters = within(history.getByRole('group', { name: 'Lọc theo mục' }));
    fireEvent.click(categoryFilters.getByRole('button', { name: /^Tất cả$/i }));
    expect(history.getByText('Khó vào giấc')).toBeInTheDocument();

    // Sleep, Urination, Mood summaries in Xem 7 ngày
    const now = new Date();
    const yesterday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1, 8);
    rerender(
      <DailyCheckInCard
        entries={[
          {
            id: 'sl-total',
            category: 'sleep',
            observation: 'Tổng 24 giờ · 11 giờ',
            note: '',
            recordedAt: now.toISOString(),
            sleep: { recordType: 'daily_total', durationMinutes: 660, ageYearsAtRecord: 2 },
          },
          {
            id: 'sl-night-only',
            category: 'sleep',
            observation: 'Giấc đêm · Ngủ dễ',
            note: '',
            recordedAt: yesterday.toISOString(),
            sleep: {
              recordType: 'night',
              quality: 'easy',
              sleepStartTime: '21:00',
              wakeEndTime: '06:00',
            },
          },
          {
            id: 'ur-1',
            category: 'urination',
            observation: 'Đã đi tiểu',
            note: '',
            recordedAt: now.toISOString(),
            urination: { status: 'urinated', knowSource: 'wet_diaper', method: 'diaper' },
          },
          {
            id: 'ur-2',
            category: 'urination',
            observation: 'Chưa đi tiểu trong khoảng quan sát',
            note: '',
            recordedAt: now.toISOString(),
            urination: { status: 'not_urinated', observedDurationMinutes: 60 },
          },
          {
            id: 'mo-1',
            category: 'mood',
            observation: 'Bình tĩnh',
            note: '',
            recordedAt: now.toISOString(),
            mood: { emotion: 'calm', source: 'adult_observed' },
          },
          {
            id: 'mo-2',
            category: 'mood',
            observation: 'Chưa rõ',
            note: '',
            recordedAt: now.toISOString(),
            mood: { emotion: 'unknown' },
          },
        ]}
        onSave={onSave}
        onDialogChange={onDialogChange}
      />
    );

    fireEvent.click(categoryFilters.getByRole('button', { name: /Giấc ngủ/i }));
    expect(
      history.getByText(/1\/1 ngày có tổng 24 giờ trong khoảng tham khảo/i)
    ).toBeInTheDocument();
    expect(history.getByText(/Chưa ghi tổng 24 giờ/i)).toBeInTheDocument();

    fireEvent.click(categoryFilters.getByRole('button', { name: /Đi tiểu/i }));
    expect(
      history.getByText(/1 quan sát có đi tiểu · 1 khoảng theo dõi chưa đi tiểu · 0 chưa rõ/i)
    ).toBeInTheDocument();
    expect(history.getByText(/Thấy bỉm ướt/i)).toBeInTheDocument();

    fireEvent.click(categoryFilters.getByRole('button', { name: /Tâm trạng/i }));
    expect(history.getByText(/1 ghi nhận Bình tĩnh · 1 chưa rõ/i)).toBeInTheDocument();
    expect(history.getByText('Người lớn quan sát')).toBeInTheDocument();

    // When a filtered meal has only Chưa rõ records (N = 0), show text notice and unknown count
    rerender(
      <DailyCheckInCard
        entries={[mkLunch('only-unknown', 'unknown')]}
        onSave={onSave}
        onDialogChange={onDialogChange}
      />
    );
    fireEvent.click(categoryFilters.getByRole('button', { name: /Ăn uống/i }));
    fireEvent.click(history.getByRole('button', { name: /^Trưa$/i }));
    expect(history.getByText('Chưa có bữa trưa biết lượng đã ăn.')).toBeInTheDocument();
    expect(history.getByText('1 bữa trưa chưa rõ lượng ăn')).toBeInTheDocument();
  });

  it('renders 3D category icons for all 4 home tiles and shows 7-day count on Xem 7 ngày', () => {
    const onSave = vi.fn<(entry: DailyCheckIn) => Promise<boolean>>().mockResolvedValue(true);
    const now = new Date();
    const tenDaysAgo = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 10);

    const { container } = render(
      <DailyCheckInCard
        entries={[
          {
            id: 'recent-1',
            category: 'food',
            observation: 'Sáng · Khoảng ½',
            note: '',
            recordedAt: now.toISOString(),
            meal: { mealType: 'breakfast', amount: 'about_half' },
          },
          {
            id: 'old-10d',
            category: 'sleep',
            observation: 'Ngủ dễ',
            note: '',
            recordedAt: tenDaysAgo.toISOString(),
          },
        ]}
        onSave={onSave}
        onDialogChange={vi.fn()}
      />
    );

    for (const icon of ['checkin-food', 'checkin-sleep', 'checkin-urination', 'checkin-mood']) {
      expect(container.querySelector(`svg[data-zdog-icon="${icon}"]`)).not.toBeNull();
    }
    const historyBtn = screen.getByRole('button', { name: 'Xem 7 ngày' });
    expect(historyBtn).toHaveTextContent('1');
  });

  it('auto-hides the saved status banner after 3 seconds', async () => {
    vi.useFakeTimers();
    const onSave = vi.fn<(entry: DailyCheckIn) => Promise<boolean>>().mockResolvedValue(true);
    render(<DailyCheckInCard entries={[]} onSave={onSave} onDialogChange={vi.fn()} />);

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
  });

  it('keeps 7-day history compact with collapsed older days and per-day expansion', () => {
    const onSave = vi.fn<(entry: DailyCheckIn) => Promise<boolean>>().mockResolvedValue(true);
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
        onDialogChange={vi.fn()}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: 'Xem 7 ngày' }));
    const history = within(screen.getByRole('dialog', { name: 'Xem 7 ngày' }));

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

  it('locks duplicate submit and modal close while saving a meal, and restores focus on Escape', async () => {
    let resolveSave!: (value: boolean) => void;
    const onSave = vi.fn<(entry: DailyCheckIn) => Promise<boolean>>(
      () =>
        new Promise((resolve) => {
          resolveSave = resolve;
        })
    );
    render(<DailyCheckInCard entries={[]} onSave={onSave} onDialogChange={vi.fn()} />);

    const foodTile = screen.getByRole('button', { name: 'Ăn uống' });
    foodTile.focus();
    fireEvent.click(foodTile);

    expect(screen.getByRole('dialog', { name: 'Ghi nhận ăn uống' })).toBeInTheDocument();
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(foodTile).toHaveFocus();

    fireEvent.click(foodTile);
    const openDialog = within(screen.getByRole('dialog', { name: 'Ghi nhận ăn uống' }));
    fireEvent.click(openDialog.getByRole('button', { name: 'Sáng' }));
    fireEvent.click(openDialog.getByRole('button', { name: 'Khoảng ½' }));

    const saveBtn = openDialog.getByRole('button', { name: 'Lưu ghi nhận' });
    fireEvent.click(saveBtn);
    expect(openDialog.getByRole('button', { name: 'Đang lưu…' })).toBeDisabled();
    fireEvent.click(openDialog.getByRole('button', { name: 'Đang lưu…' }));
    expect(onSave).toHaveBeenCalledTimes(1);

    fireEvent.click(openDialog.getByRole('button', { name: 'Đóng' }));
    expect(screen.getByRole('dialog', { name: 'Ghi nhận ăn uống' })).toBeInTheDocument();

    await act(async () => {
      resolveSave(true);
    });
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('reveals Ý kiến khác text inputs when Khác is selected across all 4 forms and hides/strips when deselected', async () => {
    const saved: DailyCheckIn[] = [];
    const onSave = vi.fn(async (entry: DailyCheckIn) => {
      saved.push(entry);
      return true;
    });
    const { rerender } = render(
      <DailyCheckInCard
        entries={saved}
        childBirthDate="2023-06-15"
        onSave={onSave}
        onDialogChange={vi.fn()}
      />
    );

    // 1. Food: Cách trẻ ăn Khác + Địa điểm Khác (then toggled back to Ở nhà)
    fireEvent.click(screen.getByRole('button', { name: 'Ăn uống' }));
    let dialog = within(screen.getByRole('dialog', { name: 'Ghi nhận ăn uống' }));
    fireEvent.click(dialog.getByRole('button', { name: 'Trưa' }));
    fireEvent.click(dialog.getByRole('button', { name: 'Hết' }));
    fireEvent.click(dialog.getByRole('button', { name: /Thêm chi tiết/i }));

    const feedingGroup = within(dialog.getByRole('group', { name: 'Cách trẻ ăn' }));
    expect(dialog.queryByLabelText(/Ý kiến khác.*Cách trẻ ăn/i)).not.toBeInTheDocument();
    fireEvent.click(feedingGroup.getByRole('button', { name: 'Khác' }));
    fireEvent.change(dialog.getByLabelText(/Ý kiến khác.*Cách trẻ ăn/i), {
      target: { value: 'Tự bốc đồ ăn' },
    });

    const mealLocGroup = within(dialog.getByRole('group', { name: 'Địa điểm' }));
    fireEvent.click(mealLocGroup.getByRole('button', { name: 'Khác' }));
    fireEvent.change(dialog.getByLabelText(/Ý kiến khác.*Địa điểm/i), {
      target: { value: 'Nhà ngoại' },
    });
    // Switch away from Khác -> input hides and value is not saved
    fireEvent.click(mealLocGroup.getByRole('button', { name: 'Ở nhà' }));
    expect(dialog.queryByLabelText(/Ý kiến khác.*Địa điểm/i)).not.toBeInTheDocument();

    fireEvent.click(dialog.getByRole('button', { name: 'Lưu ghi nhận' }));
    await waitFor(() => expect(onSave).toHaveBeenCalledTimes(1));
    expect(saved[0]?.meal).toMatchObject({
      feedingSupport: 'other',
      feedingSupportOther: 'Tự bốc đồ ăn',
      location: 'home',
    });
    expect(saved[0]?.meal?.locationOther).toBeUndefined();

    // 2. Sleep: Cách hỗ trợ vào giấc Khác, Nơi ngủ Khác, Hôm sau Khác
    fireEvent.click(screen.getByRole('button', { name: 'Giấc ngủ' }));
    dialog = within(screen.getByRole('dialog', { name: 'Ghi nhận giấc ngủ' }));
    fireEvent.click(dialog.getByRole('button', { name: 'Giấc ngày' }));
    fireEvent.click(dialog.getByRole('button', { name: 'Ngủ dễ' }));
    fireEvent.click(dialog.getByRole('button', { name: /Thêm chi tiết/i }));

    fireEvent.click(
      within(dialog.getByRole('group', { name: 'Cách hỗ trợ vào giấc' })).getByRole('button', {
        name: 'Khác',
      })
    );
    fireEvent.change(dialog.getByLabelText(/Ý kiến khác.*Cách hỗ trợ vào giấc/i), {
      target: { value: 'Đung đưa võng' },
    });

    fireEvent.click(
      within(dialog.getByRole('group', { name: 'Nơi ngủ' })).getByRole('button', { name: 'Khác' })
    );
    fireEvent.change(dialog.getByLabelText(/Ý kiến khác.*Nơi ngủ/i), {
      target: { value: 'Trên xe' },
    });

    fireEvent.click(
      within(dialog.getByRole('group', { name: 'Hôm sau con thấy thế nào' })).getByRole('button', {
        name: 'Khác',
      })
    );
    fireEvent.change(dialog.getByLabelText(/Ý kiến khác.*Hôm sau con thấy thế nào/i), {
      target: { value: 'Quấy nhẹ buổi sáng' },
    });

    fireEvent.click(dialog.getByRole('button', { name: 'Lưu ghi nhận' }));
    await waitFor(() => expect(onSave).toHaveBeenCalledTimes(2));
    expect(saved[1]?.sleep).toMatchObject({
      sleepSupport: 'other',
      sleepSupportOther: 'Đung đưa võng',
      location: 'other',
      locationOther: 'Trên xe',
      daytimeState: 'other',
      daytimeStateOther: 'Quấy nhẹ buổi sáng',
    });

    // 3. Urination: Cách biết, Bỉm/Bô/Bồn cầu, Hỗ trợ, Địa điểm Khác
    fireEvent.click(screen.getByRole('button', { name: 'Đi tiểu' }));
    dialog = within(screen.getByRole('dialog', { name: 'Ghi nhận đi tiểu' }));
    fireEvent.click(dialog.getByRole('button', { name: 'Đã đi tiểu' }));
    fireEvent.click(dialog.getByRole('button', { name: /Thêm chi tiết/i }));

    fireEvent.click(
      within(dialog.getByRole('group', { name: 'Cách biết' })).getByRole('button', { name: 'Khác' })
    );
    fireEvent.change(dialog.getByLabelText(/Ý kiến khác.*Cách biết/i), {
      target: { value: 'Cô giáo nhắn' },
    });

    fireEvent.click(
      within(dialog.getByRole('group', { name: 'Bỉm / Bô / Bồn cầu' })).getByRole('button', {
        name: 'Khác',
      })
    );
    fireEvent.change(dialog.getByLabelText(/Ý kiến khác.*Bỉm \/ Bô \/ Bồn cầu/i), {
      target: { value: 'Bô du lịch' },
    });

    fireEvent.click(
      within(dialog.getByRole('group', { name: 'Con báo / Được nhắc / Có hỗ trợ' })).getByRole(
        'button',
        { name: 'Khác' }
      )
    );
    fireEvent.change(dialog.getByLabelText(/Ý kiến khác.*Con báo \/ Được nhắc \/ Có hỗ trợ/i), {
      target: { value: 'Nghe nhạc nhắc' },
    });

    fireEvent.click(
      within(dialog.getByRole('group', { name: 'Địa điểm' })).getByRole('button', { name: 'Khác' })
    );
    fireEvent.change(dialog.getByLabelText(/Ý kiến khác.*Địa điểm/i), {
      target: { value: 'Công viên' },
    });

    fireEvent.click(dialog.getByRole('button', { name: 'Lưu ghi nhận' }));
    await waitFor(() => expect(onSave).toHaveBeenCalledTimes(3));
    expect(saved[2]?.urination).toMatchObject({
      knowSource: 'other',
      knowSourceOther: 'Cô giáo nhắn',
      method: 'other',
      methodOther: 'Bô du lịch',
      support: 'other',
      supportOther: 'Nghe nhạc nhắc',
      location: 'other',
      locationOther: 'Công viên',
    });

    // 4. Mood: Bố mẹ biết qua Khác (main form) + Bối cảnh Khác (details)
    fireEvent.click(screen.getByRole('button', { name: 'Tâm trạng' }));
    dialog = within(screen.getByRole('dialog', { name: 'Ghi nhận tâm trạng' }));
    fireEvent.click(dialog.getByRole('button', { name: 'Bình tĩnh' }));
    fireEvent.click(
      within(dialog.getByRole('group', { name: 'Bố mẹ biết qua' })).getByRole('button', {
        name: 'Khác',
      })
    );
    fireEvent.change(dialog.getByLabelText(/Ý kiến khác.*Bố mẹ biết qua/i), {
      target: { value: 'Con vẽ tranh mặt cười' },
    });

    fireEvent.click(dialog.getByRole('button', { name: /Thêm chi tiết/i }));
    fireEvent.click(
      within(dialog.getByRole('group', { name: 'Bối cảnh' })).getByRole('button', { name: 'Khác' })
    );
    fireEvent.change(dialog.getByLabelText(/Ý kiến khác.*Bối cảnh/i), {
      target: { value: 'Siêu thị' },
    });

    fireEvent.click(dialog.getByRole('button', { name: 'Lưu ghi nhận' }));
    await waitFor(() => expect(onSave).toHaveBeenCalledTimes(4));
    expect(saved[3]?.mood).toMatchObject({
      emotion: 'calm',
      source: 'other',
      sourceOther: 'Con vẽ tranh mặt cười',
      context: 'other',
      contextOther: 'Siêu thị',
    });

    rerender(
      <DailyCheckInCard
        entries={[...saved]}
        childBirthDate="2023-06-15"
        onSave={onSave}
        onDialogChange={vi.fn()}
      />
    );
    fireEvent.click(screen.getByRole('button', { name: 'Xem 7 ngày' }));
    const history = within(screen.getByRole('dialog', { name: 'Xem 7 ngày' }));
    expect(history.getByText('Cách ăn: Khác: Tự bốc đồ ăn')).toBeInTheDocument();
    expect(history.getByText('Hỗ trợ: Khác: Đung đưa võng')).toBeInTheDocument();
    expect(history.getByText('Nơi ngủ: Khác: Trên xe')).toBeInTheDocument();
    expect(history.getByText('Hôm sau: Khác: Quấy nhẹ buổi sáng')).toBeInTheDocument();
    expect(history.getByText('Khác: Cô giáo nhắn')).toBeInTheDocument();
    expect(history.getByText('Khác: Bô du lịch')).toBeInTheDocument();
    expect(history.getByText('Khác: Nghe nhạc nhắc')).toBeInTheDocument();
    expect(history.getByText('Khác: Công viên')).toBeInTheDocument();
    expect(history.getByText('Khác: Con vẽ tranh mặt cười')).toBeInTheDocument();
    expect(history.getByText('Khác: Siêu thị')).toBeInTheDocument();
  }, 15_000);

  it('shows Chỉnh sửa and Xóa for latest check-in on Home and in Xem 7 ngày, edits in a dedicated modal preserving ID/recordedAt, and requires delete confirmation', async () => {
    const now = new Date();
    const initialEntries: DailyCheckIn[] = [
      {
        id: 'food-edit-1',
        category: 'food',
        observation: 'Trưa · Khoảng ½',
        note: 'Cơm cá',
        recordedAt: new Date(now.getTime() - 60_000).toISOString(),
        meal: {
          mealType: 'lunch',
          amount: 'about_half',
          location: 'other',
          locationOther: 'Nhà ngoại',
          ageYearsAtRecord: 3,
        },
      },
      {
        id: 'bowel-legacy-1',
        category: 'bowel',
        observation: 'Đi tiêu dễ',
        note: 'Ghi chú cũ',
        recordedAt: new Date(now.getTime() - 120_000).toISOString(),
      },
    ];

    const onSave = vi
      .fn<(entry: DailyCheckIn) => Promise<boolean>>()
      .mockResolvedValueOnce(false)
      .mockResolvedValue(true);
    const onDelete = vi
      .fn<(id: string) => Promise<boolean>>()
      .mockResolvedValueOnce(false)
      .mockResolvedValue(true);

    const { rerender } = render(
      <DailyCheckInCard
        entries={initialEntries}
        childBirthDate="2023-06-15"
        onSave={onSave}
        onDelete={onDelete}
        onDialogChange={vi.fn()}
      />
    );

    const card = within(screen.getByRole('region', { name: 'Ghi nhanh hôm nay' }));
    const editHomeBtn = card.getByRole('button', { name: /Chỉnh sửa/i });
    expect(editHomeBtn).toBeInTheDocument();
    expect(card.getByRole('button', { name: /Xóa/i })).toBeInTheDocument();

    // Open quick check-in modal -> should render matching hero header & sticky footer container
    fireEvent.click(card.getByRole('button', { name: 'Đi tiểu' }));
    const quickDialogEl = screen.getByRole('dialog', { name: 'Ghi nhận đi tiểu' });
    const quickDialog = within(quickDialogEl);
    expect(quickDialog.getByText(/Ghi nhanh hôm nay/i)).toBeInTheDocument();
    expect(quickDialog.getByTestId('checkin-form-footer')).toBeInTheDocument();
    fireEvent.click(quickDialog.getByRole('button', { name: 'Đóng' }));

    // Open dedicated edit modal from Home -> matching hero & footer container
    fireEvent.click(editHomeBtn);
    const editDialogEl = screen.getByRole('dialog', { name: 'Chỉnh sửa ăn uống' });
    let editDialog = within(editDialogEl);
    expect(editDialog.getByText(/Đang chỉnh sửa bản ghi/i)).toBeInTheDocument();
    expect(editDialog.getByTestId('checkin-form-footer')).toBeInTheDocument();
    expect(editDialog.getByRole('button', { name: 'Trưa' })).toHaveAttribute(
      'aria-pressed',
      'true'
    );
    expect(editDialog.getByRole('button', { name: 'Khoảng ½' })).toHaveAttribute(
      'aria-pressed',
      'true'
    );
    expect(editDialog.getByLabelText(/Ý kiến khác.*Địa điểm/i)).toHaveValue('Nhà ngoại');
    expect(editDialog.getByRole('textbox', { name: 'Ghi chú (tùy chọn)' })).toHaveValue('Cơm cá');

    fireEvent.click(editDialog.getByRole('button', { name: 'Hết' }));
    fireEvent.change(editDialog.getByRole('textbox', { name: 'Ghi chú (tùy chọn)' }), {
      target: { value: 'Ăn hết sạch' },
    });

    await act(async () => {
      fireEvent.click(editDialog.getByRole('button', { name: 'Lưu thay đổi' }));
    });
    expect(editDialog.getByRole('alert')).toHaveTextContent('Chưa lưu được ghi nhận');

    await act(async () => {
      fireEvent.click(editDialog.getByRole('button', { name: 'Thử lại' }));
    });
    expect(onSave).toHaveBeenCalledTimes(2);
    expect(onSave.mock.calls[1]?.[0]).toMatchObject({
      id: 'food-edit-1',
      recordedAt: initialEntries[0]?.recordedAt,
      category: 'food',
      observation: 'Trưa · Hết',
      note: 'Ăn hết sạch',
      meal: {
        mealType: 'lunch',
        amount: 'all',
        location: 'other',
        locationOther: 'Nhà ngoại',
      },
    });
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    // Re-render updated state & open Xem 7 ngày to edit legacy bowel + test delete confirm
    rerender(
      <DailyCheckInCard
        entries={[onSave.mock.calls[1]![0], initialEntries[1]!]}
        childBirthDate="2023-06-15"
        onSave={onSave}
        onDelete={onDelete}
        onDialogChange={vi.fn()}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: 'Xem 7 ngày' }));
    let history = within(screen.getByRole('dialog', { name: 'Xem 7 ngày' }));
    const bowelItem = within(history.getByRole('listitem', { name: /Đi tiêu: Đi tiêu dễ/i }));
    fireEvent.click(bowelItem.getByRole('button', { name: 'Chỉnh sửa' }));

    editDialog = within(screen.getByRole('dialog', { name: 'Chỉnh sửa đi tiêu' }));
    fireEvent.change(editDialog.getByRole('textbox', { name: /Nội dung quan sát/i }), {
      target: { value: 'Đi tiêu bình thường' },
    });
    await act(async () => {
      fireEvent.click(editDialog.getByRole('button', { name: 'Lưu thay đổi' }));
    });
    expect(onSave.mock.calls[2]?.[0]).toMatchObject({
      id: 'bowel-legacy-1',
      category: 'bowel',
      observation: 'Đi tiêu bình thường',
    });

    // Returns to Xem 7 ngày after saving edit launched from Xem 7 ngày
    history = within(screen.getByRole('dialog', { name: 'Xem 7 ngày' }));
    const foodItem = within(history.getByRole('listitem', { name: /Ăn uống: Trưa · Hết/i }));
    fireEvent.click(foodItem.getByRole('button', { name: 'Xóa' }));

    let confirmDialog = within(screen.getByRole('dialog', { name: 'Xóa ghi nhận này?' }));
    fireEvent.click(confirmDialog.getByRole('button', { name: 'Hủy' }));
    expect(onDelete).not.toHaveBeenCalled();

    history = within(screen.getByRole('dialog', { name: 'Xem 7 ngày' }));
    const foodItemRetry = within(history.getByRole('listitem', { name: /Ăn uống: Trưa · Hết/i }));
    fireEvent.click(foodItemRetry.getByRole('button', { name: 'Xóa' }));
    confirmDialog = within(screen.getByRole('dialog', { name: 'Xóa ghi nhận này?' }));

    // First delete fails -> shows retry alert; retry succeeds
    await act(async () => {
      fireEvent.click(confirmDialog.getByRole('button', { name: 'Xác nhận xóa' }));
    });
    expect(confirmDialog.getByRole('alert')).toHaveTextContent('Chưa xóa được ghi nhận');

    await act(async () => {
      fireEvent.click(confirmDialog.getByRole('button', { name: 'Thử lại' }));
    });
    expect(onDelete).toHaveBeenCalledTimes(2);
    expect(onDelete).toHaveBeenLastCalledWith('food-edit-1');
  }, 15_000);

  it('navigates 7-day history with ‹ 7 ngày trước / 7 ngày sau › and calendar Chọn ngày (Mon–Sun weeks, Sunday, cross-year, empty/future days, preserved filters)', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 11, 9, 10, 0, 0)); // Wed 09/12/2026

    const mkAt = (y: number, mZero: number, d: number, h = 12) =>
      new Date(y, mZero, d, h, 0, 0).toISOString();

    const entries: DailyCheckIn[] = [
      // Current trailing window 03/12-09/12 (only in Mon-Sun 07/12-13/12: 09/12, 08/12)
      {
        id: 'cur-lunch',
        category: 'food',
        observation: 'Trưa · Hết',
        note: '',
        recordedAt: mkAt(2026, 11, 9, 12),
        meal: { mealType: 'lunch', amount: 'all' },
      },
      // Previous Mon-Sun week 30/11-06/12 (03/12 Thu, 06/12 Sun)
      {
        id: 'w1-lunch',
        category: 'food',
        observation: 'Trưa · 0%',
        note: 'Bữa tuần trước',
        recordedAt: mkAt(2026, 11, 3, 12),
        meal: { mealType: 'lunch', amount: 'zero' },
      },
      {
        id: 'w1-sleep',
        category: 'sleep',
        observation: 'Tổng 24 giờ · 11 giờ',
        note: '',
        recordedAt: mkAt(2026, 11, 6, 20),
        sleep: { recordType: 'daily_total', durationMinutes: 660, ageYearsAtRecord: 3 },
      },
      {
        id: 'w1-urination',
        category: 'urination',
        observation: 'Đã đi tiểu',
        note: '',
        recordedAt: mkAt(2026, 11, 3, 15),
        urination: { status: 'urinated' },
      },
      {
        id: 'w1-mood',
        category: 'mood',
        observation: 'Vui vẻ',
        note: '',
        recordedAt: mkAt(2026, 11, 4, 16),
        mood: { emotion: 'happy' },
      },
      {
        id: 'w1-bowel',
        category: 'bowel',
        observation: 'Đi tiêu bình thường',
        note: 'Bản cũ tuần trước',
        recordedAt: mkAt(2026, 11, 5, 9),
      },
      // Older data across year boundary (01/01/2026 -> week 29/12/2025-04/01/2026) with an empty week in between
      {
        id: 'cross-year-food',
        category: 'food',
        observation: 'Trưa · Khoảng ½',
        note: 'Đầu năm 2026',
        recordedAt: mkAt(2026, 0, 1, 12),
        meal: { mealType: 'lunch', amount: 'about_half' },
      },
    ];

    render(
      <DailyCheckInCard
        entries={entries}
        childBirthDate="2023-06-15"
        onSave={vi.fn()}
        onDialogChange={vi.fn()}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: 'Xem 7 ngày' }));
    const history = within(screen.getByRole('dialog', { name: 'Xem 7 ngày' }));

    // 1. Default trailing window: today (09/12) + 6 prior days = 03/12–09/12/2026, Next disabled
    // Unchecked checkbox must show ALL 7 days including empty 08/12 and 07/12 (never pre-filtered)
    expect(history.getByText(/03\/12–09\/12\/2026/)).toBeInTheDocument();
    const prevBtn = history.getByRole('button', { name: /7 ngày trước/i });
    const nextBtn = history.getByRole('button', { name: /7 ngày sau/i });
    expect(prevBtn).toBeEnabled();
    expect(nextBtn).toBeDisabled();
    const defaultCheckbox = history.getByRole('checkbox', {
      name: /Chỉ hiện ngày có ghi nhanh/i,
    });
    expect(defaultCheckbox).not.toBeChecked();
    expect(history.getByTestId('history-day-2026-12-08')).toBeInTheDocument();
    expect(history.getByTestId('history-day-2026-12-07')).toBeInTheDocument();
    fireEvent.click(defaultCheckbox);
    expect(history.queryByTestId('history-day-2026-12-08')).not.toBeInTheDocument();
    expect(history.queryByTestId('history-day-2026-12-07')).not.toBeInTheDocument();
    fireEvent.click(defaultCheckbox);
    expect(history.getByTestId('history-day-2026-12-08')).toBeInTheDocument();

    // Select category filter Ăn uống + meal filter Trưa BEFORE navigating
    const categoryGroup = within(history.getByRole('group', { name: 'Lọc theo mục' }));
    fireEvent.click(categoryGroup.getByRole('button', { name: /Ăn uống/i }));
    fireEvent.click(history.getByRole('button', { name: /^Trưa$/i }));
    // In 03/12-09/12 both cur-lunch (all) and w1-lunch (zero) exist -> 2 lunches
    expect(history.getByText('1/2 bữa trưa ghi nhận ăn hết phần')).toBeInTheDocument();

    // Step trailing window back -> 26/11–02/12/2026 (empty for food/lunch, keeps filter), then forward back
    fireEvent.click(prevBtn);
    expect(history.getByText(/26\/11–02\/12\/2026/)).toBeInTheDocument();
    expect(history.getByRole('button', { name: /Ăn uống/i })).toHaveAttribute(
      'aria-pressed',
      'true'
    );
    expect(nextBtn).toBeEnabled();
    fireEvent.click(nextBtn);
    expect(history.getByText(/03\/12–09\/12\/2026/)).toBeInTheDocument();
    expect(nextBtn).toBeDisabled();

    // 2. Open calendar via "Chọn ngày", confirm future date disabled, pick Thu 03/12/2026 -> week 30/11-06/12/2026
    const calBtn = history.getByRole('button', { name: 'Chọn ngày' });
    fireEvent.click(calBtn);
    const picker = within(history.getByRole('region', { name: /Chọn ngày/i }));
    expect(picker.getByRole('button', { name: '10/12/2026' })).toBeDisabled();

    fireEvent.click(picker.getByRole('button', { name: '03/12/2026' }));
    // Picker closes automatically; range updates to 30/11–06/12/2026; filter Ăn uống + Trưa preserved!
    expect(history.queryByRole('region', { name: /Chọn ngày/i })).not.toBeInTheDocument();
    expect(history.getByText(/30\/11–06\/12\/2026/)).toBeInTheDocument();
    expect(history.getByRole('button', { name: /Ăn uống/i })).toHaveAttribute(
      'aria-pressed',
      'true'
    );
    expect(history.getByRole('button', { name: /^Trưa$/i })).toHaveAttribute(
      'aria-pressed',
      'true'
    );
    expect(history.getByText('1/1 bữa trưa ghi nhận 0%')).toBeInTheDocument();
    expect(nextBtn).toBeEnabled();

    // Verify full Monday->Sunday week (30/11..06/12), selected day highlighted, empty past days show "Chưa có ghi nhận"
    const selectedDayEl = history.getByTestId('history-day-2026-12-03');
    expect(selectedDayEl).toHaveAttribute('data-selected-date', 'true');
    expect(
      within(history.getByTestId('history-day-2026-11-30')).getByText('Chưa có ghi nhận')
    ).toBeInTheDocument();
    expect(
      within(history.getByTestId('history-day-2026-12-06')).getByText(/Chủ nhật/i)
    ).toBeInTheDocument();

    // Clear filter back to Tất cả -> legacy Đi tiêu + all 4 categories in 30/11–06/12 appear
    fireEvent.click(categoryGroup.getByRole('button', { name: /^Tất cả$/i }));
    expect(history.getByText('Bản cũ tuần trước')).toBeInTheDocument();
    fireEvent.click(categoryGroup.getByRole('button', { name: /Giấc ngủ/i }));
    expect(
      history.getByText(/1\/1 ngày có tổng 24 giờ trong khoảng tham khảo/i)
    ).toBeInTheDocument();
    fireEvent.click(categoryGroup.getByRole('button', { name: /Đi tiểu/i }));
    expect(history.getByText(/1 quan sát có đi tiểu/i)).toBeInTheDocument();
    fireEvent.click(categoryGroup.getByRole('button', { name: /Tâm trạng/i }));
    expect(history.getByText(/1 ghi nhận Vui vẻ/i)).toBeInTheDocument();
    fireEvent.click(categoryGroup.getByRole('button', { name: /^Tất cả$/i }));

    // 3. Step back to empty week 23/11–29/11/2026 -> still allows continuing back & selecting Sunday
    fireEvent.click(prevBtn);
    expect(history.getByText(/23\/11–29\/11\/2026/)).toBeInTheDocument();
    expect(prevBtn).toBeEnabled();
    expect(history.getAllByText('Chưa có ghi nhận')).toHaveLength(7);

    // 4. Step forward twice -> lands on current Mon–Sun week 07/12–13/12/2026; Next disabled, future days show "Chưa đến ngày này"
    fireEvent.click(nextBtn);
    expect(history.getByText(/30\/11–06\/12\/2026/)).toBeInTheDocument();
    fireEvent.click(nextBtn);
    expect(history.getByText(/07\/12–13\/12\/2026/)).toBeInTheDocument();
    expect(nextBtn).toBeDisabled();
    expect(
      within(history.getByTestId('history-day-2026-12-10')).getByText('Chưa đến ngày này')
    ).toBeInTheDocument();
    expect(
      within(history.getByTestId('history-day-2026-12-08')).getByText('Chưa có ghi nhận')
    ).toBeInTheDocument();

    // Checkbox "Chỉ hiện ngày có ghi nhanh" hides empty & future days and persists across week shifts
    const nonEmptyCheckbox = history.getByRole('checkbox', {
      name: /Chỉ hiện ngày có ghi nhanh/i,
    });
    expect(nonEmptyCheckbox).not.toBeChecked();
    fireEvent.click(nonEmptyCheckbox);
    expect(nonEmptyCheckbox).toBeChecked();
    expect(history.getByTestId('history-day-2026-12-09')).toBeInTheDocument();
    expect(history.queryByTestId('history-day-2026-12-08')).not.toBeInTheDocument();
    expect(history.queryByTestId('history-day-2026-12-10')).not.toBeInTheDocument();

    // Shifting while checked keeps preference; empty week shows compact message
    fireEvent.click(prevBtn);
    fireEvent.click(prevBtn);
    expect(history.getByText(/23\/11–29\/11\/2026/)).toBeInTheDocument();
    expect(nonEmptyCheckbox).toBeChecked();
    expect(history.getByText(/Không có ngày nào có ghi nhận/i)).toBeInTheDocument();
    fireEvent.click(nonEmptyCheckbox);
    expect(history.getAllByText('Chưa có ghi nhận')).toHaveLength(7);

    // 5. Pick Sunday 06/12/2026 via calendar -> still Mon 30/11–Sun 06/12 with Sunday highlighted
    fireEvent.click(calBtn);
    fireEvent.click(
      within(history.getByRole('region', { name: /Chọn ngày/i })).getByRole('button', {
        name: '06/12/2026',
      })
    );
    expect(history.getByText(/30\/11–06\/12\/2026/)).toBeInTheDocument();
    expect(history.getByTestId('history-day-2026-12-06')).toHaveAttribute(
      'data-selected-date',
      'true'
    );

    // 6. Pick cross-year week (01/01/2026) via calendar -> 29/12/2025–04/01/2026 with preserved filter update
    fireEvent.click(calBtn);
    const pickerNav = within(history.getByRole('region', { name: /Chọn ngày/i }));
    // Navigate 11 months back from Dec 2026 -> Jan 2026
    for (let i = 0; i < 11; i++) {
      fireEvent.click(pickerNav.getByRole('button', { name: 'Tháng trước' }));
    }
    fireEvent.click(pickerNav.getByRole('button', { name: '01/01/2026' }));
    expect(history.getByText(/29\/12\/2025–04\/01\/2026/)).toBeInTheDocument();
    expect(history.getByText('Đầu năm 2026')).toBeInTheDocument();
  }, 15_000);

  it('smoothly scrolls to Thêm chi tiết and Tham khảo theo tuổi only when expanded by user tap', () => {
    const scrollToSpy = vi.fn();
    const originalScrollTo = HTMLElement.prototype.scrollTo;
    const rafSpy = vi.spyOn(window, 'requestAnimationFrame').mockImplementation((cb) => {
      cb(0);
      return 1;
    });
    HTMLElement.prototype.scrollTo = scrollToSpy;

    try {
      const nowIso = new Date().toISOString();
      render(
        <DailyCheckInCard
          entries={[
            {
              id: 'sleep-scroll-1',
              category: 'sleep',
              observation: 'Giấc đêm · Ngủ dễ',
              note: '',
              recordedAt: nowIso,
              sleep: {
                recordType: 'night',
                quality: 'easy',
                sleepSupport: 'independent',
                ageYearsAtRecord: 4,
              },
            },
          ]}
          childBirthDate="2022-06-15"
          onSave={vi.fn()}
          onDialogChange={vi.fn()}
        />
      );

      // 1. Open Quick Check-In -> no scroll yet while accordions are collapsed
      fireEvent.click(screen.getByRole('button', { name: 'Giấc ngủ' }));
      const quickDialog = within(screen.getByRole('dialog', { name: 'Ghi nhận giấc ngủ' }));
      expect(scrollToSpy).not.toHaveBeenCalled();

      // Expand Thêm chi tiết -> triggers smooth scroll inside formScrollArea
      const detailsBtn = quickDialog.getByRole('button', { name: /Thêm chi tiết/i });
      fireEvent.click(detailsBtn);
      expect(detailsBtn).toHaveAttribute('aria-expanded', 'true');
      expect(scrollToSpy).toHaveBeenCalledTimes(1);
      expect(scrollToSpy).toHaveBeenLastCalledWith({ top: expect.any(Number), behavior: 'smooth' });

      // Collapse Thêm chi tiết -> does not scroll on collapse
      fireEvent.click(detailsBtn);
      expect(detailsBtn).toHaveAttribute('aria-expanded', 'false');
      expect(scrollToSpy).toHaveBeenCalledTimes(1);

      // Expand Tham khảo theo tuổi -> triggers smooth scroll
      const refBtn = quickDialog.getByRole('button', { name: /Tham khảo theo tuổi/i });
      fireEvent.click(refBtn);
      expect(refBtn).toHaveAttribute('aria-expanded', 'true');
      expect(scrollToSpy).toHaveBeenCalledTimes(2);
      expect(scrollToSpy).toHaveBeenLastCalledWith({ top: expect.any(Number), behavior: 'smooth' });

      fireEvent.click(quickDialog.getByRole('button', { name: 'Đóng' }));

      // 2. Open Edit modal where defaultDetailsOpen is true -> no unwanted initial auto-scroll
      scrollToSpy.mockClear();
      fireEvent.click(screen.getByRole('button', { name: /Chỉnh sửa/i }));
      const editDialog = within(screen.getByRole('dialog', { name: 'Chỉnh sửa giấc ngủ' }));
      expect(editDialog.getByRole('button', { name: /Thêm chi tiết/i })).toHaveAttribute(
        'aria-expanded',
        'true'
      );
      expect(scrollToSpy).not.toHaveBeenCalled();
    } finally {
      rafSpy.mockRestore();
      HTMLElement.prototype.scrollTo = originalScrollTo;
    }
  });
});
