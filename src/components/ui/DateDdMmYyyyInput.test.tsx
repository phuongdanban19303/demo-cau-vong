import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { isoToDdMmYyyy, parseDateInputToIso } from '@/utils/dateFormat';
import { DateDdMmYyyyInput } from './DateDdMmYyyyInput';

describe('DateDdMmYyyyInput', () => {
  it('displays ISO YYYY-MM-DD values as dd/MM/yyyy, supports calendar picker selection, and converts back to ISO', () => {
    expect(isoToDdMmYyyy('2023-06-15')).toBe('15/06/2023');
    expect(parseDateInputToIso('15/06/2023')).toBe('2023-06-15');
    expect(parseDateInputToIso('31/02/2023')).toBeNull();

    const handleChange = vi.fn();
    render(
      <label>
        Ngày sinh của bé
        <DateDdMmYyyyInput value="2023-06-15" onValueChange={handleChange} />
      </label>
    );

    const input = screen.getByLabelText('Ngày sinh của bé') as HTMLInputElement;
    expect(input.value).toBe('15/06/2023');
    expect(input).toHaveAttribute('placeholder', 'dd/MM/yyyy');

    fireEvent.change(input, { target: { value: '05082022' } });
    expect(input.value).toBe('05/08/2022');
    expect(handleChange).toHaveBeenLastCalledWith('2022-08-05');

    const calendarPicker = screen.getByLabelText('Chọn ngày từ lịch') as HTMLInputElement;
    expect(calendarPicker.type).toBe('date');
    fireEvent.change(calendarPicker, { target: { value: '2021-09-10' } });
    expect(input.value).toBe('10/09/2021');
    expect(handleChange).toHaveBeenLastCalledWith('2021-09-10');
  });
});
