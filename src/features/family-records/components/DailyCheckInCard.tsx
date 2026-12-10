import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { MotionConfig, motion } from 'framer-motion';
import {
  Calendar,
  CalendarDays,
  Check,
  ChevronDown,
  ChevronsDownUp,
  ChevronsUpDown,
  Clock,
  Pencil,
  Plus,
  SlidersHorizontal,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { CHECKIN_3D_ILLUSTRATIONS } from '@/assets/illustrations';
import { Modal, ZdogIcon3D, type ZdogIconName } from '@/components/ui';
import {
  BowelCheckInForm,
  type BowelFormDraft,
} from '@/features/family-records/components/BowelCheckInForm';
import {
  CheckInDeleteConfirmContent,
  CheckInLegacyEditForm,
  HistoryCalendarPicker,
} from '@/features/family-records/components/CheckInFormParts';
import { CheckInHistoryFilterModal } from '@/features/family-records/components/CheckInHistoryFilterModal';
import { CheckInSevenDayVisual } from '@/features/family-records/components/CheckInSevenDayVisual';
import { CheckInSpecialistReportModal } from '@/features/family-records/components/CheckInSpecialistReportModal';
import {
  CommunicationCheckInForm,
  type CommunicationFormDraft,
} from '@/features/family-records/components/CommunicationCheckInForm';
import styles from '@/features/family-records/components/DailyCheckInCard.module.css';
import {
  MealCheckInForm,
  type MealFormDraft,
} from '@/features/family-records/components/MealCheckInForm';
import {
  MoodCheckInForm,
  type MoodFormDraft,
} from '@/features/family-records/components/MoodCheckInForm';
import {
  SleepCheckInForm,
  type SleepFormDraft,
} from '@/features/family-records/components/SleepCheckInForm';
import {
  UrinationCheckInForm,
  type UrinationFormDraft,
} from '@/features/family-records/components/UrinationCheckInForm';
import { resolveCheckInAgeContext } from '@/features/family-records/services/checkInAge';
import {
  formatBowelObservation,
  formatBowelRecordDetails,
  formatBowelSummaryLine,
  formatCommunicationObservation,
  formatCommunicationRecordDetails,
  formatCommunicationSummaryLines,
  formatMoodObservation,
  formatMoodRecordDetails,
  formatMoodSummaryLine,
  formatSleepObservation,
  formatSleepRecordDetails,
  formatSleepSummaryLines,
  formatUrinationObservation,
  formatUrinationRecordDetails,
  formatUrinationSummaryLine,
  parseHoursMinutesInput,
  splitMinutesToHoursMinutes,
} from '@/features/family-records/services/checkInForms';
import {
  groupRecentDailyCheckIns,
  parseLocalDateKey,
  resolveDefaultTrailingWindow,
  resolveWeekWindowForDate,
  shiftHistoryWindow,
  summarizeBowelCheckIns,
  summarizeCommunicationCheckIns,
  summarizeMealCheckIns,
  summarizeMoodCheckIns,
  summarizeSleepCheckIns,
  summarizeUrinationCheckIns,
  type ResolvedHistoryWindow,
} from '@/features/family-records/services/dailyCheckIns';
import {
  MEAL_TYPE_OPTIONS,
  formatMealObservation,
  formatMealRecordDetails,
  formatMealSummaryLines,
} from '@/features/family-records/services/mealCheckIn';
import { toLocalDateKey } from '@/features/family-records/services/recordsHelpers';
import { buildSpecialistSevenDayReportData } from '@/features/family-records/services/specialistReport';
import type {
  BowelCheckInPayload,
  CommunicationCheckInPayload,
  DailyCheckIn,
  DailyCheckInCategory,
  MealCheckInPayload,
  MealType,
  MoodCheckInPayload,
  SleepCheckInPayload,
  UrinationCheckInPayload,
} from '@/features/family-records/types/familyRecords.types';
import { isoToDdMmYyyy } from '@/utils/dateFormat';

interface CategoryConfig {
  label: string;
  zdogIcon: ZdogIconName;
  art3d: string;
}

const CATEGORIES: Record<DailyCheckInCategory, CategoryConfig> = {
  food: { label: 'Ăn uống', zdogIcon: 'checkin-food', art3d: CHECKIN_3D_ILLUSTRATIONS.food },
  sleep: { label: 'Giấc ngủ', zdogIcon: 'checkin-sleep', art3d: CHECKIN_3D_ILLUSTRATIONS.sleep },
  urination: {
    label: 'Đi tiểu',
    zdogIcon: 'checkin-urination',
    art3d: CHECKIN_3D_ILLUSTRATIONS.toileting,
  },
  bowel: {
    label: 'Đi tiêu',
    zdogIcon: 'checkin-bowel',
    art3d: CHECKIN_3D_ILLUSTRATIONS.toileting,
  },
  mood: { label: 'Tâm trạng', zdogIcon: 'checkin-mood', art3d: CHECKIN_3D_ILLUSTRATIONS.mood },
  communication: {
    label: 'Giao tiếp',
    zdogIcon: 'checkin-mood',
    art3d: CHECKIN_3D_ILLUSTRATIONS.communication,
  },
};

type HomeTileId = 'food' | 'sleep' | 'toileting' | 'mood' | 'communication';

const HOME_TILES: ReadonlyArray<{
  id: HomeTileId;
  label: string;
  emptyHint: string;
  art3d: string;
  categories: readonly DailyCheckInCategory[];
}> = [
  {
    id: 'food',
    label: 'Ăn uống',
    emptyHint: 'Chưa ghi bữa',
    art3d: CHECKIN_3D_ILLUSTRATIONS.food,
    categories: ['food'],
  },
  {
    id: 'sleep',
    label: 'Giấc ngủ',
    emptyHint: 'Chưa ghi giấc',
    art3d: CHECKIN_3D_ILLUSTRATIONS.sleep,
    categories: ['sleep'],
  },
  {
    id: 'toileting',
    label: 'Vệ sinh',
    emptyHint: 'Tiểu · Tiêu',
    art3d: CHECKIN_3D_ILLUSTRATIONS.toileting,
    categories: ['urination', 'bowel'],
  },
  {
    id: 'mood',
    label: 'Tâm trạng',
    emptyHint: '4 vùng cảm xúc',
    art3d: CHECKIN_3D_ILLUSTRATIONS.mood,
    categories: ['mood'],
  },
  {
    id: 'communication',
    label: 'Giao tiếp',
    emptyHint: 'Cử chỉ · Từ · Cụm · Câu (4 bậc)',
    art3d: CHECKIN_3D_ILLUSTRATIONS.communication,
    categories: ['communication'],
  },
];

const HISTORY_CATEGORY_ORDER: readonly DailyCheckInCategory[] = [
  'food',
  'sleep',
  'urination',
  'bowel',
  'mood',
  'communication',
];

const MAX_NOTE_LENGTH = 160;
const SAVE_CONFIRM_DURATION_MS = 3000;
const MAX_VISIBLE_PER_DAY = 5;
const timeFormat = new Intl.DateTimeFormat('vi-VN', { hour: '2-digit', minute: '2-digit' });

function resolveOptionWithOther<T extends string>(
  value: T | undefined,
  otherText: string
): { value?: T; other?: string } {
  if (!value) {
    return {};
  }
  const trimmed = otherText.trim();
  return value === 'other' && trimmed ? { value, other: trimmed.slice(0, 120) } : { value };
}

function createEmptyMealDraft(): MealFormDraft {
  return {
    mealType: null,
    amount: null,
    feedingSupport: undefined,
    feedingSupportOther: '',
    foodsEaten: '',
    foodsLeft: '',
    hadExtra: undefined,
    waterIntake: undefined,
    sensoryReaction: undefined,
    newFoodStep: undefined,
    location: undefined,
    locationOther: '',
    note: '',
  };
}

function createEmptySleepDraft(): SleepFormDraft {
  return {
    recordType: null,
    quality: null,
    sleepOnsetLatency: undefined,
    screenFreeBeforeBed: undefined,
    redFlagSigns: [],
    hoursText: '',
    minutesText: '',
    durationUnknown: false,
    sleepStartTime: '',
    wakeEndTime: '',
    sleepSupport: undefined,
    sleepSupportOther: '',
    location: undefined,
    locationOther: '',
    daytimeState: undefined,
    daytimeStateOther: '',
    note: '',
  };
}

function createEmptyUrinationDraft(): UrinationFormDraft {
  return {
    status: null,
    hoursText: '',
    minutesText: '',
    knowSource: undefined,
    knowSourceOther: '',
    observedTime: '',
    method: undefined,
    methodOther: '',
    support: undefined,
    supportOther: '',
    wetClothes: undefined,
    urineColor: undefined,
    bedwetting: undefined,
    location: undefined,
    locationOther: '',
    note: '',
  };
}

function createEmptyBowelDraft(): BowelFormDraft {
  return {
    status: null,
    bristolGroup: undefined,
    painOrStraining: undefined,
    withholding: undefined,
    soiling: undefined,
    method: undefined,
    methodOther: '',
    location: undefined,
    locationOther: '',
    note: '',
  };
}

function createEmptyMoodDraft(): MoodFormDraft {
  return {
    emotion: null,
    source: undefined,
    sourceOther: '',
    triggerTags: [],
    calmingTags: [],
    recoverySpeed: undefined,
    situation: '',
    childSignal: '',
    calmingHelp: '',
    context: undefined,
    contextOther: '',
    note: '',
  };
}

function createEmptyCommunicationDraft(): CommunicationFormDraft {
  return {
    level: null,
    initiation: null,
    utterance: '',
    activityContext: undefined,
    activityContextOther: '',
    environment: undefined,
    environmentOther: '',
    partner: undefined,
    partnerOther: '',
    note: '',
  };
}

function buildMealDraftFromEntry(entry: DailyCheckIn): MealFormDraft {
  const meal = entry.meal;
  return {
    mealType: meal?.mealType ?? null,
    amount: meal?.amount ?? null,
    feedingSupport: meal?.feedingSupport,
    feedingSupportOther: meal?.feedingSupportOther ?? '',
    foodsEaten: meal?.foodsEaten ?? '',
    foodsLeft: meal?.foodsLeft ?? '',
    hadExtra: meal?.hadExtra,
    waterIntake: meal?.waterIntake,
    sensoryReaction: meal?.sensoryReaction,
    newFoodStep: meal?.newFoodStep,
    location: meal?.location,
    locationOther: meal?.locationOther ?? '',
    note: entry.note,
  };
}

function buildSleepDraftFromEntry(entry: DailyCheckIn): SleepFormDraft {
  const sleep = entry.sleep;
  const { hoursText, minutesText } = splitMinutesToHoursMinutes(sleep?.durationMinutes);
  return {
    recordType: sleep?.recordType ?? null,
    quality: sleep?.quality ?? null,
    sleepOnsetLatency: sleep?.sleepOnsetLatency,
    screenFreeBeforeBed: sleep?.screenFreeBeforeBed,
    redFlagSigns: sleep?.redFlagSigns ? [...sleep.redFlagSigns] : [],
    hoursText,
    minutesText,
    durationUnknown: Boolean(sleep?.durationUnknown),
    sleepStartTime: sleep?.sleepStartTime ?? '',
    wakeEndTime: sleep?.wakeEndTime ?? '',
    sleepSupport: sleep?.sleepSupport,
    sleepSupportOther: sleep?.sleepSupportOther ?? '',
    location: sleep?.location,
    locationOther: sleep?.locationOther ?? '',
    daytimeState: sleep?.daytimeState,
    daytimeStateOther: sleep?.daytimeStateOther ?? '',
    note: entry.note,
  };
}

function buildUrinationDraftFromEntry(entry: DailyCheckIn): UrinationFormDraft {
  const urination = entry.urination;
  const { hoursText, minutesText } = splitMinutesToHoursMinutes(urination?.observedDurationMinutes);
  return {
    status: urination?.status ?? null,
    hoursText,
    minutesText,
    knowSource: urination?.knowSource,
    knowSourceOther: urination?.knowSourceOther ?? '',
    observedTime: urination?.observedTime ?? '',
    method: urination?.method,
    methodOther: urination?.methodOther ?? '',
    support: urination?.support,
    supportOther: urination?.supportOther ?? '',
    wetClothes: urination?.wetClothes,
    urineColor: urination?.urineColor,
    bedwetting: urination?.bedwetting,
    location: urination?.location,
    locationOther: urination?.locationOther ?? '',
    note: entry.note,
  };
}

function buildBowelDraftFromEntry(entry: DailyCheckIn): BowelFormDraft {
  const bowel = entry.bowel;
  return {
    status: bowel?.status ?? null,
    bristolGroup: bowel?.bristolGroup,
    painOrStraining: bowel?.painOrStraining,
    withholding: bowel?.withholding,
    soiling: bowel?.soiling,
    method: bowel?.method,
    methodOther: bowel?.methodOther ?? '',
    location: bowel?.location,
    locationOther: bowel?.locationOther ?? '',
    note: entry.note,
  };
}

function buildMoodDraftFromEntry(entry: DailyCheckIn): MoodFormDraft {
  const mood = entry.mood;
  return {
    emotion: mood?.emotion ?? null,
    source: mood?.source,
    sourceOther: mood?.sourceOther ?? '',
    triggerTags: mood?.triggerTags ? [...mood.triggerTags] : [],
    calmingTags: mood?.calmingTags ? [...mood.calmingTags] : [],
    recoverySpeed: mood?.recoverySpeed,
    situation: mood?.situation ?? '',
    childSignal: mood?.childSignal ?? '',
    calmingHelp: mood?.calmingHelp ?? '',
    context: mood?.context,
    contextOther: mood?.contextOther ?? '',
    note: entry.note,
  };
}

function buildCommunicationDraftFromEntry(entry: DailyCheckIn): CommunicationFormDraft {
  const comm = entry.communication;
  return {
    level: comm?.level ?? null,
    initiation: comm?.initiation ?? null,
    utterance: comm?.utterance ?? '',
    activityContext: comm?.activityContext,
    activityContextOther: comm?.activityContextOther ?? '',
    environment: comm?.environment,
    environmentOther: comm?.environmentOther ?? '',
    partner: comm?.partner,
    partnerOther: comm?.partnerOther ?? '',
    note: entry.note,
  };
}

function hasEntryDetails(entry: DailyCheckIn): boolean {
  if (entry.note.trim().length > 0) {
    return true;
  }
  if (entry.meal) {
    const m = entry.meal;
    return Boolean(
      m.feedingSupport ||
      m.foodsEaten ||
      m.foodsLeft ||
      m.hadExtra !== undefined ||
      m.waterIntake ||
      m.sensoryReaction ||
      m.newFoodStep ||
      m.location
    );
  }
  if (entry.sleep) {
    const s = entry.sleep;
    return Boolean(
      s.sleepStartTime ||
      s.wakeEndTime ||
      s.sleepSupport ||
      s.sleepOnsetLatency ||
      s.screenFreeBeforeBed !== undefined ||
      (s.redFlagSigns && s.redFlagSigns.length > 0) ||
      s.location ||
      s.daytimeState ||
      (s.recordType !== 'daily_total' && s.durationMinutes !== undefined)
    );
  }
  if (entry.urination) {
    const u = entry.urination;
    return Boolean(
      u.knowSource ||
      u.observedTime ||
      u.method ||
      u.support ||
      u.wetClothes !== undefined ||
      u.urineColor ||
      u.bedwetting !== undefined ||
      u.location
    );
  }
  if (entry.bowel) {
    const b = entry.bowel;
    return Boolean(
      b.painOrStraining !== undefined ||
      b.withholding !== undefined ||
      b.soiling !== undefined ||
      b.method ||
      b.location
    );
  }
  if (entry.mood) {
    const md = entry.mood;
    return Boolean(
      md.situation ||
      md.childSignal ||
      md.calmingHelp ||
      (md.triggerTags && md.triggerTags.length > 0) ||
      (md.calmingTags && md.calmingTags.length > 0) ||
      md.recoverySpeed ||
      md.context
    );
  }
  if (entry.communication) {
    const c = entry.communication;
    return Boolean(c.utterance || c.activityContext || c.environment || c.partner);
  }
  return false;
}

const WEEKDAY_NAMES_VI = [
  'Chủ nhật',
  'Thứ 2',
  'Thứ 3',
  'Thứ 4',
  'Thứ 5',
  'Thứ 6',
  'Thứ 7',
] as const;

function formatRelativeDateHeading(dateKey: string): string {
  const today = new Date();
  const todayKey = toLocalDateKey(today);
  const yesterday = new Date(today.getFullYear(), today.getMonth(), today.getDate() - 1);
  const yesterdayKey = toLocalDateKey(yesterday);
  const formatted = isoToDdMmYyyy(dateKey);

  if (dateKey === todayKey) {
    return `Hôm nay • ${formatted.slice(0, 5)}`;
  }
  if (dateKey === yesterdayKey) {
    return `Hôm qua • ${formatted.slice(0, 5)}`;
  }
  return formatted;
}

function formatWeekDayHeading(dateKey: string, todayKey: string): string {
  const formatted = isoToDdMmYyyy(dateKey);
  if (dateKey === todayKey) {
    return `Hôm nay • ${formatted.slice(0, 5)}`;
  }
  const parsed = parseLocalDateKey(dateKey);
  if (!parsed) {
    return formatted;
  }
  return `${WEEKDAY_NAMES_VI[parsed.getDay()]} • ${formatted.slice(0, 5)}`;
}

function getEntryDetailChips(entry: DailyCheckIn): string[] {
  if (entry.meal) {
    return formatMealRecordDetails(entry.meal);
  }
  if (entry.sleep) {
    return formatSleepRecordDetails(entry.sleep);
  }
  if (entry.urination) {
    return formatUrinationRecordDetails(entry.urination);
  }
  if (entry.bowel) {
    return formatBowelRecordDetails(entry.bowel);
  }
  if (entry.mood) {
    return formatMoodRecordDetails(entry.mood);
  }
  if (entry.communication) {
    return formatCommunicationRecordDetails(entry.communication);
  }
  return [];
}

export interface DailyCheckInCardProps {
  entries: readonly DailyCheckIn[];
  childBirthDate?: string;
  onSave: (entry: DailyCheckIn) => Promise<boolean>;
  onDelete?: (entryId: string) => Promise<boolean>;
  onDialogChange: (open: boolean) => void;
}

type CheckInDialogMode =
  | HomeTileId
  | 'history'
  | 'history-filter'
  | 'specialist-report'
  | 'edit'
  | 'confirm-delete'
  | null;
type ToiletingSubTab = 'urination' | 'bowel';

export function DailyCheckInCard({
  entries,
  childBirthDate,
  onSave,
  onDelete,
  onDialogChange,
}: DailyCheckInCardProps) {
  const [dialog, setDialog] = useState<CheckInDialogMode>(null);
  const [reportCopied, setReportCopied] = useState(false);
  const reportCopyTimerRef = useRef<number | null>(null);
  const [toiletingTab, setToiletingTab] = useState<ToiletingSubTab>('urination');
  const [editingEntry, setEditingEntry] = useState<DailyCheckIn | null>(null);
  const [editingReturnToHistory, setEditingReturnToHistory] = useState(false);
  const [legacyObservation, setLegacyObservation] = useState('');
  const [legacyNote, setLegacyNote] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<{
    entry: DailyCheckIn;
    returnToHistory: boolean;
  } | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteFailed, setDeleteFailed] = useState(false);
  const [mealDraft, setMealDraft] = useState<MealFormDraft>(() => createEmptyMealDraft());
  const [sleepDraft, setSleepDraft] = useState<SleepFormDraft>(() => createEmptySleepDraft());
  const [urinationDraft, setUrinationDraft] = useState<UrinationFormDraft>(() =>
    createEmptyUrinationDraft()
  );
  const [bowelDraft, setBowelDraft] = useState<BowelFormDraft>(() => createEmptyBowelDraft());
  const [moodDraft, setMoodDraft] = useState<MoodFormDraft>(() => createEmptyMoodDraft());
  const [commDraft, setCommDraft] = useState<CommunicationFormDraft>(() =>
    createEmptyCommunicationDraft()
  );
  const [isSaving, setIsSaving] = useState(false);
  const [saveFailed, setSaveFailed] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [historyFilter, setHistoryFilter] = useState<DailyCheckInCategory | null>(null);
  const [mealFilter, setMealFilter] = useState<MealType | null>(null);
  const [onlyDaysWithRecords, setOnlyDaysWithRecords] = useState(false);
  const [historyWindow, setHistoryWindow] = useState<ResolvedHistoryWindow>(() =>
    resolveDefaultTrailingWindow()
  );
  const [calendarOpen, setCalendarOpen] = useState(false);
  const [calendarMonth, setCalendarMonth] = useState<{ year: number; month: number }>(() => {
    const now = new Date();
    return { year: now.getFullYear(), month: now.getMonth() };
  });
  const [expandedDays, setExpandedDays] = useState<Record<string, boolean>>({});
  const [expandedDayLimits, setExpandedDayLimits] = useState<Record<string, boolean>>({});
  const savingRef = useRef(false);
  const retryMetaRef = useRef<{ id: string; recordedAt: string } | null>(null);

  useEffect(() => {
    if (!statusMessage) {
      return;
    }
    const timerId = window.setTimeout(() => {
      setStatusMessage(null);
    }, SAVE_CONFIRM_DURATION_MS);
    return () => window.clearTimeout(timerId);
  }, [statusMessage]);

  const activeCreateCategory: DailyCheckInCategory | null =
    dialog === 'toileting'
      ? toiletingTab
      : dialog === 'food' || dialog === 'sleep' || dialog === 'mood' || dialog === 'communication'
        ? dialog
        : null;

  const ageContext = useMemo(() => resolveCheckInAgeContext(childBirthDate), [childBirthDate]);
  const editAgeContext = useMemo(
    () =>
      editingEntry
        ? resolveCheckInAgeContext(childBirthDate, new Date(editingEntry.recordedAt))
        : ageContext,
    [ageContext, childBirthDate, editingEntry]
  );

  const windowEndDate = useMemo(
    () => parseLocalDateKey(historyWindow.endKey) ?? new Date(),
    [historyWindow.endKey]
  );
  const recentDays = useMemo(
    () => groupRecentDailyCheckIns(entries, windowEndDate),
    [entries, windowEndDate]
  );
  const todayKey = toLocalDateKey(new Date());

  const { latestTodayEntry, todayCounts, latestObservationByTile } = useMemo(() => {
    const counts: Record<DailyCheckInCategory, number> = {
      food: 0,
      sleep: 0,
      urination: 0,
      bowel: 0,
      mood: 0,
      communication: 0,
    };
    let newest: DailyCheckIn | null = null;
    let newestTime = -Infinity;
    const tileLatest: Partial<Record<HomeTileId, { time: number; text: string }>> = {};

    for (const entry of entries) {
      if (toLocalDateKey(entry.recordedAt) !== todayKey) {
        continue;
      }
      counts[entry.category] += 1;
      const ts = Date.parse(entry.recordedAt);
      if (!Number.isFinite(ts)) {
        continue;
      }
      if (ts >= newestTime) {
        newest = entry;
        newestTime = ts;
      }
      const tileId: HomeTileId =
        entry.category === 'urination' || entry.category === 'bowel' ? 'toileting' : entry.category;
      const prev = tileLatest[tileId];
      if (!prev || ts >= prev.time) {
        tileLatest[tileId] = { time: ts, text: entry.observation };
      }
    }

    const latestText: Partial<Record<HomeTileId, string>> = {};
    for (const tile of HOME_TILES) {
      if (tileLatest[tile.id]) {
        latestText[tile.id] = tileLatest[tile.id]!.text;
      }
    }

    return {
      latestTodayEntry: newest,
      todayCounts: counts,
      latestObservationByTile: latestText,
    };
  }, [entries, todayKey]);

  const todayTotal =
    todayCounts.food +
    todayCounts.sleep +
    todayCounts.urination +
    todayCounts.bowel +
    todayCounts.mood +
    todayCounts.communication;

  const recentCategoryCounts = useMemo(() => {
    const counts: Record<DailyCheckInCategory, number> = {
      food: 0,
      sleep: 0,
      urination: 0,
      bowel: 0,
      mood: 0,
      communication: 0,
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
    recentCategoryCounts.urination +
    recentCategoryCounts.bowel +
    recentCategoryCounts.mood +
    recentCategoryCounts.communication;

  const mealSummary = useMemo(() => {
    if (historyFilter !== 'food' || !mealFilter) {
      return null;
    }
    return summarizeMealCheckIns(entries, mealFilter, windowEndDate);
  }, [entries, historyFilter, mealFilter, windowEndDate]);

  const mealSummaryLines = useMemo(
    () => (mealSummary ? formatMealSummaryLines(mealSummary) : null),
    [mealSummary]
  );

  const sleepSummary = useMemo(
    () => (historyFilter === 'sleep' ? summarizeSleepCheckIns(entries, windowEndDate) : null),
    [entries, historyFilter, windowEndDate]
  );

  const sleepSummaryLines = useMemo(
    () => (sleepSummary ? formatSleepSummaryLines(sleepSummary) : []),
    [sleepSummary]
  );

  const sleepDaysWithoutTotal = useMemo(
    () => new Set(sleepSummary?.daysWithoutDailyTotal ?? []),
    [sleepSummary]
  );

  const urinationSummaryLine = useMemo(() => {
    if (historyFilter !== 'urination') {
      return null;
    }
    const summary = summarizeUrinationCheckIns(entries, windowEndDate);
    if (summary.urinatedCount + summary.notUrinatedCount + summary.unknownCount === 0) {
      return null;
    }
    return formatUrinationSummaryLine(summary);
  }, [entries, historyFilter, windowEndDate]);

  const bowelSummaryLine = useMemo(() => {
    if (historyFilter !== 'bowel') {
      return null;
    }
    return formatBowelSummaryLine(summarizeBowelCheckIns(entries, windowEndDate));
  }, [entries, historyFilter, windowEndDate]);

  const moodSummaryLine = useMemo(() => {
    if (historyFilter !== 'mood') {
      return null;
    }
    return formatMoodSummaryLine(summarizeMoodCheckIns(entries, windowEndDate));
  }, [entries, historyFilter, windowEndDate]);

  const communicationSummaryLines = useMemo(() => {
    if (historyFilter !== 'communication') {
      return [];
    }
    return formatCommunicationSummaryLines(summarizeCommunicationCheckIns(entries, windowEndDate));
  }, [entries, historyFilter, windowEndDate]);

  const specialistReportData = useMemo(
    () =>
      buildSpecialistSevenDayReportData({
        entries,
        historyWindow,
        windowEndDate,
        ageYears: ageContext.status === 'in-range' ? ageContext.years : undefined,
        totalCount: recentTotal,
      }),
    [ageContext, entries, historyWindow, recentTotal, windowEndDate]
  );

  useEffect(() => {
    return () => {
      if (reportCopyTimerRef.current !== null) {
        window.clearTimeout(reportCopyTimerRef.current);
      }
    };
  }, []);

  const handleCopySpecialistReport = async () => {
    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(specialistReportData.plainText);
      }
      setReportCopied(true);
      if (reportCopyTimerRef.current !== null) {
        window.clearTimeout(reportCopyTimerRef.current);
      }
      reportCopyTimerRef.current = window.setTimeout(() => {
        setReportCopied(false);
        reportCopyTimerRef.current = null;
      }, 2600);
    } catch {
      setDialog('specialist-report');
    }
  };

  const activeFilterCount =
    (historyFilter !== null ? 1 : 0) +
    (mealFilter !== null ? 1 : 0) +
    (onlyDaysWithRecords ? 1 : 0);

  const filteredDays = useMemo(() => {
    if (!historyFilter) {
      return recentDays;
    }
    return recentDays
      .map((day) => ({
        date: day.date,
        entries: day.entries.filter((entry) => {
          if (entry.category !== historyFilter) {
            return false;
          }
          if (historyFilter === 'food' && mealFilter) {
            return entry.meal?.mealType === mealFilter;
          }
          return true;
        }),
      }))
      .filter((day) => day.entries.length > 0);
  }, [historyFilter, mealFilter, recentDays]);

  const filteredEntriesByDate = useMemo(
    () => new Map(filteredDays.map((day) => [day.date, day.entries])),
    [filteredDays]
  );

  const baseDayKeys = useMemo(
    () =>
      historyWindow.mode === 'week' ? historyWindow.dayKeys : [...historyWindow.dayKeys].reverse(),
    [historyWindow.dayKeys, historyWindow.mode]
  );

  const expandableDates = useMemo(
    () => baseDayKeys.filter((date) => (filteredEntriesByDate.get(date)?.length ?? 0) > 0),
    [baseDayKeys, filteredEntriesByDate]
  );

  const visibleDayKeys = useMemo(
    () => (onlyDaysWithRecords ? expandableDates : baseDayKeys),
    [baseDayKeys, expandableDates, onlyDaysWithRecords]
  );

  const isDayExpanded = (date: string, dayIndex: number) =>
    expandedDays[date] ??
    (historyWindow.mode === 'week' ? true : historyFilter !== null ? true : dayIndex === 0);

  const allDaysExpanded =
    expandableDates.length > 0 && expandableDates.every((date, idx) => isDayExpanded(date, idx));

  const toggleDayExpanded = (date: string, dayIndex: number) => {
    const current = isDayExpanded(date, dayIndex);
    setExpandedDays((prev) => ({ ...prev, [date]: !current }));
  };

  const toggleAllDays = () => {
    const nextValue = !allDaysExpanded;
    const nextMap: Record<string, boolean> = {};
    for (const date of expandableDates) {
      nextMap[date] = nextValue;
    }
    setExpandedDays(nextMap);
  };

  const openDialog = (next: Exclude<CheckInDialogMode, null | 'edit' | 'confirm-delete'>) => {
    setMealDraft(createEmptyMealDraft());
    setSleepDraft(createEmptySleepDraft());
    setUrinationDraft(createEmptyUrinationDraft());
    setBowelDraft(createEmptyBowelDraft());
    setMoodDraft(createEmptyMoodDraft());
    setCommDraft(createEmptyCommunicationDraft());
    setToiletingTab('urination');
    setEditingEntry(null);
    setEditingReturnToHistory(false);
    setDeleteTarget(null);
    setDeleteFailed(false);
    setSaveFailed(false);
    setStatusMessage(null);
    setHistoryFilter(null);
    setMealFilter(null);
    setOnlyDaysWithRecords(false);
    const now = new Date();
    setHistoryWindow(resolveDefaultTrailingWindow(now));
    setCalendarOpen(false);
    setCalendarMonth({ year: now.getFullYear(), month: now.getMonth() });
    setExpandedDays({});
    setExpandedDayLimits({});
    retryMetaRef.current = null;
    setDialog(next);
    onDialogChange(true);
  };

  const handleToggleCalendarPicker = () => {
    setCalendarOpen((prev) => {
      const next = !prev;
      if (next) {
        const anchorKey = historyWindow.selectedDateKey ?? historyWindow.endKey;
        const anchorDate = parseLocalDateKey(anchorKey) ?? new Date();
        setCalendarMonth({ year: anchorDate.getFullYear(), month: anchorDate.getMonth() });
      }
      return next;
    });
  };

  const handleChangeCalendarMonth = (delta: -1 | 1) => {
    setCalendarMonth((prev) => {
      const shifted = new Date(prev.year, prev.month + delta, 1, 12, 0, 0, 0);
      return { year: shifted.getFullYear(), month: shifted.getMonth() };
    });
  };

  const handleSelectCalendarDate = (dateKey: string) => {
    setHistoryWindow(resolveWeekWindowForDate(dateKey));
    setCalendarOpen(false);
    setExpandedDays({});
    setExpandedDayLimits({});
  };

  const handleStepHistoryWindow = (direction: -1 | 1) => {
    setHistoryWindow((prev) => shiftHistoryWindow(prev, direction));
    setCalendarOpen(false);
    setExpandedDays({});
    setExpandedDayLimits({});
  };

  const openEditDialog = (entry: DailyCheckIn, returnToHistory: boolean) => {
    setEditingEntry(entry);
    setEditingReturnToHistory(returnToHistory);
    setDeleteTarget(null);
    setDeleteFailed(false);
    setSaveFailed(false);
    setStatusMessage(null);
    retryMetaRef.current = { id: entry.id, recordedAt: entry.recordedAt };
    if (entry.meal) {
      setMealDraft(buildMealDraftFromEntry(entry));
    } else if (entry.sleep) {
      setSleepDraft(buildSleepDraftFromEntry(entry));
    } else if (entry.urination) {
      setUrinationDraft(buildUrinationDraftFromEntry(entry));
    } else if (entry.bowel) {
      setBowelDraft(buildBowelDraftFromEntry(entry));
    } else if (entry.mood) {
      setMoodDraft(buildMoodDraftFromEntry(entry));
    } else if (entry.communication) {
      setCommDraft(buildCommunicationDraftFromEntry(entry));
    } else {
      setLegacyObservation(entry.observation);
      setLegacyNote(entry.note);
    }
    setDialog('edit');
    onDialogChange(true);
  };

  const openDeleteConfirm = (entry: DailyCheckIn, returnToHistory: boolean) => {
    setDeleteTarget({ entry, returnToHistory });
    setDeleteFailed(false);
    setStatusMessage(null);
    setDialog('confirm-delete');
    onDialogChange(true);
  };

  const closeDialog = () => {
    if (savingRef.current || isDeleting) return;
    setDialog(null);
    setEditingEntry(null);
    setEditingReturnToHistory(false);
    setDeleteTarget(null);
    setDeleteFailed(false);
    setSaveFailed(false);
    retryMetaRef.current = null;
    onDialogChange(false);
  };

  const returnToHistoryFromEdit = () => {
    if (savingRef.current) return;
    setEditingEntry(null);
    setEditingReturnToHistory(false);
    setSaveFailed(false);
    retryMetaRef.current = null;
    setDialog('history');
    onDialogChange(true);
  };

  const cancelDelete = () => {
    if (isDeleting) return;
    if (deleteTarget?.returnToHistory) {
      setDeleteTarget(null);
      setDeleteFailed(false);
      setDialog('history');
      onDialogChange(true);
      return;
    }
    closeDialog();
  };

  const confirmDeleteEntry = async () => {
    if (!deleteTarget || isDeleting) return;
    setIsDeleting(true);
    setDeleteFailed(false);
    let deleted = false;
    try {
      deleted = onDelete ? await onDelete(deleteTarget.entry.id) : false;
    } catch {
      deleted = false;
    } finally {
      setIsDeleting(false);
    }
    if (deleted) {
      setStatusMessage('Đã xóa ghi nhận.');
      if (deleteTarget.returnToHistory) {
        setDeleteTarget(null);
        setDialog('history');
        onDialogChange(true);
      } else {
        closeDialog();
      }
    } else {
      setDeleteFailed(true);
    }
  };

  const buildPendingEntry = (): DailyCheckIn | null => {
    if (!dialog || dialog === 'history' || dialog === 'confirm-delete') {
      return null;
    }
    const isEditing = dialog === 'edit' && editingEntry !== null;
    const activeCategory: DailyCheckInCategory | null = isEditing
      ? editingEntry.category
      : activeCreateCategory;
    if (!activeCategory) {
      return null;
    }
    const id = isEditing ? editingEntry.id : (retryMetaRef.current?.id ?? crypto.randomUUID());
    const recordedAt = isEditing
      ? editingEntry.recordedAt
      : (retryMetaRef.current?.recordedAt ?? new Date().toISOString());

    if (
      isEditing &&
      !editingEntry.meal &&
      !editingEntry.sleep &&
      !editingEntry.urination &&
      !editingEntry.bowel &&
      !editingEntry.mood &&
      !editingEntry.communication
    ) {
      const obsTrimmed = legacyObservation.trim();
      if (!obsTrimmed) {
        return null;
      }
      return {
        ...editingEntry,
        observation: obsTrimmed,
        note: legacyNote.trim(),
      };
    }

    const ageAtRecord = resolveCheckInAgeContext(childBirthDate, new Date(recordedAt));
    if (ageAtRecord.status === 'out-of-range' && !isEditing) {
      return null;
    }
    const ageYearsAtRecord = ageAtRecord.status === 'in-range' ? ageAtRecord.years : undefined;

    if (activeCategory === 'food') {
      if (!mealDraft.mealType || !mealDraft.amount) {
        return null;
      }
      const mealPayload: MealCheckInPayload = {
        mealType: mealDraft.mealType,
        amount: mealDraft.amount,
      };
      const feeding = resolveOptionWithOther(
        mealDraft.feedingSupport,
        mealDraft.feedingSupportOther
      );
      if (feeding.value) mealPayload.feedingSupport = feeding.value;
      if (feeding.other) mealPayload.feedingSupportOther = feeding.other;
      const eaten = mealDraft.foodsEaten.trim();
      if (eaten) mealPayload.foodsEaten = eaten;
      const left = mealDraft.foodsLeft.trim();
      if (left) mealPayload.foodsLeft = left;
      if (mealDraft.hadExtra !== undefined) mealPayload.hadExtra = mealDraft.hadExtra;
      if (mealDraft.waterIntake) mealPayload.waterIntake = mealDraft.waterIntake;
      if (mealDraft.sensoryReaction) mealPayload.sensoryReaction = mealDraft.sensoryReaction;
      if (mealDraft.newFoodStep) mealPayload.newFoodStep = mealDraft.newFoodStep;
      const mealLocation = resolveOptionWithOther(mealDraft.location, mealDraft.locationOther);
      if (mealLocation.value) mealPayload.location = mealLocation.value;
      if (mealLocation.other) mealPayload.locationOther = mealLocation.other;
      if (ageYearsAtRecord !== undefined) mealPayload.ageYearsAtRecord = ageYearsAtRecord;
      return {
        id,
        category: 'food',
        observation: formatMealObservation(mealDraft.mealType, mealDraft.amount),
        note: mealDraft.note.trim(),
        recordedAt,
        meal: mealPayload,
      };
    }

    if (activeCategory === 'sleep') {
      if (!sleepDraft.recordType) {
        return null;
      }
      const parsedDuration = parseHoursMinutesInput(sleepDraft.hoursText, sleepDraft.minutesText);
      const sleepPayload: SleepCheckInPayload = {
        recordType: sleepDraft.recordType,
      };
      if (sleepDraft.recordType === 'daily_total') {
        if (sleepDraft.durationUnknown) {
          sleepPayload.durationUnknown = true;
        } else if (parsedDuration !== null && parsedDuration > 0) {
          sleepPayload.durationMinutes = parsedDuration;
        } else {
          return null;
        }
      } else {
        if (!sleepDraft.quality || (parsedDuration !== null && parsedDuration < 0)) {
          return null;
        }
        sleepPayload.quality = sleepDraft.quality;
        if (parsedDuration !== null && parsedDuration > 0) {
          sleepPayload.durationMinutes = parsedDuration;
        }
      }
      if (sleepDraft.sleepOnsetLatency)
        sleepPayload.sleepOnsetLatency = sleepDraft.sleepOnsetLatency;
      if (sleepDraft.screenFreeBeforeBed !== undefined) {
        sleepPayload.screenFreeBeforeBed = sleepDraft.screenFreeBeforeBed;
      }
      if (sleepDraft.redFlagSigns.length > 0) {
        sleepPayload.redFlagSigns = [...sleepDraft.redFlagSigns];
      }
      if (sleepDraft.sleepStartTime) sleepPayload.sleepStartTime = sleepDraft.sleepStartTime;
      if (sleepDraft.wakeEndTime) sleepPayload.wakeEndTime = sleepDraft.wakeEndTime;
      const sleepSupport = resolveOptionWithOther(
        sleepDraft.sleepSupport,
        sleepDraft.sleepSupportOther
      );
      if (sleepSupport.value) sleepPayload.sleepSupport = sleepSupport.value;
      if (sleepSupport.other) sleepPayload.sleepSupportOther = sleepSupport.other;
      const sleepLocation = resolveOptionWithOther(sleepDraft.location, sleepDraft.locationOther);
      if (sleepLocation.value) sleepPayload.location = sleepLocation.value;
      if (sleepLocation.other) sleepPayload.locationOther = sleepLocation.other;
      const daytimeState = resolveOptionWithOther(
        sleepDraft.daytimeState,
        sleepDraft.daytimeStateOther
      );
      if (daytimeState.value) sleepPayload.daytimeState = daytimeState.value;
      if (daytimeState.other) sleepPayload.daytimeStateOther = daytimeState.other;
      if (ageYearsAtRecord !== undefined) sleepPayload.ageYearsAtRecord = ageYearsAtRecord;

      return {
        id,
        category: 'sleep',
        observation: formatSleepObservation(sleepPayload),
        note: sleepDraft.note.trim(),
        recordedAt,
        sleep: sleepPayload,
      };
    }

    if (activeCategory === 'urination') {
      if (!urinationDraft.status) {
        return null;
      }
      const parsedDuration = parseHoursMinutesInput(
        urinationDraft.hoursText,
        urinationDraft.minutesText
      );
      if (
        urinationDraft.status === 'not_urinated' &&
        (parsedDuration === null || parsedDuration <= 0)
      ) {
        return null;
      }
      const urinationPayload: UrinationCheckInPayload = {
        status: urinationDraft.status,
      };
      if (urinationDraft.status === 'not_urinated' && parsedDuration !== null) {
        urinationPayload.observedDurationMinutes = parsedDuration;
      }
      const knowSource = resolveOptionWithOther(
        urinationDraft.knowSource,
        urinationDraft.knowSourceOther
      );
      if (knowSource.value) urinationPayload.knowSource = knowSource.value;
      if (knowSource.other) urinationPayload.knowSourceOther = knowSource.other;
      if (urinationDraft.observedTime) urinationPayload.observedTime = urinationDraft.observedTime;
      const method = resolveOptionWithOther(urinationDraft.method, urinationDraft.methodOther);
      if (method.value) urinationPayload.method = method.value;
      if (method.other) urinationPayload.methodOther = method.other;
      const urinationSupport = resolveOptionWithOther(
        urinationDraft.support,
        urinationDraft.supportOther
      );
      if (urinationSupport.value) urinationPayload.support = urinationSupport.value;
      if (urinationSupport.other) urinationPayload.supportOther = urinationSupport.other;
      if (urinationDraft.wetClothes !== undefined) {
        urinationPayload.wetClothes = urinationDraft.wetClothes;
      }
      if (urinationDraft.urineColor) urinationPayload.urineColor = urinationDraft.urineColor;
      if (urinationDraft.bedwetting !== undefined) {
        urinationPayload.bedwetting = urinationDraft.bedwetting;
      }
      const urinationLocation = resolveOptionWithOther(
        urinationDraft.location,
        urinationDraft.locationOther
      );
      if (urinationLocation.value) urinationPayload.location = urinationLocation.value;
      if (urinationLocation.other) urinationPayload.locationOther = urinationLocation.other;
      if (ageYearsAtRecord !== undefined) urinationPayload.ageYearsAtRecord = ageYearsAtRecord;

      return {
        id,
        category: 'urination',
        observation: formatUrinationObservation(urinationPayload),
        note: urinationDraft.note.trim(),
        recordedAt,
        urination: urinationPayload,
      };
    }

    if (activeCategory === 'bowel') {
      if (!bowelDraft.status) {
        return null;
      }
      const bowelPayload: BowelCheckInPayload = {
        status: bowelDraft.status,
      };
      if (bowelDraft.status === 'passed' && bowelDraft.bristolGroup) {
        bowelPayload.bristolGroup = bowelDraft.bristolGroup;
      }
      if (bowelDraft.painOrStraining !== undefined) {
        bowelPayload.painOrStraining = bowelDraft.painOrStraining;
      }
      if (bowelDraft.withholding !== undefined) {
        bowelPayload.withholding = bowelDraft.withholding;
      }
      if (bowelDraft.soiling !== undefined) {
        bowelPayload.soiling = bowelDraft.soiling;
      }
      const method = resolveOptionWithOther(bowelDraft.method, bowelDraft.methodOther);
      if (method.value) bowelPayload.method = method.value;
      if (method.other) bowelPayload.methodOther = method.other;
      const loc = resolveOptionWithOther(bowelDraft.location, bowelDraft.locationOther);
      if (loc.value) bowelPayload.location = loc.value;
      if (loc.other) bowelPayload.locationOther = loc.other;
      if (ageYearsAtRecord !== undefined) bowelPayload.ageYearsAtRecord = ageYearsAtRecord;

      return {
        id,
        category: 'bowel',
        observation: formatBowelObservation(bowelPayload),
        note: bowelDraft.note.trim(),
        recordedAt,
        bowel: bowelPayload,
      };
    }

    if (activeCategory === 'mood') {
      if (!moodDraft.emotion) {
        return null;
      }
      const moodPayload: MoodCheckInPayload = {
        emotion: moodDraft.emotion,
      };
      const moodSource = resolveOptionWithOther(moodDraft.source, moodDraft.sourceOther);
      if (moodSource.value) moodPayload.source = moodSource.value;
      if (moodSource.other) moodPayload.sourceOther = moodSource.other;
      if (moodDraft.triggerTags.length > 0) moodPayload.triggerTags = [...moodDraft.triggerTags];
      if (moodDraft.calmingTags.length > 0) moodPayload.calmingTags = [...moodDraft.calmingTags];
      if (moodDraft.recoverySpeed) moodPayload.recoverySpeed = moodDraft.recoverySpeed;
      const situation = moodDraft.situation.trim();
      if (situation) moodPayload.situation = situation;
      const childSignal = moodDraft.childSignal.trim();
      if (childSignal) moodPayload.childSignal = childSignal;
      const calmingHelp = moodDraft.calmingHelp.trim();
      if (calmingHelp) moodPayload.calmingHelp = calmingHelp;
      const moodContext = resolveOptionWithOther(moodDraft.context, moodDraft.contextOther);
      if (moodContext.value) moodPayload.context = moodContext.value;
      if (moodContext.other) moodPayload.contextOther = moodContext.other;
      if (ageYearsAtRecord !== undefined) moodPayload.ageYearsAtRecord = ageYearsAtRecord;

      return {
        id,
        category: 'mood',
        observation: formatMoodObservation(moodPayload),
        note: moodDraft.note.trim(),
        recordedAt,
        mood: moodPayload,
      };
    }

    if (activeCategory === 'communication') {
      if (!commDraft.level) {
        return null;
      }
      const initiation = commDraft.level === 'no_attempt' ? 'unknown' : commDraft.initiation;
      if (!initiation) {
        return null;
      }
      const commPayload: CommunicationCheckInPayload = {
        level: commDraft.level,
        initiation,
      };
      const utterance = commDraft.utterance.trim();
      if (utterance) commPayload.utterance = utterance;
      const activity = resolveOptionWithOther(
        commDraft.activityContext,
        commDraft.activityContextOther
      );
      if (activity.value) commPayload.activityContext = activity.value;
      if (activity.other) commPayload.activityContextOther = activity.other;
      const env = resolveOptionWithOther(commDraft.environment, commDraft.environmentOther);
      if (env.value) commPayload.environment = env.value;
      if (env.other) commPayload.environmentOther = env.other;
      const partner = resolveOptionWithOther(commDraft.partner, commDraft.partnerOther);
      if (partner.value) commPayload.partner = partner.value;
      if (partner.other) commPayload.partnerOther = partner.other;
      if (ageYearsAtRecord !== undefined) commPayload.ageYearsAtRecord = ageYearsAtRecord;

      return {
        id,
        category: 'communication',
        observation: formatCommunicationObservation(commPayload),
        note: commDraft.note.trim(),
        recordedAt,
        communication: commPayload,
      };
    }

    return null;
  };

  const submitCurrentEntry = async () => {
    if (savingRef.current) {
      return;
    }
    const entry = buildPendingEntry();
    if (!entry) {
      return;
    }
    retryMetaRef.current = { id: entry.id, recordedAt: entry.recordedAt };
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

    const wasEditing = dialog === 'edit' && editingEntry !== null;
    const returnToHistory = wasEditing && editingReturnToHistory;
    if (saved) {
      setStatusMessage(
        wasEditing ? 'Đã lưu thay đổi.' : 'Đã lưu ghi nhận. Mỗi bước nhỏ đều giúp hiểu con rõ hơn.'
      );
      if (returnToHistory) {
        returnToHistoryFromEdit();
      } else {
        closeDialog();
      }
    } else {
      setSaveFailed(true);
    }
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void submitCurrentEntry();
  };

  const renderStructuredForm = (
    formCategory: DailyCheckInCategory,
    opts: {
      formKey?: string;
      formAgeContext: ReturnType<typeof resolveCheckInAgeContext>;
      defaultDetailsOpen?: boolean;
      submitLabel?: string;
      onCloseForm: () => void;
    }
  ) => {
    if (formCategory === 'food') {
      return (
        <MealCheckInForm
          key={opts.formKey}
          draft={mealDraft}
          ageContext={opts.formAgeContext}
          isSaving={isSaving}
          saveFailed={saveFailed}
          maxNoteLength={MAX_NOTE_LENGTH}
          defaultDetailsOpen={opts.defaultDetailsOpen}
          submitLabel={opts.submitLabel}
          onChange={setMealDraft}
          onSubmit={handleSubmit}
          onRetry={() => void submitCurrentEntry()}
          onClose={opts.onCloseForm}
        />
      );
    }
    if (formCategory === 'sleep') {
      return (
        <SleepCheckInForm
          key={opts.formKey}
          draft={sleepDraft}
          ageContext={opts.formAgeContext}
          isSaving={isSaving}
          saveFailed={saveFailed}
          maxNoteLength={MAX_NOTE_LENGTH}
          defaultDetailsOpen={opts.defaultDetailsOpen}
          submitLabel={opts.submitLabel}
          onChange={setSleepDraft}
          onSubmit={handleSubmit}
          onRetry={() => void submitCurrentEntry()}
          onClose={opts.onCloseForm}
        />
      );
    }
    if (formCategory === 'urination') {
      return (
        <UrinationCheckInForm
          key={opts.formKey}
          draft={urinationDraft}
          ageContext={opts.formAgeContext}
          isSaving={isSaving}
          saveFailed={saveFailed}
          maxNoteLength={MAX_NOTE_LENGTH}
          defaultDetailsOpen={opts.defaultDetailsOpen}
          submitLabel={opts.submitLabel}
          onChange={setUrinationDraft}
          onSubmit={handleSubmit}
          onRetry={() => void submitCurrentEntry()}
          onClose={opts.onCloseForm}
        />
      );
    }
    if (formCategory === 'bowel') {
      return (
        <BowelCheckInForm
          key={opts.formKey}
          draft={bowelDraft}
          ageContext={opts.formAgeContext}
          isSaving={isSaving}
          saveFailed={saveFailed}
          maxNoteLength={MAX_NOTE_LENGTH}
          defaultDetailsOpen={opts.defaultDetailsOpen}
          submitLabel={opts.submitLabel}
          onChange={setBowelDraft}
          onSubmit={handleSubmit}
          onRetry={() => void submitCurrentEntry()}
          onClose={opts.onCloseForm}
        />
      );
    }
    if (formCategory === 'mood') {
      return (
        <MoodCheckInForm
          key={opts.formKey}
          draft={moodDraft}
          ageContext={opts.formAgeContext}
          isSaving={isSaving}
          saveFailed={saveFailed}
          maxNoteLength={MAX_NOTE_LENGTH}
          defaultDetailsOpen={opts.defaultDetailsOpen}
          submitLabel={opts.submitLabel}
          onChange={setMoodDraft}
          onSubmit={handleSubmit}
          onRetry={() => void submitCurrentEntry()}
          onClose={opts.onCloseForm}
        />
      );
    }
    if (formCategory === 'communication') {
      return (
        <CommunicationCheckInForm
          key={opts.formKey}
          draft={commDraft}
          ageContext={opts.formAgeContext}
          isSaving={isSaving}
          saveFailed={saveFailed}
          maxNoteLength={MAX_NOTE_LENGTH}
          defaultDetailsOpen={opts.defaultDetailsOpen}
          submitLabel={opts.submitLabel}
          onChange={setCommDraft}
          onSubmit={handleSubmit}
          onRetry={() => void submitCurrentEntry()}
          onClose={opts.onCloseForm}
        />
      );
    }
    return null;
  };

  const renderEntryActions = (entry: DailyCheckIn, fromHistory: boolean) => (
    <div className={styles.recordActions}>
      <button
        type="button"
        className={styles.actionEditBtn}
        onClick={() => openEditDialog(entry, fromHistory)}
      >
        <Pencil size={13} aria-hidden="true" />
        <span>Chỉnh sửa</span>
      </button>
      <button
        type="button"
        className={styles.actionDeleteBtn}
        onClick={() => openDeleteConfirm(entry, fromHistory)}
      >
        <Trash2 size={13} aria-hidden="true" />
        <span>Xóa</span>
      </button>
    </div>
  );

  const renderHistoryDayCard = (
    date: string,
    dayEntries: readonly DailyCheckIn[],
    dayIndex: number
  ) => {
    const isWeekMode = historyWindow.mode === 'week';
    const isSelected = isWeekMode && date === historyWindow.selectedDateKey;
    const isFuture = isWeekMode && date > todayKey;
    const headingText = isWeekMode
      ? formatWeekDayHeading(date, todayKey)
      : formatRelativeDateHeading(date);

    if (dayEntries.length === 0) {
      return (
        <div
          key={date}
          className={styles.dayGroup}
          data-testid={`history-day-${date}`}
          data-selected-date={isSelected ? 'true' : undefined}
        >
          <div className={styles.emptyWeekDayRow}>
            <div className={styles.weekDayTitleGroup}>
              <h3 className={styles.dayTitle}>{headingText}</h3>
              {isSelected ? <span className={styles.selectedDayBadge}>Ngày đã chọn</span> : null}
            </div>
            <span className={isFuture ? styles.futureDayStatus : styles.emptyDayStatus}>
              {isFuture ? 'Chưa đến ngày này' : 'Chưa có ghi nhận'}
            </span>
          </div>
        </div>
      );
    }

    const expanded = isDayExpanded(date, dayIndex);
    const showAllForDay = Boolean(expandedDayLimits[date]);
    const visibleEntries = showAllForDay ? dayEntries : dayEntries.slice(0, MAX_VISIBLE_PER_DAY);
    const hiddenCount = dayEntries.length - visibleEntries.length;
    const missingDailyTotal = historyFilter === 'sleep' && sleepDaysWithoutTotal.has(date);

    return (
      <div
        key={date}
        className={styles.dayGroup}
        data-testid={`history-day-${date}`}
        data-selected-date={isSelected ? 'true' : undefined}
      >
        <button
          type="button"
          className={styles.dayHeaderButton}
          aria-expanded={expanded}
          onClick={() => toggleDayExpanded(date, dayIndex)}
        >
          <span className={styles.weekDayTitleGroup}>
            <h3 className={styles.dayTitle}>{headingText}</h3>
            {isSelected ? <span className={styles.selectedDayBadge}>Ngày đã chọn</span> : null}
          </span>
          <span className={styles.dayHeaderRight}>
            <span className={styles.dayDots} aria-hidden="true">
              {HISTORY_CATEGORY_ORDER.filter((cat) =>
                dayEntries.some((entry) => entry.category === cat)
              ).map((cat) => (
                <span key={cat} className={styles.dayDot} data-category={cat} />
              ))}
            </span>
            <span className={styles.dayCount}>{dayEntries.length} ghi nhận</span>
            <ChevronDown
              size={16}
              className={expanded ? styles.dayChevronOpen : styles.dayChevron}
              aria-hidden="true"
            />
          </span>
        </button>

        {expanded ? (
          <motion.div
            className={styles.dayPanel}
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
          >
            {missingDailyTotal ? (
              <p className={styles.missingTotalHint}>Chưa ghi tổng 24 giờ</p>
            ) : null}
            <ul className={styles.recordList}>
              {visibleEntries.map((entry, entryIndex) => {
                const detailChips = getEntryDetailChips(entry);
                return (
                  <motion.li
                    key={entry.id}
                    className={styles.record}
                    data-category={entry.category}
                    aria-label={`${CATEGORIES[entry.category].label}: ${entry.observation}`}
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: 0.16,
                      delay: Math.min(entryIndex * 0.025, 0.14),
                    }}
                  >
                    <div
                      className={styles.recordIconOrb}
                      data-category={entry.category}
                      aria-hidden="true"
                    >
                      <img
                        src={CATEGORIES[entry.category].art3d}
                        alt=""
                        className={styles.recordArtThumb}
                        loading="lazy"
                      />
                    </div>
                    <div className={styles.recordBody}>
                      <div className={styles.recordHeader}>
                        <span className={styles.recordTitleGroup}>
                          <strong>{CATEGORIES[entry.category].label}</strong>
                          <span className={styles.recordObsChip}>{entry.observation}</span>
                        </span>
                        <time dateTime={entry.recordedAt}>
                          <Clock size={11} aria-hidden="true" />
                          {timeFormat.format(new Date(entry.recordedAt))}
                        </time>
                      </div>
                      {detailChips.length > 0 ? (
                        <div className={styles.recordDetailChips}>
                          {detailChips.map((detail) => (
                            <span key={detail} className={styles.recordDetailChip}>
                              {detail}
                            </span>
                          ))}
                        </div>
                      ) : null}
                      {entry.note ? <p className={styles.recordNote}>{entry.note}</p> : null}
                      {renderEntryActions(entry, true)}
                    </div>
                  </motion.li>
                );
              })}
            </ul>

            {hiddenCount > 0 ? (
              <button
                type="button"
                className={styles.showMoreButton}
                onClick={() => setExpandedDayLimits((prev) => ({ ...prev, [date]: true }))}
              >
                Xem thêm {hiddenCount} ghi nhận
              </button>
            ) : showAllForDay && dayEntries.length > MAX_VISIBLE_PER_DAY ? (
              <button
                type="button"
                className={styles.showMoreButton}
                onClick={() => setExpandedDayLimits((prev) => ({ ...prev, [date]: false }))}
              >
                Thu gọn bớt
              </button>
            ) : null}
          </motion.div>
        ) : null}
      </div>
    );
  };

  const activeDialogTitle =
    dialog === 'history'
      ? 'Xem 7 ngày'
      : dialog === 'toileting'
        ? 'Ghi nhận vệ sinh'
        : activeCreateCategory
          ? `Ghi nhận ${CATEGORIES[activeCreateCategory].label.toLocaleLowerCase('vi-VN')}`
          : 'Xem 7 ngày';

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
              <div className={styles.rhythmRow}>
                <p className={styles.subtitle}>
                  {todayTotal > 0
                    ? `Hôm nay đã ghi ${todayTotal} lần`
                    : 'Chạm chọn 1 mục để lưu nhanh'}
                </p>
                <span className={styles.rhythmDots} aria-hidden="true">
                  {HOME_TILES.map((tile) => {
                    const done = tile.categories.some((cat) => todayCounts[cat] > 0);
                    return (
                      <span
                        key={tile.id}
                        className={styles.rhythmDot}
                        data-tile={tile.id}
                        data-done={done ? 'true' : undefined}
                      />
                    );
                  })}
                </span>
              </div>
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
            {recentTotal > 0 ? (
              <span className={styles.historyCount} aria-hidden="true">
                {recentTotal}
              </span>
            ) : null}
          </motion.button>
        </div>

        <div className={styles.categoryGrid}>
          {HOME_TILES.map((tile, index) => {
            const countToday = tile.categories.reduce((acc, cat) => acc + todayCounts[cat], 0);
            const microSummary = latestObservationByTile[tile.id] ?? tile.emptyHint;
            const hasLoggedToday = countToday > 0;
            return (
              <motion.button
                key={tile.id}
                type="button"
                className={styles.categoryButton}
                data-tile={tile.id}
                data-category={tile.id === 'toileting' ? 'urination' : tile.id}
                aria-label={tile.label}
                initial={{ opacity: 0, y: 10, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{
                  duration: 0.26,
                  delay: index * 0.04,
                  ease: [0.22, 1, 0.36, 1],
                }}
                whileHover={{ y: -3, scale: 1.015 }}
                whileTap={{ y: 2, scale: 0.97 }}
                onClick={() => openDialog(tile.id)}
              >
                {hasLoggedToday ? (
                  <span className={styles.todayPill} aria-hidden="true">
                    <Check size={11} strokeWidth={3} />
                    {countToday}
                  </span>
                ) : (
                  <span className={styles.addCue} aria-hidden="true">
                    <Plus size={13} strokeWidth={2.6} />
                  </span>
                )}
                <span className={styles.artFrame3d} aria-hidden="true">
                  <img
                    src={tile.art3d}
                    alt=""
                    className={styles.artImg3d}
                    width={512}
                    height={512}
                    loading="lazy"
                  />
                </span>
                <span className={styles.tileTextGroup}>
                  <span className={styles.categoryLabel}>{tile.label}</span>
                  <span
                    className={styles.categoryMicroSummary}
                    data-filled={hasLoggedToday ? 'true' : undefined}
                  >
                    {microSummary}
                  </span>
                </span>
              </motion.button>
            );
          })}
        </div>

        {latestTodayEntry ? (
          <div className={styles.latestEntryCard} data-category={latestTodayEntry.category}>
            <div className={styles.latestEntryTop}>
              <span className={styles.latestEntryKicker}>Vừa ghi hôm nay</span>
              <time className={styles.latestEntryTime} dateTime={latestTodayEntry.recordedAt}>
                <Clock size={11} aria-hidden="true" />
                {timeFormat.format(new Date(latestTodayEntry.recordedAt))}
              </time>
            </div>
            <div className={styles.latestEntryRow}>
              <span className={styles.recordIconOrb} aria-hidden="true">
                <img
                  src={CATEGORIES[latestTodayEntry.category].art3d}
                  alt=""
                  className={styles.recordArtThumb}
                  loading="lazy"
                />
              </span>
              <div className={styles.latestEntryInfo}>
                <div className={styles.recordTitleGroup}>
                  <strong>{CATEGORIES[latestTodayEntry.category].label}</strong>
                  <span className={styles.recordObsChip}>{latestTodayEntry.observation}</span>
                </div>
                {latestTodayEntry.note ? (
                  <p className={styles.latestEntryNote}>{latestTodayEntry.note}</p>
                ) : null}
              </div>
            </div>
            {renderEntryActions(latestTodayEntry, false)}
          </div>
        ) : null}

        <div className={styles.statusSlot} role="status">
          {statusMessage ? (
            <motion.div
              key={statusMessage}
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
              <span>{statusMessage}</span>
            </motion.div>
          ) : null}
        </div>

        <Modal
          isOpen={
            dialog !== null &&
            dialog !== 'edit' &&
            dialog !== 'confirm-delete' &&
            dialog !== 'history-filter' &&
            dialog !== 'specialist-report'
          }
          title={activeDialogTitle}
          variant="sheet"
          className={
            dialog === 'history'
              ? `${styles.sheetModal} ${styles.historySheetModal}`
              : styles.sheetModal
          }
          onClose={closeDialog}
        >
          {activeCreateCategory ? (
            <div className={styles.formShell}>
              {ageContext.status !== 'out-of-range' ? (
                <div className={styles.sheetHero} data-category={activeCreateCategory}>
                  <div className={styles.sheetHeroArtWrap} aria-hidden="true">
                    <img
                      src={CATEGORIES[activeCreateCategory].art3d}
                      alt=""
                      className={styles.sheetHeroArtImg}
                    />
                  </div>
                  <div className={styles.sheetHeroCopy}>
                    <span className={styles.sheetHeroKicker}>
                      Ghi nhanh hôm nay
                      {ageContext.status === 'in-range'
                        ? ` • ${ageContext.uiAgeGroup.replace('_', '–')} tuổi`
                        : ''}
                    </span>
                    <p>Chạm chọn bên dưới để lưu nhanh.</p>
                  </div>
                </div>
              ) : null}

              {dialog === 'toileting' ? (
                <div
                  className={styles.toiletingSubTabs}
                  role="tablist"
                  aria-label="Chọn mục vệ sinh"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={toiletingTab === 'urination'}
                    className={styles.toiletingTabBtn}
                    data-active={toiletingTab === 'urination' ? 'true' : undefined}
                    onClick={() => {
                      setToiletingTab('urination');
                      setSaveFailed(false);
                    }}
                  >
                    Đi tiểu
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={toiletingTab === 'bowel'}
                    className={styles.toiletingTabBtn}
                    data-active={toiletingTab === 'bowel' ? 'true' : undefined}
                    onClick={() => {
                      setToiletingTab('bowel');
                      setSaveFailed(false);
                    }}
                  >
                    Đi tiêu (Bristol)
                  </button>
                </div>
              ) : null}

              {renderStructuredForm(activeCreateCategory, {
                formAgeContext: ageContext,
                onCloseForm: closeDialog,
              })}
            </div>
          ) : (
            <div className={styles.history}>
              <div className={styles.historyToolbar}>
                <div className={styles.historyMetaRow}>
                  <span className={styles.historySummaryPill}>
                    <span>{historyWindow.rangeLabel}</span>
                    <span className={styles.historyCountDot} aria-hidden="true">
                      •
                    </span>
                    <span className={styles.historyCountText}>{recentTotal} ghi nhận</span>
                  </span>
                  <div className={styles.historyHeaderActions}>
                    <button
                      type="button"
                      className={styles.filterTriggerButton}
                      data-active={activeFilterCount > 0 ? 'true' : undefined}
                      aria-label="Lọc ghi nhận"
                      onClick={() => {
                        setCalendarOpen(false);
                        setDialog('history-filter');
                      }}
                    >
                      <SlidersHorizontal size={14} aria-hidden="true" />
                      <span>Lọc</span>
                      {activeFilterCount > 0 ? (
                        <span className={styles.filterTriggerBadge} aria-hidden="true">
                          {activeFilterCount}
                        </span>
                      ) : null}
                    </button>
                    <button
                      type="button"
                      className={styles.calendarTriggerButton}
                      aria-label="Chọn ngày"
                      aria-expanded={calendarOpen}
                      onClick={handleToggleCalendarPicker}
                    >
                      <Calendar size={15} aria-hidden="true" />
                    </button>
                  </div>
                </div>

                <div className={styles.historyStepRow}>
                  <button
                    type="button"
                    className={styles.navStepButton}
                    onClick={() => handleStepHistoryWindow(-1)}
                  >
                    ‹ 7 ngày trước
                  </button>
                  <button
                    type="button"
                    className={styles.navStepButton}
                    disabled={historyWindow.isLatest}
                    onClick={() => handleStepHistoryWindow(1)}
                  >
                    7 ngày sau ›
                  </button>
                </div>

                {activeFilterCount > 0 ? (
                  <div className={styles.activeFilterStrip} aria-label="Bộ lọc đang bật">
                    {historyFilter ? (
                      <button
                        type="button"
                        className={styles.activeFilterChip}
                        data-category={historyFilter}
                        onClick={() => {
                          setHistoryFilter(null);
                          setMealFilter(null);
                          setExpandedDays({});
                        }}
                      >
                        <span
                          className={styles.dayDot}
                          data-category={historyFilter}
                          aria-hidden="true"
                        />
                        <span>
                          {CATEGORIES[historyFilter].label}
                          {mealFilter
                            ? ` · ${MEAL_TYPE_OPTIONS.find((m) => m.value === mealFilter)?.label ?? mealFilter}`
                            : ''}
                        </span>
                        <X size={12} strokeWidth={2.6} aria-hidden="true" />
                      </button>
                    ) : null}
                    {onlyDaysWithRecords ? (
                      <button
                        type="button"
                        className={styles.activeFilterChip}
                        onClick={() => {
                          setOnlyDaysWithRecords(false);
                          setExpandedDays({});
                        }}
                      >
                        <span>Chỉ ngày có ghi</span>
                        <X size={12} strokeWidth={2.6} aria-hidden="true" />
                      </button>
                    ) : null}
                  </div>
                ) : null}

                {calendarOpen ? (
                  <motion.div
                    key="history-calendar-layer"
                    className={styles.historyCalendarLayer}
                    initial={{ opacity: 0, y: -6, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
                  >
                    <HistoryCalendarPicker
                      selectedDateKey={historyWindow.selectedDateKey}
                      todayKey={todayKey}
                      viewYear={calendarMonth.year}
                      viewMonth={calendarMonth.month}
                      onChangeMonth={handleChangeCalendarMonth}
                      onSelectDate={handleSelectCalendarDate}
                    />
                  </motion.div>
                ) : null}
              </div>

              {entries.length > 0 ? (
                <CheckInSevenDayVisual
                  entries={entries}
                  historyWindow={historyWindow}
                  windowEndDate={windowEndDate}
                  activeFilter={historyFilter}
                  ageContext={ageContext}
                  copied={reportCopied}
                  onOpenSpecialistReport={() => setDialog('specialist-report')}
                  onCopySpecialistReport={() => void handleCopySpecialistReport()}
                />
              ) : null}

              {mealSummaryLines &&
              (mealSummaryLines.knownLines.length > 0 ||
                mealSummaryLines.emptyKnownLine ||
                mealSummaryLines.unknownLine) ? (
                <div
                  className={styles.mealSummaryCard}
                  role="region"
                  aria-label="Tổng hợp bữa ăn 7 ngày"
                >
                  {mealSummaryLines.knownLines.map((line) => (
                    <p key={line} className={styles.mealSummaryLine}>
                      {line}
                    </p>
                  ))}
                  {mealSummaryLines.emptyKnownLine ? (
                    <p className={styles.mealSummaryEmptyKnown}>
                      {mealSummaryLines.emptyKnownLine}
                    </p>
                  ) : null}
                  {mealSummaryLines.unknownLine ? (
                    <p className={styles.mealSummaryUnknown}>{mealSummaryLines.unknownLine}</p>
                  ) : null}
                </div>
              ) : null}

              {historyFilter === 'sleep' && sleepSummaryLines.length > 0 ? (
                <div
                  className={styles.categorySummaryCard}
                  data-category="sleep"
                  role="region"
                  aria-label="Tổng hợp giấc ngủ 7 ngày"
                >
                  {sleepSummaryLines.map((line) => (
                    <p key={line} className={styles.mealSummaryLine}>
                      {line}
                    </p>
                  ))}
                </div>
              ) : null}

              {historyFilter === 'urination' && urinationSummaryLine ? (
                <div
                  className={styles.categorySummaryCard}
                  data-category="urination"
                  role="region"
                  aria-label="Tổng hợp đi tiểu 7 ngày"
                >
                  <p className={styles.mealSummaryLine}>{urinationSummaryLine}</p>
                </div>
              ) : null}

              {historyFilter === 'bowel' && bowelSummaryLine ? (
                <div
                  className={styles.categorySummaryCard}
                  data-category="bowel"
                  role="region"
                  aria-label="Tổng hợp đi tiêu 7 ngày"
                >
                  <p className={styles.mealSummaryLine}>{bowelSummaryLine}</p>
                </div>
              ) : null}

              {historyFilter === 'mood' && moodSummaryLine ? (
                <div
                  className={styles.categorySummaryCard}
                  data-category="mood"
                  role="region"
                  aria-label="Tổng hợp tâm trạng 7 ngày"
                >
                  <p className={styles.mealSummaryLine}>{moodSummaryLine}</p>
                </div>
              ) : null}

              {historyFilter === 'communication' && communicationSummaryLines.length > 0 ? (
                <div
                  className={styles.categorySummaryCard}
                  data-category="communication"
                  role="region"
                  aria-label="Tổng hợp giao tiếp 7 ngày"
                >
                  {communicationSummaryLines.map((line) => (
                    <p key={line} className={styles.mealSummaryLine}>
                      {line}
                    </p>
                  ))}
                </div>
              ) : null}

              {entries.length === 0 &&
              historyWindow.mode === 'trailing' &&
              historyWindow.isLatest &&
              !onlyDaysWithRecords ? (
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
              ) : visibleDayKeys.length > 0 ? (
                <motion.div
                  key={`${historyWindow.mode}-${historyWindow.startKey}-${onlyDaysWithRecords}`}
                  className={styles.dayList}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                >
                  {expandableDates.length > 1 ? (
                    <div className={styles.dayListHeaderRow}>
                      <span className={styles.dayListHeaderLabel}>Nhật ký theo ngày</span>
                      <button
                        type="button"
                        className={styles.expandAllButton}
                        data-expanded={allDaysExpanded ? 'true' : undefined}
                        aria-pressed={allDaysExpanded}
                        onClick={toggleAllDays}
                      >
                        {allDaysExpanded ? (
                          <ChevronsDownUp size={14} aria-hidden="true" />
                        ) : (
                          <ChevronsUpDown size={14} aria-hidden="true" />
                        )}
                        <span>{allDaysExpanded ? 'Thu gọn ngày' : 'Mở tất cả'}</span>
                      </button>
                    </div>
                  ) : null}
                  {visibleDayKeys.map((date, dayIndex) =>
                    renderHistoryDayCard(date, filteredEntriesByDate.get(date) ?? [], dayIndex)
                  )}
                </motion.div>
              ) : (
                <motion.div
                  key="empty-filtered-window"
                  className={styles.emptyBox}
                  initial={{ opacity: 0, scale: 0.97 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.18 }}
                >
                  <ZdogIcon3D name="checkin-history" size={56} animated />
                  <p className={styles.empty}>Không có ngày nào có ghi nhận trong khoảng này.</p>
                  <p className={styles.emptyHint}>
                    Bỏ chọn “Chỉ hiện ngày có ghi nhanh” hoặc chuyển sang khoảng ngày khác nhé.
                  </p>
                </motion.div>
              )}
            </div>
          )}
        </Modal>

        <Modal
          isOpen={dialog === 'edit' && editingEntry !== null}
          title={
            editingEntry
              ? `Chỉnh sửa ${CATEGORIES[editingEntry.category].label.toLocaleLowerCase('vi-VN')}`
              : 'Chỉnh sửa ghi nhận'
          }
          variant="sheet"
          className={styles.sheetModal}
          onBack={editingReturnToHistory ? returnToHistoryFromEdit : undefined}
          onClose={closeDialog}
        >
          {editingEntry ? (
            <div className={styles.editModalContent}>
              <div className={styles.sheetHero} data-category={editingEntry.category}>
                <div className={styles.sheetHeroArtWrap} aria-hidden="true">
                  <img
                    src={CATEGORIES[editingEntry.category].art3d}
                    alt=""
                    className={styles.sheetHeroArtImg}
                  />
                </div>
                <div className={styles.sheetHeroCopy}>
                  <span className={styles.sheetHeroKicker}>Đang chỉnh sửa bản ghi</span>
                  <p>
                    Ghi lúc {timeFormat.format(new Date(editingEntry.recordedAt))} •{' '}
                    {formatRelativeDateHeading(toLocalDateKey(editingEntry.recordedAt))}
                  </p>
                </div>
              </div>

              {editingEntry.meal ||
              editingEntry.sleep ||
              editingEntry.urination ||
              editingEntry.bowel ||
              editingEntry.mood ||
              editingEntry.communication ? (
                renderStructuredForm(editingEntry.category, {
                  formKey: editingEntry.id,
                  formAgeContext: editAgeContext,
                  defaultDetailsOpen: hasEntryDetails(editingEntry),
                  submitLabel: 'Lưu thay đổi',
                  onCloseForm: editingReturnToHistory ? returnToHistoryFromEdit : closeDialog,
                })
              ) : (
                <CheckInLegacyEditForm
                  key={editingEntry.id}
                  category={editingEntry.category}
                  observation={legacyObservation}
                  note={legacyNote}
                  maxNoteLength={MAX_NOTE_LENGTH}
                  isSaving={isSaving}
                  saveFailed={saveFailed}
                  onObservationChange={setLegacyObservation}
                  onNoteChange={setLegacyNote}
                  onSubmit={handleSubmit}
                  onRetry={() => void submitCurrentEntry()}
                />
              )}
            </div>
          ) : null}
        </Modal>

        <Modal
          isOpen={dialog === 'history-filter'}
          title="Lọc ghi nhận"
          variant="center"
          className={styles.filterCenterModal}
          onClose={() => setDialog('history')}
        >
          <CheckInHistoryFilterModal
            totalCount={recentTotal}
            categoryCounts={recentCategoryCounts}
            historyFilter={historyFilter}
            mealFilter={mealFilter}
            onlyDaysWithRecords={onlyDaysWithRecords}
            onSelectCategory={(cat) => {
              setHistoryFilter(cat);
              setMealFilter(null);
              setExpandedDays({});
            }}
            onSelectMeal={(meal) => {
              setMealFilter(meal);
              setExpandedDays({});
            }}
            onToggleOnlyDaysWithRecords={(checked) => {
              setOnlyDaysWithRecords(checked);
              setExpandedDays({});
            }}
            onReset={() => {
              setHistoryFilter(null);
              setMealFilter(null);
              setOnlyDaysWithRecords(false);
              setExpandedDays({});
            }}
            onApply={() => setDialog('history')}
          />
        </Modal>

        <Modal
          isOpen={dialog === 'specialist-report'}
          title="Tóm tắt gửi chuyên viên"
          variant="center"
          className={styles.reportCenterModal}
          onClose={() => setDialog('history')}
        >
          <CheckInSpecialistReportModal
            report={specialistReportData}
            copied={reportCopied}
            onCopy={() => void handleCopySpecialistReport()}
            onBack={() => setDialog('history')}
          />
        </Modal>

        <Modal
          isOpen={dialog === 'confirm-delete' && deleteTarget !== null}
          title="Xóa ghi nhận này?"
          variant="center"
          className={styles.confirmModal}
          onClose={cancelDelete}
        >
          {deleteTarget ? (
            <CheckInDeleteConfirmContent
              categoryLabel={CATEGORIES[deleteTarget.entry.category].label}
              categoryIcon={CATEGORIES[deleteTarget.entry.category].zdogIcon}
              observation={deleteTarget.entry.observation}
              note={deleteTarget.entry.note || undefined}
              timeLabel={timeFormat.format(new Date(deleteTarget.entry.recordedAt))}
              isDeleting={isDeleting}
              deleteFailed={deleteFailed}
              onCancel={cancelDelete}
              onConfirm={() => void confirmDeleteEntry()}
            />
          ) : null}
        </Modal>
      </motion.section>
    </MotionConfig>
  );
}
