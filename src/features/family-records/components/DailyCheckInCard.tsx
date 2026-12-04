import { useEffect, useId, useMemo, useRef, useState, type FormEvent } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import {
  AlertCircle,
  CalendarDays,
  Check,
  CheckCircle2,
  ChevronDown,
  Clock,
  CloudSun,
  HeartHandshake,
  Plus,
  Sparkles,
} from 'lucide-react';
import { ImeInput, Modal, ZdogIcon3D, type ZdogIconName } from '@/components/ui';
import styles from '@/features/family-records/components/DailyCheckInCard.module.css';
import { groupRecentDailyCheckIns } from '@/features/family-records/services/dailyCheckIns';
import { toLocalDateKey } from '@/features/family-records/services/recordsHelpers';
import type {
  DailyCheckIn,
  DailyCheckInCategory,
} from '@/features/family-records/types/familyRecords.types';
import { isoToDdMmYyyy } from '@/utils/dateFormat';

type ObservationTone = 'good' | 'mild' | 'care';

interface ObservationOption {
  label: string;
  tone: ObservationTone;
}

interface CategoryConfig {
  label: string;
  zdogIcon: ZdogIconName;
  prompt: string;
  notePlaceholder: string;
  observations: readonly ObservationOption[];
}

const CATEGORIES: Record<DailyCheckInCategory, CategoryConfig> = {
  food: {
    label: 'Ăn uống',
    zdogIcon: 'checkin-food',
    prompt: 'Chọn nhanh tình hình ăn uống của con',
    notePlaceholder: 'Ví dụ: Con ăn hết nửa bát cháo, thích món canh...',
    observations: [
      { label: 'Ăn như thường', tone: 'good' },
      { label: 'Ăn ít hơn', tone: 'mild' },
      { label: 'Từ chối ăn', tone: 'care' },
    ],
  },
  sleep: {
    label: 'Giấc ngủ',
    zdogIcon: 'checkin-sleep',
    prompt: 'Chọn nhanh giấc ngủ vừa qua của con',
    notePlaceholder: 'Ví dụ: Con nghe nhạc nhẹ rồi ngủ lúc 21:30...',
    observations: [
      { label: 'Ngủ dễ', tone: 'good' },
      { label: 'Khó vào giấc', tone: 'mild' },
      { label: 'Thức giấc', tone: 'care' },
    ],
  },
  bowel: {
    label: 'Đi tiêu',
    zdogIcon: 'checkin-bowel',
    prompt: 'Chọn nhanh tình trạng đi tiêu của con',
    notePlaceholder: 'Ví dụ: Đi tiêu buổi sáng, con thoải mái...',
    observations: [
      { label: 'Đi tiêu dễ', tone: 'good' },
      { label: 'Khó đi tiêu', tone: 'mild' },
      { label: 'Chưa đi tiêu', tone: 'care' },
    ],
  },
  mood: {
    label: 'Tâm trạng',
    zdogIcon: 'checkin-mood',
    prompt: 'Chọn nhanh cảm xúc hiện tại của con',
    notePlaceholder: 'Ví dụ: Con cười nhiều khi chơi xếp hình...',
    observations: [
      { label: 'Vui vẻ', tone: 'good' },
      { label: 'Bình tĩnh', tone: 'mild' },
      { label: 'Khó chịu', tone: 'care' },
    ],
  },
};

const CATEGORY_ORDER: readonly DailyCheckInCategory[] = ['food', 'sleep', 'bowel', 'mood'];
const MAX_NOTE_LENGTH = 160;
const SAVE_CONFIRM_DURATION_MS = 3000;
const MAX_VISIBLE_PER_DAY = 5;
const timeFormat = new Intl.DateTimeFormat('vi-VN', { hour: '2-digit', minute: '2-digit' });

function ToneIcon({ tone }: { tone: ObservationTone }) {
  if (tone === 'good') {
    return <CheckCircle2 size={18} aria-hidden="true" />;
  }
  if (tone === 'mild') {
    return <CloudSun size={18} aria-hidden="true" />;
  }
  return <AlertCircle size={18} aria-hidden="true" />;
}

function formatRelativeDateHeading(dateKey: string): string {
  const today = new Date();
  const todayKey = toLocalDateKey(today);
  const yesterday = new Date(today.getFullYear(), today.getMonth(), today.getDate() - 1);
  const yesterdayKey = toLocalDateKey(yesterday);
  const formatted = isoToDdMmYyyy(dateKey);

  if (dateKey === todayKey) {
    return `Hôm nay • ${formatted}`;
  }
  if (dateKey === yesterdayKey) {
    return `Hôm qua • ${formatted}`;
  }
  return formatted;
}

