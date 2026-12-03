import { useEffect, useId, useRef, useState, type InputHTMLAttributes } from 'react';
import { Calendar } from 'lucide-react';
import { cn } from '@/utils/cn';
import { isoToDdMmYyyy, parseDateInputToIso } from '@/utils/dateFormat';

export interface DateDdMmYyyyInputProps extends Omit<
  InputHTMLAttributes<HTMLInputElement>,
  'type' | 'value' | 'onChange'
> {
  value?: string;
  onValueChange: (nextIsoDate: string) => void;
  maxDate?: string;
}

function formatTypingMaskDdMmYyyy(raw: string): string {
  const digits = raw.replace(/\D/g, '').slice(0, 8);
  if (digits.length <= 2) return digits;
  if (digits.length <= 4) return `${digits.slice(0, 2)}/${digits.slice(2)}`;
  return `${digits.slice(0, 2)}/${digits.slice(2, 4)}/${digits.slice(4)}`;
}

/**
 * Locale-independent Vietnamese date input that displays and accepts dd/MM/yyyy
 * while providing a clickable calendar icon backed by a native date picker.
 */
export function DateDdMmYyyyInput({
  value = '',
  onValueChange,
  maxDate,
  className,
  style,
  id,
  disabled,
  placeholder = 'dd/MM/yyyy',
  ...props
}: DateDdMmYyyyInputProps) {
  const generatedId = useId();
  const textInputId = id ?? generatedId;
  const nativePickerRef = useRef<HTMLInputElement | null>(null);
  const [draftText, setDraftText] = useState(() => isoToDdMmYyyy(value));
  const lastEmittedIsoRef = useRef(value);

  useEffect(() => {
    if (value !== lastEmittedIsoRef.current) {
      lastEmittedIsoRef.current = value;
      setDraftText(isoToDdMmYyyy(value));
    }
  }, [value]);

  const emitValidIso = (nextIso: string) => {
    lastEmittedIsoRef.current = nextIso;
    onValueChange(nextIso);
  };

  const handleTextChange = (raw: string) => {
    const trimmed = raw.trim();
    if (!trimmed) {
      setDraftText('');
      if (lastEmittedIsoRef.current !== '') {
        emitValidIso('');
      }
      return;
    }

    if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
      const parsedIso = parseDateInputToIso(trimmed);
      setDraftText(parsedIso ? isoToDdMmYyyy(parsedIso) : trimmed);
      emitValidIso(parsedIso && (!maxDate || parsedIso <= maxDate) ? parsedIso : '');
      return;
    }

    const masked = formatTypingMaskDdMmYyyy(raw);
    setDraftText(masked);

    if (masked.length === 10) {
      const parsedIso = parseDateInputToIso(masked);
      if (parsedIso && (!maxDate || parsedIso <= maxDate)) {
        emitValidIso(parsedIso);
        return;
      }
    }

    if (lastEmittedIsoRef.current !== '') {
      emitValidIso('');
    }
  };

  const handleNativePickerChange = (nextIso: string) => {
    if (!nextIso) {
      setDraftText('');
      emitValidIso('');
      return;
    }
    const parsedIso = parseDateInputToIso(nextIso);
    if (parsedIso && (!maxDate || parsedIso <= maxDate)) {
      setDraftText(isoToDdMmYyyy(parsedIso));
      emitValidIso(parsedIso);
    }
  };

  const openCalendarPicker = () => {
    const picker = nativePickerRef.current;
    if (!picker || disabled) return;
    try {
      picker.showPicker?.();
    } catch {
      picker.focus();
      picker.click();
    }
  };

  const validIsoValue = parseDateInputToIso(draftText) ?? '';

  return (
    <div className="date-ddmmyyyy-wrap" style={style}>
      <input
        {...props}
        id={textInputId}
        type="text"
        inputMode="numeric"
        maxLength={10}
        disabled={disabled}
        placeholder={placeholder}
        data-format="dd/MM/yyyy"
        className={cn('activity-note-input date-ddmmyyyy-input', className)}
        value={draftText}
        onChange={(e) => handleTextChange(e.target.value)}
      />

      <span className="date-ddmmyyyy-picker-trigger">
        <Calendar size={17} aria-hidden="true" className="date-ddmmyyyy-icon" />
        <input
          ref={nativePickerRef}
          type="date"
          aria-label="Chọn ngày từ lịch"
          tabIndex={-1}
          disabled={disabled}
          max={maxDate}
          className="date-ddmmyyyy-native-picker"
          value={validIsoValue}
          onClick={(e) => {
            try {
              e.currentTarget.showPicker?.();
            } catch {
              // Browser opens native date picker via default click when showPicker is unsupported
            }
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              openCalendarPicker();
            }
          }}
          onChange={(e) => handleNativePickerChange(e.target.value)}
        />
      </span>
    </div>
  );
}
