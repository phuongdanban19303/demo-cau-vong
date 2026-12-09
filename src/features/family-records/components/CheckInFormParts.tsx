import { useEffect, useId, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertCircle,
  BookOpen,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  ExternalLink,
  HeartHandshake,
  Trash2,
} from 'lucide-react';
import { ImeInput, ZdogIcon3D, type ZdogIconName } from '@/components/ui';
import styles from '@/features/family-records/components/DailyCheckInCard.module.css';
import type { CategoryReferenceContent } from '@/features/family-records/services/checkInForms';
import { buildCalendarMonthGrid } from '@/features/family-records/services/dailyCheckIns';
import type { DailyCheckInCategory } from '@/features/family-records/types/familyRecords.types';
import { isoToDdMmYyyy } from '@/utils/dateFormat';

export function CheckInOutOfRangeView({
  icon,
  categoryLabel,
  message,
  onClose,
}: {
  icon: ZdogIconName;
  categoryLabel: string;
  message: string;
  onClose: () => void;
}) {
  return (
    <div className={styles.outOfRangeBox}>
      <div className={styles.sheetHero} data-category="food">
        <div className={styles.sheetHeroOrb}>
          <ZdogIcon3D name={icon} size={62} interactive animated label={categoryLabel} />
        </div>
        <div className={styles.sheetHeroCopy}>
          <span className={styles.sheetHeroKicker}>Phạm vi hỗ trợ</span>
          <p>{message}</p>
        </div>
      </div>
      <p className={styles.outOfRangeHint}>
        Bố mẹ vẫn có thể mở <strong>Xem 7 ngày</strong> trên Trang chủ để xem các ghi nhận đã lưu.
      </p>
      <button type="button" className={styles.submitButton} data-category="food" onClick={onClose}>
        Đóng
      </button>
    </div>
  );
}

/**
 * Manages accordion open state and smoothly scrolls `.formScrollArea` to reveal
 * expanded content on user toggle (skipping pre-expanded initial mount states).
 */
function useRevealExpandedAccordion(defaultOpen = false) {
  const [open, setOpen] = useState(defaultOpen);
  const blockRef = useRef<HTMLDivElement | null>(null);
  const shouldScrollOnExpandRef = useRef(false);

  useEffect(() => {
    if (!open || !shouldScrollOnExpandRef.current) {
      return;
    }
    shouldScrollOnExpandRef.current = false;

    const block = blockRef.current;
    if (!block) {
      return;
    }

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const behavior: ScrollBehavior = prefersReducedMotion ? 'auto' : 'smooth';

    const scrollToAccordion = () => {
      const scrollArea = block.closest<HTMLElement>(`.${styles.formScrollArea}`);
      if (scrollArea && typeof scrollArea.scrollTo === 'function') {
        const containerRect = scrollArea.getBoundingClientRect();
        const blockRect = block.getBoundingClientRect();
        const desiredTop = Math.max(
          0,
          scrollArea.scrollTop + (blockRect.top - containerRect.top) - 4
        );
        const maxScrollTop = Math.max(0, scrollArea.scrollHeight - scrollArea.clientHeight);
        const targetTop =
          containerRect.height > 0 ? Math.min(desiredTop, maxScrollTop) : desiredTop;
        scrollArea.scrollTo({ top: targetTop, behavior });
        return;
      }
      if (typeof block.scrollIntoView === 'function') {
        block.scrollIntoView({ block: 'start', behavior });
      }
    };

    if (typeof window !== 'undefined' && typeof window.requestAnimationFrame === 'function') {
      const rafId = window.requestAnimationFrame(scrollToAccordion);
      return () => window.cancelAnimationFrame(rafId);
    }

    scrollToAccordion();
    return undefined;
  }, [open]);

  const toggle = () => {
    setOpen((prev) => {
      const next = !prev;
      if (next) {
        shouldScrollOnExpandRef.current = true;
      }
      return next;
    });
  };

  return { open, blockRef, toggle };
}

export function CheckInDetailsAccordion({
  children,
  defaultOpen = false,
}: {
  children: ReactNode;
  defaultOpen?: boolean;
}) {
  const { open, blockRef, toggle } = useRevealExpandedAccordion(defaultOpen);
  const panelId = useId();
  return (
    <div ref={blockRef} className={styles.accordionBlock} data-open={open ? 'true' : undefined}>
      <button
        type="button"
        className={styles.accordionTrigger}
        aria-expanded={open}
        aria-controls={panelId}
        onClick={toggle}
      >
        <span>Thêm chi tiết</span>
        <ChevronDown
          size={16}
          className={open ? styles.dayChevronOpen : styles.dayChevron}
          aria-hidden="true"
        />
      </button>
      {open ? (
        <motion.div
          id={panelId}
          className={styles.accordionPanel}
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
        >
          {children}
        </motion.div>
      ) : null}
    </div>
  );
}