export interface DailyCheckInCardProps {
  entries: readonly DailyCheckIn[];
  onSave: (entry: DailyCheckIn) => Promise<boolean>;
  onDialogChange: (open: boolean) => void;
}

export function DailyCheckInCard({ entries, onSave, onDialogChange }: DailyCheckInCardProps) {
  const [dialog, setDialog] = useState<DailyCheckInCategory | 'history' | null>(null);
  const [observation, setObservation] = useState('');
  const [note, setNote] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [saveFailed, setSaveFailed] = useState(false);
  const [saveConfirmed, setSaveConfirmed] = useState(false);
  const [historyFilter, setHistoryFilter] = useState<DailyCheckInCategory | null>(null);
  const [expandedDays, setExpandedDays] = useState<Record<string, boolean>>({});
  const [expandedDayLimits, setExpandedDayLimits] = useState<Record<string, boolean>>({});
  const savingRef = useRef(false);
  const retryEntryRef = useRef<DailyCheckIn | null>(null);
  const noteInputId = useId();

  useEffect(() => {
    if (!saveConfirmed) {
      return;
    }
    const timerId = window.setTimeout(() => {
      setSaveConfirmed(false);
    }, SAVE_CONFIRM_DURATION_MS);
    return () => window.clearTimeout(timerId);
  }, [saveConfirmed]);

  const category = dialog && dialog !== 'history' ? CATEGORIES[dialog] : null;

  const recentDays = useMemo(
    () => (dialog === 'history' ? groupRecentDailyCheckIns(entries) : []),
    [dialog, entries]
  );

  const todayKey = toLocalDateKey(new Date());

  const todayCounts = useMemo(() => {
    const counts: Record<DailyCheckInCategory, number> = {
      food: 0,
      sleep: 0,
      bowel: 0,
      mood: 0,
    };
    for (const entry of entries) {
      if (toLocalDateKey(entry.recordedAt) === todayKey) {
        counts[entry.category] += 1;
      }
    }
    return counts;
  }, [entries, todayKey]);

  const todayTotal =
    todayCounts.food + todayCounts.sleep + todayCounts.bowel + todayCounts.mood;

  const recentCategoryCounts = useMemo(() => {
    const counts: Record<DailyCheckInCategory, number> = {
      food: 0,
      sleep: 0,
      bowel: 0,
      mood: 0,
    };
    for (const day of recentDays) {
      for (const entry of day.entries) {
        counts[entry.category] += 1;
      }
    }
    return counts;
  }, [recentDays]);

  const recentTotal =
    recentCategoryCounts.food +
    recentCategoryCounts.sleep +
    recentCategoryCounts.bowel +
    recentCategoryCounts.mood;

  const filteredDays = useMemo(() => {
    if (!historyFilter) {
      return recentDays;
    }
    return recentDays
      .map((day) => ({
        date: day.date,
        entries: day.entries.filter((entry) => entry.category === historyFilter),
      }))
      .filter((day) => day.entries.length > 0);
  }, [historyFilter, recentDays]);

  const isDayExpanded = (date: string, dayIndex: number) =>
    expandedDays[date] ?? (historyFilter !== null ? true : dayIndex === 0);

  const allDaysExpanded =
    filteredDays.length > 0 &&
    filteredDays.every((day, idx) => isDayExpanded(day.date, idx));

  const toggleDayExpanded = (date: string, dayIndex: number) => {
    const current = isDayExpanded(date, dayIndex);
    setExpandedDays((prev) => ({ ...prev, [date]: !current }));
  };

  const toggleAllDays = () => {
    const nextValue = !allDaysExpanded;
    const nextMap: Record<string, boolean> = {};
    for (const day of filteredDays) {
      nextMap[day.date] = nextValue;
    }
    setExpandedDays(nextMap);
  };

  const openDialog = (next: NonNullable<typeof dialog>) => {
    setObservation('');
    setNote('');
    setSaveFailed(false);
    setSaveConfirmed(false);
    setHistoryFilter(null);
    setExpandedDays({});
    setExpandedDayLimits({});
    retryEntryRef.current = null;
    setDialog(next);
    onDialogChange(true);
  };

  const closeDialog = () => {
    if (savingRef.current) return;
    setDialog(null);
    onDialogChange(false);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!dialog || dialog === 'history' || !observation || savingRef.current) return;

    const entry: DailyCheckIn = {
      id: retryEntryRef.current?.id ?? crypto.randomUUID(),
      category: dialog,
      observation,
      note: note.trim(),
      recordedAt: retryEntryRef.current?.recordedAt ?? new Date().toISOString(),
    };
    retryEntryRef.current = entry;
    savingRef.current = true;
    setIsSaving(true);
    setSaveFailed(false);

    let saved = false;
    try {
      saved = await onSave(entry);
    } catch {
      saved = false;
    } finally {
      savingRef.current = false;
      setIsSaving(false);
    }

    if (saved) {
      setSaveConfirmed(true);
      closeDialog();
    } else {
      setSaveFailed(true);
    }
  };

  return (
    <MotionConfig reducedMotion="user">
      <motion.section
        aria-label="Ghi nhanh hôm nay"
        className={styles.card}
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
      >
        <div className={styles.header}>
          <div className={styles.titleBlock}>
            <span className={styles.titleOrb} aria-hidden="true">
              <Sparkles size={17} />
            </span>
            <div className={styles.titleCopy}>
              <h2>Ghi nhanh hôm nay</h2>
              <p className={styles.subtitle}>
                {todayTotal > 0 ? `Hôm nay đã ghi ${todayTotal} lần` : 'Chạm 1 chạm để lưu nhanh'}
              </p>
            </div>
          </div>

          <motion.button
            className={styles.historyButton}
            type="button"
            aria-label="Xem 7 ngày"
            whileHover={{ y: -1 }}
            whileTap={{ y: 2, scale: 0.98 }}
            transition={{ type: 'spring', stiffness: 420, damping: 24 }}
            onClick={() => openDialog('history')}
          >
            <CalendarDays size={16} aria-hidden="true" />
            <span>Xem 7 ngày</span>
            {entries.length > 0 ? (
              <span className={styles.historyCount} aria-hidden="true">
                {entries.length}
              </span>
            ) : null}
          </motion.button>
        </div>

        <div className={styles.categoryGrid}>
          {CATEGORY_ORDER.map((id, index) => {
            const { zdogIcon, label } = CATEGORIES[id];
            const countToday = todayCounts[id];
            return (
              <motion.button
                key={id}
                type="button"
                className={styles.categoryButton}
                data-category={id}
                aria-label={label}
                initial={{ opacity: 0, y: 10, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{
                  duration: 0.26,
                  delay: index * 0.045,
                  ease: [0.22, 1, 0.36, 1],
                }}
                whileHover={{ y: -3, scale: 1.015 }}
                whileTap={{ y: 2, scale: 0.965 }}
                onClick={() => openDialog(id)}
              >
                {countToday > 0 ? (
                  <span className={styles.todayPill} aria-hidden="true">
                    <Check size={11} strokeWidth={3} />
                    {countToday}
                  </span>
                ) : (
                  <span className={styles.addCue} aria-hidden="true">
                    <Plus size={13} strokeWidth={2.6} />
                  </span>
                )}
                <span className={styles.iconPedestal} aria-hidden="true">
                  <ZdogIcon3D name={zdogIcon} size={46} animated />
                </span>
                <span className={styles.categoryLabel}>{label}</span>
              </motion.button>
            );
          })}
        </div>

        <div className={styles.statusSlot} role="status">
          {saveConfirmed ? (
            <motion.div
              key="saved-toast"
              className={styles.statusToast}
              initial={{ opacity: 0, y: -6, scale: 0.96 }}
              animate={{
                opacity: [0, 1, 1, 0],
                y: [-6, 0, 0, -4],
                scale: [0.96, 1, 1, 0.97],
              }}
              transition={{
                duration: SAVE_CONFIRM_DURATION_MS / 1000,
                times: [0, 0.08, 0.9, 1],
                ease: 'easeInOut',
              }}
            >
              <span className={styles.statusBadge} aria-hidden="true">
                <Check size={14} strokeWidth={3} />
              </span>
              <span>Đã lưu ghi nhận.</span>
            </motion.div>
          ) : null}
        </div>

        <Modal
          isOpen={dialog !== null}
          title={
            category
              ? `Ghi nhận ${category.label.toLocaleLowerCase('vi-VN')}`
              : 'Ghi nhận 7 ngày'
          }
          variant="sheet"
          className={styles.sheetModal}
          onClose={closeDialog}
        >
          {category && dialog && dialog !== 'history' ? (
            <form className={styles.form} onSubmit={handleSubmit} aria-busy={isSaving}>
              <motion.div
                className={styles.sheetHero}
                data-category={dialog}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
              >
                <div className={styles.sheetHeroOrb}>
                  <ZdogIcon3D
                    name={category.zdogIcon}
                    size={62}
                    interactive
                    animated
                    label={category.label}
                  />
                </div>
                <div className={styles.sheetHeroCopy}>
                  <span className={styles.sheetHeroKicker}>Xoay nhẹ icon 3D hoặc chạm chọn</span>
                  <p>{category.prompt}</p>
                </div>
              </motion.div>

              <fieldset className={styles.observations} disabled={isSaving}>
                <legend>Con hôm nay</legend>
                <div className={styles.options}>
                  {category.observations.map((option, idx) => {
                    const selected = observation === option.label;
                    return (
                      <motion.button
                        key={option.label}
                        className={styles.optionButton}
                        type="button"
                        aria-label={option.label}
                        aria-pressed={selected}
                        data-tone={option.tone}
                        initial={{ opacity: 0, x: -8 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{
                          duration: 0.22,
                          delay: idx * 0.04,
                          ease: [0.22, 1, 0.36, 1],
                        }}
                        whileHover={{ y: -1.5 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => setObservation(option.label)}
                      >
                        <span className={styles.optionToneBadge} data-tone={option.tone}>
                          <ToneIcon tone={option.tone} />
                        </span>
                        <span className={styles.optionText}>{option.label}</span>
                        <span className={styles.optionCheck} aria-hidden="true">
                          {selected ? (
                            <motion.span
                              className={styles.optionCheckFill}
                              initial={{ scale: 0.4, opacity: 0 }}
                              animate={{ scale: 1, opacity: 1 }}
                              transition={{ type: 'spring', stiffness: 480, damping: 22 }}
                            >
                              <Check size={14} strokeWidth={3} />
                            </motion.span>
                          ) : null}
                        </span>
                      </motion.button>
                    );
                  })}
                </div>
              </fieldset>

              <div className={styles.noteField}>
                <div className={styles.noteHeader}>
                  <label className={styles.noteLabel} htmlFor={noteInputId}>
                    Ghi chú (tùy chọn)
                  </label>
                  <span className={styles.noteCounter}>
                    {note.length}/{MAX_NOTE_LENGTH}
                  </span>
                </div>
                <ImeInput
                  id={noteInputId}
                  className={styles.noteInput}
                  value={note}
                  onValueChange={setNote}
                  maxLength={MAX_NOTE_LENGTH}
                  placeholder={category.notePlaceholder}
                  disabled={isSaving}
                />
              </div>

              <AnimatePresence>
                {saveFailed ? (
                  <motion.p
                    key="save-error"
                    className={styles.error}
                    role="alert"
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                  >
                    <AlertCircle size={16} aria-hidden="true" />
                    <span>Chưa lưu được ghi nhận. Bố mẹ thử lại nhé.</span>
                  </motion.p>
                ) : null}
              </AnimatePresence>

              <motion.button
                type="submit"
                className={styles.submitButton}
                data-category={dialog}
                disabled={!observation || isSaving}
                whileTap={!observation || isSaving ? undefined : { y: 2, scale: 0.985 }}
                transition={{ type: 'spring', stiffness: 450, damping: 24 }}
              >
                <HeartHandshake size={18} aria-hidden="true" />
                <span>{isSaving ? 'Đang lưu…' : 'Lưu ghi nhận'}</span>
              </motion.button>
            </form>
          ) : recentDays.length > 0 ? (
            <div className={styles.history}>
              <div className={styles.historyToolbar}>
                <div className={styles.historyMetaRow}>
                  <span className={styles.historySummaryPill}>
                    7 ngày qua • {recentTotal} ghi nhận
                  </span>
                  {filteredDays.length > 1 ? (
                    <button
                      type="button"
                      className={styles.expandAllButton}
                      onClick={toggleAllDays}
                    >
                      {allDaysExpanded ? 'Thu gọn ngày' : 'Mở tất cả'}
                    </button>
                  ) : null}
                </div>
                <div className={styles.filterPills}>
                  {CATEGORY_ORDER.map((id) => {
                    const count = recentCategoryCounts[id];
                    const active = historyFilter === id;
                    return (
                      <motion.button
                        key={id}
                        type="button"
                        className={styles.filterPill}
                        data-category={id}
                        aria-label={`Lọc ${CATEGORIES[id].label}: ${count} lần`}
                        aria-pressed={active}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => {
                          setHistoryFilter(active ? null : id);
                          setExpandedDays({});
                        }}
                      >
                        <ZdogIcon3D name={CATEGORIES[id].zdogIcon} size={22} animated={false} />
                        <span className={styles.filterCount}>{count}</span>
                      </motion.button>
                    );
                  })}
                </div>
              </div>

              {filteredDays.length > 0 ? (
                <div className={styles.dayList}>
                  {filteredDays.map(({ date, entries: dayEntries }, dayIndex) => {
                    const expanded = isDayExpanded(date, dayIndex);
                    const showAllForDay = Boolean(expandedDayLimits[date]);
                    const visibleEntries = showAllForDay
                      ? dayEntries
                      : dayEntries.slice(0, MAX_VISIBLE_PER_DAY);
                    const hiddenCount = dayEntries.length - visibleEntries.length;

                    return (
                      <div key={date} className={styles.dayGroup}>
                        <button
                          type="button"
                          className={styles.dayHeaderButton}
                          aria-expanded={expanded}
                          onClick={() => toggleDayExpanded(date, dayIndex)}
                        >
                          <h3 className={styles.dayTitle}>{formatRelativeDateHeading(date)}</h3>
                          <span className={styles.dayHeaderRight}>
                            <span className={styles.dayDots} aria-hidden="true">
                              {CATEGORY_ORDER.filter((cat) =>
                                dayEntries.some((entry) => entry.category === cat)
                              ).map((cat) => (
                                <span
                                  key={cat}
                                  className={styles.dayDot}
                                  data-category={cat}
                                />
                              ))}
                            </span>
                            <span className={styles.dayCount}>{dayEntries.length} ghi nhận</span>
                            <ChevronDown
                              size={16}
                              className={
                                expanded ? styles.dayChevronOpen : styles.dayChevron
                              }
                              aria-hidden="true"
                            />
                          </span>
                        </button>

                        {expanded ? (
                          <div className={styles.dayPanel}>
                            <ul className={styles.recordList}>
                              {visibleEntries.map((entry, entryIndex) => (
                                <motion.li
                                  key={entry.id}
                                  className={styles.record}
                                  data-category={entry.category}
                                  initial={{ opacity: 0, y: 4 }}
                                  animate={{ opacity: 1, y: 0 }}
                                  transition={{
                                    duration: 0.16,
                                    delay: Math.min(entryIndex * 0.025, 0.14),
                                  }}
                                >
                                  <div className={styles.recordIconOrb} aria-hidden="true">
                                    <ZdogIcon3D
                                      name={CATEGORIES[entry.category].zdogIcon}
                                      size={26}
                                      animated={false}
                                    />
                                  </div>
                                  <div className={styles.recordBody}>
                                    <div className={styles.recordHeader}>
                                      <span className={styles.recordTitleGroup}>
                                        <strong>{CATEGORIES[entry.category].label}</strong>
                                        <span className={styles.recordObsChip}>
                                          {entry.observation}
                                        </span>
                                      </span>
                                      <time dateTime={entry.recordedAt}>
                                        <Clock size={11} aria-hidden="true" />
                                        {timeFormat.format(new Date(entry.recordedAt))}
                                      </time>
                                    </div>
                                    {entry.note ? (
                                      <p className={styles.recordNote}>{entry.note}</p>
                                    ) : null}
                                  </div>
                                </motion.li>
                              ))}
                            </ul>

                            {hiddenCount > 0 ? (
                              <button
                                type="button"
                                className={styles.showMoreButton}
                                onClick={() =>
                                  setExpandedDayLimits((prev) => ({ ...prev, [date]: true }))
                                }
                              >
                                Xem thêm {hiddenCount} ghi nhận
                              </button>
                            ) : showAllForDay && dayEntries.length > MAX_VISIBLE_PER_DAY ? (
                              <button
                                type="button"
                                className={styles.showMoreButton}
                                onClick={() =>
                                  setExpandedDayLimits((prev) => ({ ...prev, [date]: false }))
                                }
                              >
                                Thu gọn bớt
                              </button>
                            ) : null}
                          </div>
                        ) : null}
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className={styles.emptyBox}>
                  <ZdogIcon3D name="checkin-history" size={56} animated />
                  <p className={styles.empty}>Không có ghi nhận nào ở mục đang lọc.</p>
                </div>
              )}
            </div>
          ) : (
            <motion.div
              className={styles.emptyBox}
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.24 }}
            >
              <ZdogIcon3D name="checkin-history" size={72} animated />
              <p className={styles.empty}>Chưa có ghi nhận trong 7 ngày qua.</p>
              <p className={styles.emptyHint}>
                Chọn một mục trên Trang chủ để lưu nhanh sinh hoạt hằng ngày của con nhé.
              </p>
            </motion.div>
          )}
        </Modal>
      </motion.section>
    </MotionConfig>
  );
}