export function CheckInReferenceAccordion({ reference }: { reference: CategoryReferenceContent }) {
  const { open, blockRef, toggle } = useRevealExpandedAccordion(false);
  const panelId = useId();
  return (
    <div ref={blockRef} className={styles.accordionBlock} data-open={open ? 'true' : undefined}>
      <button
        type="button"
        className={styles.accordionTrigger}
        aria-expanded={open}
        aria-controls={panelId}
        onClick={toggle}
      >
        <span className={styles.accordionTitleWithIcon}>
          <BookOpen size={15} aria-hidden="true" />
          <span>Tham khảo theo tuổi</span>
        </span>
        <ChevronDown
          size={16}
          className={open ? styles.dayChevronOpen : styles.dayChevron}
          aria-hidden="true"
        />
      </button>
      {open ? (
        <motion.div
          id={panelId}
          className={styles.accordionPanel}
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className={styles.referenceBox}>
            <strong>{reference.heading}</strong>
            <p className={styles.referenceSourceTitle}>{reference.sourceTitle}</p>
            <p className={styles.referenceCopy}>{reference.summary}</p>
            {reference.note ? (
              <p className={styles.referencePortionNote}>{reference.note}</p>
            ) : null}
            <div className={styles.referenceLinks}>
              {reference.links.map((link) => (
                <a
                  key={link.url}
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.referenceLink}
                >
                  <span>{link.label}</span>
                  <ExternalLink size={13} aria-hidden="true" />
                </a>
              ))}
            </div>
          </div>
        </motion.div>
      ) : null}
    </div>
  );
}

export function CheckInFormFooter({
  category,
  canSubmit,
  validationHint,
  isSaving,
  saveFailed,
  submitLabel = 'Lưu ghi nhận',
  onRetry,
}: {
  category: DailyCheckInCategory;
  canSubmit: boolean;
  validationHint: string;
  isSaving: boolean;
  saveFailed: boolean;
  submitLabel?: string;
  onRetry: () => void;
}) {
  return (
    <div className={styles.formFooter} data-testid="checkin-form-footer">
      {!canSubmit ? <p className={styles.validationHint}>{validationHint}</p> : null}

      <AnimatePresence>
        {saveFailed ? (
          <motion.div
            key="save-error"
            className={styles.errorBox}
            role="alert"
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
          >
            <div className={styles.errorMessageRow}>
              <AlertCircle size={16} aria-hidden="true" />
              <span>Chưa lưu được ghi nhận. Bố mẹ thử lại nhé.</span>
            </div>
            <button
              type="button"
              className={styles.retryButton}
              disabled={isSaving || !canSubmit}
              onClick={onRetry}
            >
              Thử lại
            </button>
          </motion.div>
        ) : null}
      </AnimatePresence>

      <motion.button
        type="submit"
        className={styles.submitButton}
        data-category={category}
        disabled={!canSubmit || isSaving}
        whileTap={!canSubmit || isSaving ? undefined : { y: 2, scale: 0.985 }}
        transition={{ type: 'spring', stiffness: 450, damping: 24 }}
      >
        <HeartHandshake size={18} aria-hidden="true" />
        <span>{isSaving ? 'Đang lưu…' : submitLabel}</span>
      </motion.button>
    </div>
  );
}

/**
 * Compact edit form for legacy observation-only check-ins (e.g. legacy Đi tiêu or un-structured rows).
 */
export function CheckInLegacyEditForm({
  category,
  observation,
  note,
  maxNoteLength,
  isSaving,
  saveFailed,
  onObservationChange,
  onNoteChange,
  onSubmit,
  onRetry,
}: {
  category: DailyCheckInCategory;
  observation: string;
  note: string;
  maxNoteLength: number;
  isSaving: boolean;
  saveFailed: boolean;
  onObservationChange: (next: string) => void;
  onNoteChange: (next: string) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  onRetry: () => void;
}) {
  const obsInputId = useId();
  const noteInputId = useId();
  const canSubmit = observation.trim().length > 0;

  return (
    <form className={styles.form} onSubmit={onSubmit} aria-busy={isSaving}>
      <div className={styles.formScrollArea}>
        <div className={styles.detailField}>
          <label className={styles.detailLabel} htmlFor={obsInputId}>
            Nội dung quan sát
          </label>
          <ImeInput
            id={obsInputId}
            className={styles.noteInput}
            value={observation}
            onValueChange={onObservationChange}
            maxLength={120}
            placeholder="Nhập nội dung quan sát..."
            disabled={isSaving}
          />
        </div>

        <div className={styles.noteField}>
          <div className={styles.noteHeader}>
            <label className={styles.noteLabel} htmlFor={noteInputId}>
              Ghi chú (tùy chọn)
            </label>
            <span className={styles.noteCounter}>
              {note.length}/{maxNoteLength}
            </span>
          </div>
          <ImeInput
            id={noteInputId}
            className={styles.noteInput}
            value={note}
            onValueChange={onNoteChange}
            maxLength={maxNoteLength}
            placeholder="Nhập ghi chú..."
            disabled={isSaving}
          />
        </div>
      </div>

      <CheckInFormFooter
        category={category}
        canSubmit={canSubmit}
        validationHint="Nhập nội dung quan sát để lưu thay đổi."
        isSaving={isSaving}
        saveFailed={saveFailed}
        submitLabel="Lưu thay đổi"
        onRetry={onRetry}
      />
    </form>
  );
}

/**
 * Confirmation modal body rendered before permanently deleting a recorded check-in.
 */
export function CheckInDeleteConfirmContent({
  categoryLabel,
  categoryIcon,
  observation,
  note,
  timeLabel,
  isDeleting,
  deleteFailed,
  onCancel,
  onConfirm,
}: {
  categoryLabel: string;
  categoryIcon: ZdogIconName;
  observation: string;
  note?: string;
  timeLabel: string;
  isDeleting: boolean;
  deleteFailed: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  return (
    <div className={styles.confirmBody}>
      <div className={styles.confirmHero}>
        <span className={styles.confirmTrashOrb} aria-hidden="true">
          <Trash2 size={22} />
        </span>
        <p className={styles.confirmCopy}>
          Bản ghi sẽ được xóa khỏi lịch sử và các tổng hợp 7 ngày.
        </p>
      </div>

      <div className={styles.confirmPreview}>
        <span className={styles.recordIconOrb} aria-hidden="true">
          <ZdogIcon3D name={categoryIcon} size={26} animated={false} />
        </span>
        <div className={styles.recordBody}>
          <div className={styles.recordHeader}>
            <span className={styles.recordTitleGroup}>
              <strong>{categoryLabel}</strong>
              <span className={styles.recordObsChip}>{observation}</span>
            </span>
            <span className={styles.confirmTime}>
              <Clock size={11} aria-hidden="true" />
              {timeLabel}
            </span>
          </div>
          {note ? <p className={styles.recordNote}>{note}</p> : null}
        </div>
      </div>

      {deleteFailed ? (
        <div className={styles.errorBox} role="alert">
          <div className={styles.errorMessageRow}>
            <AlertCircle size={16} aria-hidden="true" />
            <span>Chưa xóa được ghi nhận. Bố mẹ thử lại nhé.</span>
          </div>
          <button
            type="button"
            className={styles.retryButton}
            disabled={isDeleting}
            onClick={onConfirm}
          >
            Thử lại
          </button>
        </div>
      ) : null}

      <div className={styles.confirmActions}>
        <button
          type="button"
          className={styles.confirmCancelButton}
          disabled={isDeleting}
          onClick={onCancel}
        >
          Hủy
        </button>
        <button
          type="button"
          className={styles.confirmDeleteButton}
          disabled={isDeleting}
          onClick={onConfirm}
        >
          {isDeleting ? 'Đang xóa…' : 'Xác nhận xóa'}
        </button>
      </div>
    </div>
  );
}

/**
 * Renders an inline custom-text input for `'other'` ("Khác") selections across check-in forms.
 */
export function CheckInOtherTextInput({
  visible,
  fieldLabel,
  value,
  onValueChange,
  placeholder = 'Nhập ý kiến khác...',
  disabled,
}: {
  visible: boolean;
  fieldLabel: string;
  value: string;
  onValueChange: (nextValue: string) => void;
  placeholder?: string;
  disabled: boolean;
}) {
  const inputId = useId();
  if (!visible) {
    return null;
  }
  return (
    <div className={styles.otherInputWrap}>
      <label className={styles.otherInputLabel} htmlFor={inputId}>
        Ý kiến khác
      </label>
      <ImeInput
        id={inputId}
        aria-label={`Ý kiến khác (${fieldLabel})`}
        className={styles.noteInput}
        value={value}
        onValueChange={onValueChange}
        maxLength={120}
        placeholder={placeholder}
        disabled={disabled}
      />
    </div>
  );
}

/**
 * Shared optional choice-chip detail group with built-in `"Khác"` custom text input support.
 */
export function CheckInChoiceField<T extends string>({
  label,
  testId,
  fieldKey,
  options,
  value,
  otherValue,
  otherPlaceholder,
  disabled,
  onSelect,
  onOtherChange,
}: {
  label: string;
  testId: string;
  fieldKey: string;
  options: ReadonlyArray<{ value: T; label: string }>;
  value: T | undefined;
  otherValue: string;
  otherPlaceholder?: string;
  disabled: boolean;
  onSelect: (nextValue: T | undefined) => void;
  onOtherChange: (nextOther: string) => void;
}) {
  return (
    <div className={styles.detailField} data-testid={testId} data-field={fieldKey}>
      <span className={styles.detailLabel}>{label}</span>
      <div className={styles.chipRow} role="group" aria-label={label}>
        {options.map((opt) => {
          const selected = value === opt.value;
          return (
            <button
              key={opt.value}
              type="button"
              className={styles.choiceChip}
              aria-pressed={selected}
              disabled={disabled}
              onClick={() => onSelect(selected ? undefined : opt.value)}
            >
              {opt.label}
            </button>
          );
        })}
      </div>
      <CheckInOtherTextInput
        visible={value === 'other'}
        fieldLabel={label}
        value={otherValue}
        onValueChange={onOtherChange}
        placeholder={otherPlaceholder}
        disabled={disabled}
      />
    </div>
  );
}

const WEEKDAY_SHORT_LABELS = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'] as const;

/**
 * Pastel Monday–Sunday calendar grid scoped up to `todayKey` for jumping directly to any week.
 */
export function HistoryCalendarPicker({
  selectedDateKey,
  todayKey,
  viewYear,
  viewMonth,
  onChangeMonth,
  onSelectDate,
}: {
  selectedDateKey?: string;
  todayKey: string;
  viewYear: number;
  viewMonth: number;
  onChangeMonth: (delta: -1 | 1) => void;
  onSelectDate: (dateKey: string) => void;
}) {
  const cells = buildCalendarMonthGrid(viewYear, viewMonth);
  const nextMonthDate = new Date(viewYear, viewMonth + 1, 1, 12, 0, 0, 0);
  const nextMonthFirstKey = `${nextMonthDate.getFullYear()}-${String(
    nextMonthDate.getMonth() + 1
  ).padStart(2, '0')}-01`;
  const isNextMonthFuture = nextMonthFirstKey > todayKey;

  return (
    <div className={styles.calendarPopover} role="region" aria-label="Chọn ngày trong lịch">
      <div className={styles.calendarHeader}>
        <button
          type="button"
          className={styles.calendarMonthBtn}
          aria-label="Tháng trước"
          onClick={() => onChangeMonth(-1)}
        >
          <ChevronLeft size={16} aria-hidden="true" />
        </button>
        <strong className={styles.calendarMonthLabel}>
          Tháng {viewMonth + 1}/{viewYear}
        </strong>
        <button
          type="button"
          className={styles.calendarMonthBtn}
          aria-label="Tháng sau"
          disabled={isNextMonthFuture}
          onClick={() => onChangeMonth(1)}
        >
          <ChevronRight size={16} aria-hidden="true" />
        </button>
      </div>

      <div className={styles.calendarWeekdays} aria-hidden="true">
        {WEEKDAY_SHORT_LABELS.map((wd) => (
          <span key={wd} className={styles.calendarWeekdayCell}>
            {wd}
          </span>
        ))}
      </div>

      <div className={styles.calendarGrid}>
        {cells.map((cell) => {
          const isFuture = cell.dateKey > todayKey;
          const isSelected = cell.dateKey === selectedDateKey;
          const isToday = cell.dateKey === todayKey;
          return (
            <button
              key={cell.dateKey}
              type="button"
              className={styles.calendarDayBtn}
              aria-label={isoToDdMmYyyy(cell.dateKey)}
              aria-pressed={isSelected}
              disabled={isFuture}
              data-selected={isSelected ? 'true' : undefined}
              data-today={isToday ? 'true' : undefined}
              data-outside-month={!cell.inCurrentMonth ? 'true' : undefined}
              onClick={() => onSelectDate(cell.dateKey)}
            >
              {cell.dayNumber}
            </button>
          );
        })}
      </div>
    </div>
  );
}
