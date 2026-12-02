import { useCallback, useEffect, useRef, useState } from 'react';
import {
  BarChart3,
  BookOpen,
  CalendarDays,
  Check,
  ClipboardCheck,
  ClipboardList,
  Eye,
  Gamepad2,
  HeartHandshake,
  Lock,
  MessageSquarePlus,
  NotebookPen,
  RotateCcw,
  ShieldAlert,
  Smile,
  Sparkles,
} from 'lucide-react';
import { APP_ILLUSTRATIONS } from '@/assets/illustrations';
import {
  ACTIVITIES,
  ActivitySession,
  ChildHomeView,
  getActivityById,
  getActivityForTask,
  type ActivityDefinition,
  type ActivitySessionLog,
  type ActivitySource,
  type AppMode,
  type InProgressSessionSnapshot,
  type PendingActivitySession,
} from '@/features/activities';
import {
  ProblemSelector,
  type PriorityLevel,
  type ProblemId,
  type SelectedProblem,
} from '@/features/assessment';
import { ParentQuizView } from '@/features/parent-quiz';
import { SolutionsView } from '@/features/solutions';
import {
  adjustTasksForWeekPace,
  DAILY_FIXED_ROUTINES,
  deleteTaskInList,
  FEEDING_METHOD_LABELS,
  generateFeedingSample14Days,
  generateFeedingTimetablePreset,
  generateTimetable,
  getRoadmapStartDate,
  getRoadmapWeek,
  getTodayDayIndex,
  moveTaskInList,
  RoadmapView,
  sanitizeLegacyTimetableTasks,
  TIME_SLOTS,
  type ChildResponse,
  type DailyOutcomeRecord,
  type FeedingMethodId,
  type FeedingOutcomePayload,
  type FeedingPlanPresetId,
  type RoadmapDuration,
  type TimeSlot,
  type TimetableTask,
} from '@/features/roadmap';
import { ActivityJournalView, ProgressView } from '@/features/progress';
import {
  ChildRewardsSection,
  DEFAULT_REWARD_CONFIGS,
  EntertainmentAppView,
  normalizeRewardConfigs,
  ParentRewardsManager,
  redeemRewardAtomically,
  RewardGrantsReminder,
  type ActiveRewardGrant,
  type DrawingStroke,
  type RewardAppConfig,
  type RewardAppId,
  type RewardRedemptionRecord,
  type StarTransaction,
} from '@/features/rewards';
import {
  getKidGameById,
  KidGameSession,
  KidGamesSection,
  type KidGameDefinition,
  type KidGameRound,
} from '@/features/kid-games';
import { SosSafeModal } from '@/features/safety-sos';
import {
  DEFAULT_QUICK_NEED_PRIORITY,
  NeedRequestsSection,
  normalizePriorityIds,
  QUICK_NEED_CARDS,
  QuickNeedOverlay,
  QuickNeedPrintModal,
  QuickNeedSettingsCard,
  type NeedRequest,
  type QuickNeedCardId,
} from '@/features/quick-need';
import {
  AbcAndVocalJournalSection,
  countIncidentsOnDate,
  deduplicateRecordSave,
  reconcileNoIncidentDates,
  toLocalDateKey,
  type AbcIncidentRecord,
  type ProfilePromotionDraft,
  type VocalNoteRecord,
} from '@/features/family-records';
import {
  createDefaultNowNextPlan,
  NowNextChildCard,
  NowNextParentManager,
  NowNextReminder,
  type NowNextPlan,
} from '@/features/now-next';
import {
  createDefaultUnderstandingProfile,
  getActiveSosCustomNote,
  GrandparentProfileView,
  removeUntouchedProfileExamples,
  UnderstandingProfileEditor,
  type UnderstandingProfile,
} from '@/features/understanding-profile';
import {
  buildShowcaseScenarioSeed,
  DemoShowcasePanel,
  type DemoScenarioId,
} from '@/features/demo-showcase';
import { stopVietnameseSpeech, unlockSpeechAudio } from '@/utils/vietnameseSpeech';
import { Badge, Button, Card, Modal, PlayfulSticker } from '@/components/ui';
import { RoleGate } from './RoleGate';
import { withStorageLock } from '@/services/storageLock';

type DemoStep = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9;

interface DemoFamilyDataBackup {
  remindersMuted: boolean;
  needRequests: NeedRequest[];
  selectedProblems: SelectedProblem[];
  feedingSymptoms: string[];
  viewedMaterialIds: string[];
  passedFeedingQuiz: boolean;
  feedingOutcomes: DailyOutcomeRecord[];
  duration: RoadmapDuration;
  roadmapStartDate: string;
  tasks: TimetableTask[];
  stars: number;
  activityLogs: ActivitySessionLog[];
  pendingSessions: PendingActivitySession[];
  pausedChildSession: InProgressSessionSnapshot | null;
  rewardConfigs: Record<RewardAppId, RewardAppConfig>;
  activeRewardGrants: Partial<Record<RewardAppId, ActiveRewardGrant>>;
  freeDrawing?: { dataUrl?: string; strokes: DrawingStroke[] };
  rewardRedemptions: RewardRedemptionRecord[];
  starTransactions: StarTransaction[];
  quickNeedPriorityIds: QuickNeedCardId[];
  quickNeedSoundEnabled: boolean;
  nowNextPlan: NowNextPlan;
  abcIncidents: AbcIncidentRecord[];
  vocalNotes: VocalNoteRecord[];
  confirmedNoIncidentDates: string[];
  understandingProfile: UnderstandingProfile;
}

interface DemoState extends DemoFamilyDataBackup {
  activeMode: AppMode | null;
  step: DemoStep;
  activeShowcaseScenarioId: DemoScenarioId | null;
  showcaseFamilyBackup?: DemoFamilyDataBackup;
  isolatedShowcase?: boolean;
}

interface ActiveSessionState {
  activityId: string;
  sessionId: string;
  source: ActivitySource;
  mode: AppMode;
  taskId?: string;
  initialSnapshot?: InProgressSessionSnapshot;
}

const STORAGE_KEY = 'app-cau-vong-demo-state-v3';

function startExample(scenarioId: DemoScenarioId, backup: DemoFamilyDataBackup): DemoState {
  return {
    ...createInitialState(),
    ...buildShowcaseScenarioSeed(scenarioId),
    activeMode: 'parent',
    activeShowcaseScenarioId: scenarioId,
    showcaseFamilyBackup: backup,
    isolatedShowcase: true,
  };
}

function isValidFeedingOutcome(value: unknown): value is DailyOutcomeRecord {
  if (!value || typeof value !== 'object') {
    return false;
  }
  const item = value as Partial<DailyOutcomeRecord>;
  return (
    typeof item.id === 'string' &&
    typeof item.taskId === 'string' &&
    typeof item.date === 'string' &&
    typeof item.activityTitle === 'string' &&
    typeof item.methodId === 'string' &&
    typeof item.methodLabel === 'string' &&
    (item.rating === 'not-eaten' || item.rating === 'eaten' || item.rating === 'liked') &&
    typeof item.recordedAt === 'string'
  );
}

function createInitialState(): DemoState {
  const defaultProblems: SelectedProblem[] = [{ id: 'communication', priority: 'moderate' }];
  return {
    activeMode: null,
    step: 1,
    selectedProblems: defaultProblems,
    feedingSymptoms: ['beige-diet', 'reject-veggies'],
    viewedMaterialIds: [],
    passedFeedingQuiz: false,
    feedingOutcomes: [],
    duration: '1m',
    roadmapStartDate: getRoadmapStartDate(),
    tasks: generateTimetable(['communication'], '1m'),
    stars: 0,
    activityLogs: [],
    pendingSessions: [],
    remindersMuted: false,
    needRequests: [],
    pausedChildSession: null,
    rewardConfigs: DEFAULT_REWARD_CONFIGS,
    activeRewardGrants: {},
    rewardRedemptions: [],
    starTransactions: [],
    quickNeedPriorityIds: [...DEFAULT_QUICK_NEED_PRIORITY],
    quickNeedSoundEnabled: false,
    nowNextPlan: createDefaultNowNextPlan(),
    abcIncidents: [],
    vocalNotes: [],
    confirmedNoIncidentDates: [],
    understandingProfile: createDefaultUnderstandingProfile(),
    activeShowcaseScenarioId: null,
    showcaseFamilyBackup: undefined,
  };
}

function loadSavedState(migrateWithAnchor?: string): DemoState {
  const fallback = createInitialState();
  let parsed: Partial<DemoState>;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return fallback;
    }
    parsed = JSON.parse(raw) as Partial<DemoState>;
    if (!parsed || typeof parsed !== 'object') return fallback;
  } catch {
    return fallback;
  }
  // Earlier examples inherited the family's activity history, rewards and drawing.
  if (parsed.activeShowcaseScenarioId && !parsed.isolatedShowcase && parsed.showcaseFamilyBackup) {
    const oldExample = parsed;
    parsed = {
      ...startExample(parsed.activeShowcaseScenarioId, parsed.showcaseFamilyBackup),
      activeMode: oldExample.activeMode,
      step: oldExample.step,
      quickNeedPriorityIds: oldExample.quickNeedPriorityIds,
      nowNextPlan: oldExample.nowNextPlan,
      abcIncidents: oldExample.abcIncidents,
      vocalNotes: oldExample.vocalNotes,
      confirmedNoIncidentDates: oldExample.confirmedNoIncidentDates,
      understandingProfile: oldExample.understandingProfile,
    };
  }
  const hasAnchor =
    typeof parsed.roadmapStartDate === 'string' &&
    /^\d{4}-\d{2}-\d{2}$/.test(parsed.roadmapStartDate) &&
    Number.isFinite(Date.parse(parsed.roadmapStartDate));
  const roadmapStartDate = hasAnchor
    ? parsed.roadmapStartDate!
    : (migrateWithAnchor ?? fallback.roadmapStartDate);
  if (!hasAnchor && migrateWithAnchor) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...parsed, roadmapStartDate }));
  }
  return {
    activeMode:
      parsed.activeMode === 'child' || parsed.activeMode === 'parent' ? parsed.activeMode : null,
    step:
      parsed.step === 1 ||
      parsed.step === 2 ||
      parsed.step === 3 ||
      parsed.step === 4 ||
      parsed.step === 5 ||
      parsed.step === 6 ||
      parsed.step === 7 ||
      parsed.step === 8 ||
      parsed.step === 9
        ? parsed.step
        : fallback.step,
    selectedProblems: Array.isArray(parsed.selectedProblems)
      ? parsed.selectedProblems
      : fallback.selectedProblems,
    feedingSymptoms: Array.isArray(parsed.feedingSymptoms)
      ? parsed.feedingSymptoms.filter((item): item is string => typeof item === 'string')
      : fallback.feedingSymptoms,
    viewedMaterialIds: Array.isArray(parsed.viewedMaterialIds) ? parsed.viewedMaterialIds : [],
    passedFeedingQuiz: parsed.passedFeedingQuiz === true,
    feedingOutcomes: Array.isArray(parsed.feedingOutcomes)
      ? parsed.feedingOutcomes.filter(isValidFeedingOutcome)
      : [],
    duration:
      parsed.duration === '1w' || parsed.duration === '1m' || parsed.duration === '2m'
        ? parsed.duration
        : fallback.duration,
    tasks: Array.isArray(parsed.tasks)
      ? sanitizeLegacyTimetableTasks(parsed.tasks)
      : fallback.tasks,
    roadmapStartDate,
    stars: typeof parsed.stars === 'number' ? parsed.stars : 0,
    activityLogs: Array.isArray(parsed.activityLogs) ? parsed.activityLogs : [],
    pendingSessions: Array.isArray(parsed.pendingSessions) ? parsed.pendingSessions : [],
    remindersMuted: parsed.remindersMuted === true,
    needRequests: Array.isArray(parsed.needRequests) ? parsed.needRequests : [],
    pausedChildSession: parsed.pausedChildSession ?? null,
    rewardConfigs: normalizeRewardConfigs(parsed.rewardConfigs),
    activeRewardGrants: parsed.activeRewardGrants ?? {},
    freeDrawing: parsed.freeDrawing,
    rewardRedemptions: Array.isArray(parsed.rewardRedemptions) ? parsed.rewardRedemptions : [],
    starTransactions: Array.isArray(parsed.starTransactions) ? parsed.starTransactions : [],
    quickNeedPriorityIds: Array.isArray(parsed.quickNeedPriorityIds)
      ? normalizePriorityIds(parsed.quickNeedPriorityIds)
      : fallback.quickNeedPriorityIds,
    quickNeedSoundEnabled:
      typeof parsed.quickNeedSoundEnabled === 'boolean'
        ? parsed.quickNeedSoundEnabled
        : fallback.quickNeedSoundEnabled,
    nowNextPlan:
      parsed.nowNextPlan && typeof parsed.nowNextPlan === 'object'
        ? { ...fallback.nowNextPlan, ...parsed.nowNextPlan }
        : fallback.nowNextPlan,
    abcIncidents: Array.isArray(parsed.abcIncidents) ? parsed.abcIncidents : [],
    vocalNotes: Array.isArray(parsed.vocalNotes) ? parsed.vocalNotes : [],
    confirmedNoIncidentDates: Array.isArray(parsed.confirmedNoIncidentDates)
      ? parsed.confirmedNoIncidentDates
      : [],
    understandingProfile:
      parsed.understandingProfile &&
      typeof parsed.understandingProfile === 'object' &&
      Array.isArray(parsed.understandingProfile.items)
        ? parsed.activeShowcaseScenarioId
          ? parsed.understandingProfile
          : removeUntouchedProfileExamples(parsed.understandingProfile)
        : fallback.understandingProfile,
    activeShowcaseScenarioId: parsed.activeShowcaseScenarioId ?? null,
    isolatedShowcase: parsed.isolatedShowcase,
    showcaseFamilyBackup: parsed.showcaseFamilyBackup,
  };
}

const MENU_TABS: Array<{ step: 1 | 2 | 3 | 4; label: string; icon: typeof ClipboardCheck }> = [
  { step: 1, label: 'Đánh giá', icon: ClipboardCheck },
  { step: 2, label: 'Học liệu', icon: BookOpen },
  { step: 3, label: 'Lịch tập', icon: CalendarDays },
  { step: 4, label: 'Tiến bộ', icon: BarChart3 },
];

const FALLBACK_CHILD_ACTIVITY_IDS = [
  'comm-what-to-play',
  'cog-match-socks',
  'self-care-shoes',
] as const;

export function DemoShell() {
  const [state, displayState] = useState<DemoState>(loadSavedState);
  const knownAnchor = useRef(state.roadmapStartDate);
  const [storageFailed, setStorageFailed] = useState(false);
  const [openChildExplorer, setOpenChildExplorer] = useState(false);
  const setState = useCallback((update: DemoState | ((previous: DemoState) => DemoState)) => {
    void withStorageLock(STORAGE_KEY, () => {
      const latest = loadSavedState(knownAnchor.current);
      const next = typeof update === 'function' ? update(latest) : update;
      if (latest !== next) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
        knownAnchor.current = next.roadmapStartDate;
        displayState(next);
      }
    }).catch(() => setStorageFailed(true));
  }, []);
  const [activeSession, setActiveSession] = useState<ActiveSessionState | null>(null);
  const [activeRewardAppId, setActiveRewardAppId] = useState<RewardAppId | null>(null);
  const [activeKidGameId, setActiveKidGameId] = useState<string | null>(null);
  const [parentGateOpen, setParentGateOpen] = useState(false);
  const [sosOpen, setSosOpen] = useState(false);
  const [quickNeedOpen, setQuickNeedOpen] = useState(false);
  const [quickNeedPrintOpen, setQuickNeedPrintOpen] = useState(false);
  const [showcaseOpen, setShowcaseOpen] = useState(false);
  const [openAbcNonce, setOpenAbcNonce] = useState(0);
  const [abcRequest, setAbcRequest] =
    useState<
      Pick<AbcIncidentRecord, 'id' | 'occurredAt' | 'context' | 'behavior' | 'adultResponse'>
    >();
  const [kidGamePaused, setKidGamePaused] = useState(false);
  const [rewardPaused, setRewardPaused] = useState(false);
  const [activityQuickCommand, setActivityQuickCommand] = useState<{
    type: 'rest' | 'stop';
    nonce: number;
  } | null>(null);
  const quickCommandSeqRef = useRef(0);
  const latestSnapshotRef = useRef<InProgressSessionSnapshot | null>(null);
  const [calendarDay, setCalendarDay] = useState(() => new Date().toDateString());

  useEffect(() => {
    const refreshDay = () => setCalendarDay(new Date().toDateString());
    const now = new Date();
    const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
    const timer = window.setTimeout(refreshDay, midnight.getTime() - now.getTime());
    window.addEventListener('focus', refreshDay);
    document.addEventListener('visibilitychange', refreshDay);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('focus', refreshDay);
      document.removeEventListener('visibilitychange', refreshDay);
    };
  }, [calendarDay]);

  useEffect(() => {
    const refresh = () => {
      void withStorageLock(STORAGE_KEY, () => {
        const latest = loadSavedState(knownAnchor.current);
        knownAnchor.current = latest.roadmapStartDate;
        displayState(latest);
      }).catch(() => setStorageFailed(true));
    };
    const handleStorageSync = (event: StorageEvent) => {
      if (event.key === STORAGE_KEY || event.key === null) refresh();
    };
    window.addEventListener('storage', handleStorageSync);
    refresh();
    return () => window.removeEventListener('storage', handleStorageSync);
  }, []);

  const selectedProblemIds = state.selectedProblems.map((p) => p.id);
  const hasFeedingFocus = selectedProblemIds.includes('feeding-gi');
  const feedingQuizLocked = hasFeedingFocus && !state.passedFeedingQuiz;
  const activeTasks = state.tasks.filter(
    (t) => selectedProblemIds.includes(t.problemId) || Boolean(t.activityId)
  );
  const completedTasksCount = activeTasks.filter((t) => t.completed).length;

  const todayDayIndex = getTodayDayIndex();
  const currentWeek = getRoadmapWeek(state.roadmapStartDate);
  const todayTasks = activeTasks.filter(
    (t) => t.weekNumber === currentWeek && t.dayIndex === todayDayIndex
  );

  const scheduledTodayActivities: Array<{ activity: ActivityDefinition; taskId?: string }> = [];
  const seenActivityIds = new Set<string>();
  for (const task of todayTasks) {
    const act = getActivityForTask(task);
    if (act && !seenActivityIds.has(act.id)) {
      seenActivityIds.add(act.id);
      scheduledTodayActivities.push({ activity: act, taskId: task.id });
    }
  }

  const isFallbackSuggestions = scheduledTodayActivities.length === 0;
  const childHomeActivities = isFallbackSuggestions
    ? FALLBACK_CHILD_ACTIVITY_IDS.map((id) => getActivityById(id))
        .filter((item): item is ActivityDefinition => Boolean(item))
        .map((activity) => ({ activity }))
    : scheduledTodayActivities.slice(0, 3);

  const childTodaySlots = TIME_SLOTS.map((slotMeta) => {
    const matchingTask = todayTasks.find((t) => t.slot === slotMeta.key);
    if (matchingTask) {
      const linkedActivity = getActivityForTask(matchingTask);
      return {
        slot: slotMeta.key,
        label: `Buổi ${slotMeta.label}`,
        title: linkedActivity ? linkedActivity.childTitle : matchingTask.title,
        completed: matchingTask.completed,
        activityId: linkedActivity?.id,
        taskId: matchingTask.id,
      };
    }

    const fixedRoutine = DAILY_FIXED_ROUTINES.find((r) => r.slot === slotMeta.key);
    const routineActivity = fixedRoutine?.activityId
      ? getActivityById(fixedRoutine.activityId)
      : undefined;

    return {
      slot: slotMeta.key,
      label: `Buổi ${slotMeta.label}`,
      title: routineActivity?.childTitle ?? fixedRoutine?.title ?? 'Thư giãn cùng bố mẹ',
      completed: false,
      activityId: routineActivity?.id,
    };
  });

  const handleSnapshotChange = useCallback(
    (snapshot: InProgressSessionSnapshot) => {
      latestSnapshotRef.current = snapshot;
      if (snapshot.phase !== 'child-done') {
        setState((prev) => ({ ...prev, pausedChildSession: snapshot }));
      }
    },
    [setState]
  );

  const startActivitySession = (
    activityId: string,
    source: ActivitySource,
    taskId?: string,
    modeOverride?: AppMode
  ) => {
    const activity = getActivityById(activityId);
    if (!activity) {
      return;
    }
    const mode = modeOverride ?? state.activeMode ?? 'parent';
    const sessionId = `sess-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    latestSnapshotRef.current = null;
    setActiveRewardAppId(null);
    setActiveKidGameId(null);
    setActiveSession({ activityId, sessionId, source, mode, taskId });
  };

  const handleResumePausedSession = () => {
    const snapshot = state.pausedChildSession;
    if (!snapshot) {
      return;
    }
    const resumeSnapshot: InProgressSessionSnapshot = {
      ...snapshot,
      phase:
        snapshot.phase === 'resting' || snapshot.phase === 'child-done' ? 'child' : snapshot.phase,
    };
    latestSnapshotRef.current = resumeSnapshot;
    setActiveRewardAppId(null);
    setActiveKidGameId(null);
    setActiveSession({
      activityId: snapshot.activityId,
      sessionId: snapshot.sessionId,
      source: snapshot.source,
      mode: 'child',
      taskId: snapshot.taskId,
      initialSnapshot: resumeSnapshot,
    });
  };

  const handleFinishChildSession = (pending: PendingActivitySession) => {
    latestSnapshotRef.current = null;
    setState((prev) => {
      const exists = prev.pendingSessions.some((item) => item.id === pending.id);
      const nextPending = exists
        ? prev.pendingSessions.map((item) => (item.id === pending.id ? pending : item))
        : [pending, ...prev.pendingSessions];
      return {
        ...prev,
        pendingSessions: nextPending,
        pausedChildSession: null,
      };
    });
  };

  const handleOpenPendingSession = (pending: PendingActivitySession) => {
    const snapshot: InProgressSessionSnapshot = {
      sessionId: pending.id,
      activityId: pending.activityId,
      source: pending.source ?? (pending.taskId ? 'roadmap' : 'child-home'),
      mode: 'parent',
      taskId: pending.taskId,
      phase: 'parent-log',
      finishedAt: pending.finishedAt,
      selectedOptionId: pending.selectedOptionId,
      modality: pending.modality ?? 'touch-card',
      playMode: pending.playMode ?? 'screen',
      supportLevel:
        pending.supportLevel ??
        (pending.outcomeStatus === 'stopped-early' ? 'prompted' : 'independent'),
      stepSupportLevels: pending.stepSupportLevels ?? {},
      guideStepIndex: 0,
      currentTurn: 'child',
      targetOptionId: pending.selectedOptionId ?? '',
      isSwapped: false,
      isMatched: Boolean(pending.selectedOptionId),
      retryCount: pending.retryCount ?? 0,
      ballOutcome: pending.ballOutcome ?? 'reached-basket',
      note: pending.note ?? '',
    };
    latestSnapshotRef.current = null;
    setActiveSession({
      activityId: pending.activityId,
      sessionId: pending.id,
      source: snapshot.source,
      mode: 'parent',
      taskId: pending.taskId,
      initialSnapshot: snapshot,
    });
  };

  const handleConfirmSwitchToParent = () => {
    setParentGateOpen(false);
    setQuickNeedOpen(false);
    setKidGamePaused(false);
    setRewardPaused(false);
    const snapshot = latestSnapshotRef.current;
    const shouldPause =
      Boolean(activeSession) &&
      activeSession?.mode === 'child' &&
      snapshot &&
      snapshot.phase !== 'child-done';

    setActiveSession(null);
    setActiveRewardAppId(null);
    setActiveKidGameId(null);
    latestSnapshotRef.current = null;
    setState((prev) => ({
      ...prev,
      activeMode: 'parent',
      step: 1,
      pausedChildSession: shouldPause ? snapshot : prev.pausedChildSession,
    }));
  };

  const handleSwitchToChildMode = () => {
    setOpenChildExplorer(false);
    setSosOpen(false);
    setQuickNeedOpen(false);
    setKidGamePaused(false);
    setRewardPaused(false);
    setActiveSession(null);
    setActiveRewardAppId(null);
    setActiveKidGameId(null);
    latestSnapshotRef.current = null;
    setState((prev) => ({ ...prev, activeMode: 'child' }));
  };

  const handleSaveActivityLog = (log: ActivitySessionLog) => {
    latestSnapshotRef.current = null;
    setState((prev) => {
      const exists = prev.activityLogs.some((item) => item.id === log.id);
      const nextLogs = exists
        ? prev.activityLogs.map((item) => (item.id === log.id ? log : item))
        : [...prev.activityLogs, log];

      let earnedStar = !exists && log.supportLevel !== 'not-done' ? 1 : 0;
      let nextTasks = prev.tasks;
      if (log.taskId && log.supportLevel !== 'not-done') {
        nextTasks = prev.tasks.map((task) => {
          if (task.id === log.taskId && !task.completed) {
            earnedStar = 1;
            return { ...task, completed: true };
          }
          return task;
        });
      }

      const nextTx =
        earnedStar > 0
          ? [
              {
                id: `tx-act-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
                kind: 'activity' as const,
                delta: earnedStar,
                label: `Ghi nhận tương tác cùng bố mẹ: ${log.activityTitle}`,
                createdAt: new Date().toISOString(),
              },
              ...prev.starTransactions,
            ]
          : prev.starTransactions;

      return {
        ...prev,
        activityLogs: nextLogs,
        pendingSessions: prev.pendingSessions.filter((item) => item.id !== log.id),
        pausedChildSession:
          prev.pausedChildSession?.sessionId === log.id ? null : prev.pausedChildSession,
        tasks: nextTasks,
        stars: prev.stars + earnedStar,
        starTransactions: nextTx,
      };
    });
  };

  const handleScheduleToday = (
    activityId: string,
    slot: TimeSlot,
    dayIndex: number,
    weekNumber: number
  ) => {
    const activity = getActivityById(activityId);
    if (!activity) {
      return;
    }
    const newTask: TimetableTask = {
      id: `custom-today-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      problemId: 'communication',
      materialId: '',
      activityId: activity.id,
      weekNumber,
      dayIndex,
      slot,
      title: activity.title,
      goal: activity.goal,
      durationMinutes: 10,
      completed: false,
    };
    setState((prev) => ({
      ...prev,
      tasks: [...prev.tasks, newTask],
    }));
  };

  const handleMoveRoadmapTask = (taskId: string, targetDayIndex: number, targetSlot: TimeSlot) => {
    setState((prev) => ({
      ...prev,
      tasks: moveTaskInList(prev.tasks, taskId, targetDayIndex, targetSlot),
    }));
  };

  const handleDeleteRoadmapTask = (taskId: string) => {
    setState((prev) => ({
      ...prev,
      tasks: deleteTaskInList(prev.tasks, taskId),
    }));
  };

  const handleAdjustWeekPace = (weekNumber: number, response: ChildResponse) => {
    setState((prev) => ({
      ...prev,
      tasks: adjustTasksForWeekPace(prev.tasks, weekNumber, response, getTodayDayIndex()),
    }));
  };

  const mergeTimetableWithExisting = (
    prevTasks: TimetableTask[],
    problemIds: ProblemId[],
    duration: RoadmapDuration
  ): TimetableTask[] => {
    const generated = generateTimetable(problemIds, duration);
    const prevById = new Map(prevTasks.map((task) => [task.id, task]));
    const generatedIds = new Set(generated.map((task) => task.id));

    const mergedGenerated = generated.map((task) => {
      const existing = prevById.get(task.id);
      if (!existing) {
        return task;
      }
      return {
        ...task,
        title: existing.title,
        goal: existing.goal,
        targetFood: existing.targetFood ?? task.targetFood,
        methodId: existing.methodId ?? task.methodId,
        completed: existing.completed,
        dayIndex: existing.dayIndex,
        slot: existing.slot,
        durationMinutes: existing.durationMinutes,
      };
    });

    const customTasks = prevTasks.filter(
      (task) =>
        (Boolean(task.activityId) || task.id.startsWith('custom-')) && !generatedIds.has(task.id)
    );
    return [...mergedGenerated, ...customTasks];
  };

  const handleToggleFeedingSymptom = (symptomId: string) => {
    setState((prev) => {
      const exists = prev.feedingSymptoms.includes(symptomId);
      return {
        ...prev,
        feedingSymptoms: exists
          ? prev.feedingSymptoms.filter((id) => id !== symptomId)
          : [...prev.feedingSymptoms, symptomId],
      };
    });
  };

  const handlePassFeedingQuiz = () => {
    setState((prev) => ({ ...prev, passedFeedingQuiz: true }));
  };

  const handleQuickDemoUnlockQuiz = () => {
    setState((prev) => ({ ...prev, passedFeedingQuiz: true }));
  };

  const handleRecordFeedingOutcome = (payload: FeedingOutcomePayload) => {
    setState((prev) => {
      const targetTask = prev.tasks.find((t) => t.id === payload.taskId);
      const wasCompleted = Boolean(targetTask?.completed);
      const earnedStar = targetTask && !wasCompleted ? 1 : 0;
      const nextTasks = prev.tasks.map((task) =>
        task.id === payload.taskId ? { ...task, completed: true } : task
      );
      const methodId: FeedingMethodId = targetTask?.methodId ?? 'sos-6-steps';
      const newOutcome: DailyOutcomeRecord = {
        id: `fo-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        taskId: payload.taskId,
        date: payload.date,
        activityTitle: targetTask?.title ?? 'Hoạt động làm quen ăn uống',
        targetFood: targetTask?.targetFood,
        methodId,
        methodLabel: FEEDING_METHOD_LABELS[methodId],
        rating: payload.rating,
        note: payload.note.trim() || undefined,
        recordedAt: new Date().toISOString(),
      };
      const nextTx =
        earnedStar > 0
          ? [
              {
                id: `tx-feed-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
                kind: 'activity' as const,
                delta: earnedStar,
                label:
                  payload.rating === 'not-eaten'
                    ? `Tiếp xúc tích cực (Con chưa ăn): ${newOutcome.activityTitle}`
                    : `Hoàn thành bữa làm quen: ${newOutcome.activityTitle}`,
                createdAt: new Date().toISOString(),
              },
              ...prev.starTransactions,
            ]
          : prev.starTransactions;
      return {
        ...prev,
        tasks: nextTasks,
        stars: prev.stars + earnedStar,
        starTransactions: nextTx,
        feedingOutcomes: [...prev.feedingOutcomes, newOutcome],
      };
    });
  };

  const handleUpdateTask = (updated: TimetableTask) => {
    setState((prev) => ({
      ...prev,
      tasks: prev.tasks.map((task) => (task.id === updated.id ? updated : task)),
    }));
  };

  const handleAddCustomTask = (taskInput: Omit<TimetableTask, 'id' | 'completed'>) => {
    const newTask: TimetableTask = {
      id: `custom-feeding-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      completed: false,
      ...taskInput,
    };
    setState((prev) => ({
      ...prev,
      tasks: [...prev.tasks, newTask],
    }));
  };

  const handleApplyFeedingPreset = (presetId: FeedingPlanPresetId) => {
    setState((prev) => {
      const presetFeedingTasks = generateFeedingTimetablePreset(presetId, prev.duration);
      const nonFeedingTasks = prev.tasks.filter((task) => task.problemId !== 'feeding-gi');
      return {
        ...prev,
        tasks: [...nonFeedingTasks, ...presetFeedingTasks],
      };
    });
  };

  const handleSeedFeedingSample14Days = () => {
    setState((prev) => {
      const sampleOutcomes = generateFeedingSample14Days(new Date());
      const nonSampleOutcomes = prev.feedingOutcomes.filter(
        (record) => !record.id.startsWith('sample-feeding-14d-')
      );
      const nextTasks = prev.tasks.map((task) =>
        task.problemId === 'feeding-gi' && task.weekNumber <= 2
          ? { ...task, completed: true }
          : task
      );
      return {
        ...prev,
        tasks: nextTasks,
        feedingOutcomes: [...nonSampleOutcomes, ...sampleOutcomes],
      };
    });
  };

  const handleToggleProblem = (id: ProblemId) => {
    setState((prev) => {
      const exists = prev.selectedProblems.some((p) => p.id === id);
      const nextSelected = exists
        ? prev.selectedProblems.filter((p) => p.id !== id)
        : [...prev.selectedProblems, { id, priority: 'moderate' as PriorityLevel }];
      const nextIds = nextSelected.map((p) => p.id);
      return {
        ...prev,
        selectedProblems: nextSelected,
        tasks: mergeTimetableWithExisting(prev.tasks, nextIds, prev.duration),
      };
    });
  };

  const handleApplyPreset = (problemIds: ProblemId[]) => {
    setState((prev) => ({
      ...prev,
      selectedProblems: problemIds.map((id) => ({ id, priority: 'moderate' as PriorityLevel })),
      tasks: mergeTimetableWithExisting(prev.tasks, problemIds, prev.duration),
    }));
  };

  const handleChangePriority = (id: ProblemId, priority: PriorityLevel) => {
    setState((prev) => ({
      ...prev,
      selectedProblems: prev.selectedProblems.map((p) => (p.id === id ? { ...p, priority } : p)),
    }));
  };

  const handleMarkViewed = (materialId: string) => {
    setState((prev) => {
      if (prev.viewedMaterialIds.includes(materialId)) {
        return prev;
      }
      return { ...prev, viewedMaterialIds: [...prev.viewedMaterialIds, materialId] };
    });
  };

  const handleChangeDuration = (duration: RoadmapDuration) => {
    setState((prev) => ({
      ...prev,
      duration,
      tasks: mergeTimetableWithExisting(
        prev.tasks,
        prev.selectedProblems.map((p) => p.id),
        duration
      ),
    }));
  };

  const handleToggleTask = (taskId: string) => {
    setState((prev) => {
      let earnedStar = 0;
      let taskTitle = '';
      const nextTasks = prev.tasks.map((task) => {
        if (task.id !== taskId) {
          return task;
        }
        if (!task.completed) {
          earnedStar = 1;
          taskTitle = task.title;
          return { ...task, completed: true };
        }
        return task;
      });
      const nextTx =
        earnedStar > 0
          ? [
              {
                id: `tx-task-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
                kind: 'activity' as const,
                delta: earnedStar,
                label: `Hoàn thành lịch: ${taskTitle}`,
                createdAt: new Date().toISOString(),
              },
              ...prev.starTransactions,
            ]
          : prev.starTransactions;
      return {
        ...prev,
        tasks: nextTasks,
        stars: prev.stars + earnedStar,
        starTransactions: nextTx,
      };
    });
  };

  const handleCompleteWeekSample = (weekNumber: number) => {
    setState((prev) => {
      let earnedStars = 0;
      const activeIds = prev.selectedProblems.map((p) => p.id);
      const nextTasks = prev.tasks.map((task) => {
        if (
          task.weekNumber === weekNumber &&
          (activeIds.includes(task.problemId) || Boolean(task.activityId)) &&
          !task.completed
        ) {
          earnedStars += 1;
          return { ...task, completed: true };
        }
        return task;
      });
      const nextTx =
        earnedStars > 0
          ? [
              {
                id: `tx-week-${Date.now()}`,
                kind: 'activity' as const,
                delta: earnedStars,
                label: `Hoàn thành mẫu tuần ${weekNumber}`,
                createdAt: new Date().toISOString(),
              },
              ...prev.starTransactions,
            ]
          : prev.starTransactions;
      return {
        ...prev,
        tasks: nextTasks,
        stars: prev.stars + earnedStars,
        starTransactions: nextTx,
      };
    });
  };

  const handleSaveRewardConfig = (appId: RewardAppId, nextConfig: RewardAppConfig) => {
    setState((prev) => ({
      ...prev,
      rewardConfigs: {
        ...prev.rewardConfigs,
        [appId]: nextConfig,
      },
    }));
  };

  const handleTopUpDemoStars = () => {
    setState((prev) => ({
      ...prev,
      stars: prev.stars + 5,
      starTransactions: [
        {
          id: `tx-demo-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          kind: 'demo',
          delta: 5,
          label: 'Nạp 5 sao demo từ Góc bố mẹ',
          createdAt: new Date().toISOString(),
        },
        ...prev.starTransactions,
      ],
    }));
  };

  const handleRedeemRewardApp = (
    appId: RewardAppId,
    complete: (result: { ok: boolean; neededStars?: number }) => void
  ) => {
    unlockSpeechAudio();
    void redeemRewardAtomically(STORAGE_KEY, appId, undefined, state, (result) => {
      displayState(loadSavedState());
      complete(result);
    }).catch(() => setStorageFailed(true));
  };

  const handleMarkRewardWarningShown = useCallback(
    (appId: RewardAppId, redemptionId: string, milestoneSec: number) => {
      setState((prev) => {
        const grant = prev.activeRewardGrants[appId];
        if (
          grant?.redemptionId !== redemptionId ||
          grant.shownWarningMilestones?.includes(milestoneSec)
        ) {
          return prev;
        }
        const crossed = (grant.warningMilestonesSeconds ?? []).filter((sec) => sec >= milestoneSec);
        const nextShown = Array.from(
          new Set([...(grant.shownWarningMilestones ?? []), milestoneSec, ...crossed])
        );
        return {
          ...prev,
          activeRewardGrants: {
            ...prev.activeRewardGrants,
            [appId]: {
              ...grant,
              shownWarningMilestones: nextShown,
            },
          },
        };
      });
    },
    [setState]
  );

  const handleSaveRewardDrawing = (
    appId: RewardAppId,
    redemptionId: string | undefined,
    dataUrl: string | undefined,
    strokes: DrawingStroke[]
  ) => {
    setState((prev) => {
      const grant = prev.activeRewardGrants[appId];
      if (!redemptionId) return { ...prev, freeDrawing: { dataUrl, strokes } };
      if (grant?.redemptionId !== redemptionId) {
        return prev;
      }
      return {
        ...prev,
        activeRewardGrants: {
          ...prev.activeRewardGrants,
          [appId]: {
            ...grant,
            savedDrawingDataUrl: dataUrl,
            savedDrawingStrokes: strokes,
          },
        },
      };
    });
  };

  const handleFinishRewardEarly = (appId: RewardAppId, redemptionId: string) => {
    setState((prev) => {
      const grant = prev.activeRewardGrants[appId];
      if (grant?.redemptionId !== redemptionId || grant.finishedEarly) {
        return prev;
      }
      return {
        ...prev,
        rewardRedemptions: prev.rewardRedemptions.map((entry) =>
          entry.id === redemptionId ? { ...entry, finishedAt: Date.now() } : entry
        ),
        activeRewardGrants: {
          ...prev.activeRewardGrants,
          [appId]: {
            ...grant,
            finishedEarly: true,
          },
        },
      };
    });
  };

  const handleEarnKidGameStar = (game: KidGameDefinition, round: KidGameRound) => {
    setState((prev) => ({
      ...prev,
      stars: prev.stars + 1,
      starTransactions: [
        {
          id: `tx-kidgame-${game.id}-${round.id}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          kind: 'activity',
          delta: 1,
          label: `Đúng 1 lượt (${game.title})`,
          createdAt: new Date().toISOString(),
        },
        ...prev.starTransactions,
      ],
    }));
  };

  const extractFamilyBackup = (src: DemoState): DemoFamilyDataBackup => ({
    remindersMuted: src.remindersMuted,
    needRequests: src.needRequests,
    selectedProblems: src.selectedProblems,
    feedingSymptoms: src.feedingSymptoms,
    viewedMaterialIds: src.viewedMaterialIds,
    passedFeedingQuiz: src.passedFeedingQuiz,
    feedingOutcomes: src.feedingOutcomes,
    duration: src.duration,
    roadmapStartDate: src.roadmapStartDate,
    tasks: src.tasks,
    stars: src.stars,
    activityLogs: src.activityLogs,
    pendingSessions: src.pendingSessions,
    pausedChildSession: src.pausedChildSession,
    rewardConfigs: src.rewardConfigs,
    activeRewardGrants: src.activeRewardGrants,
    freeDrawing: src.freeDrawing,
    rewardRedemptions: src.rewardRedemptions,
    starTransactions: src.starTransactions,
    quickNeedPriorityIds: src.quickNeedPriorityIds,
    quickNeedSoundEnabled: src.quickNeedSoundEnabled,
    nowNextPlan: src.nowNextPlan,
    abcIncidents: src.abcIncidents,
    vocalNotes: src.vocalNotes,
    confirmedNoIncidentDates: src.confirmedNoIncidentDates,
    understandingProfile: src.understandingProfile,
  });

  const handleStartShowcaseScenario = (scenarioId: DemoScenarioId) => {
    setState((prev) => {
      const backup = prev.showcaseFamilyBackup ?? extractFamilyBackup(prev);
      return startExample(scenarioId, backup);
    });
  };

  const handleExitShowcaseScenario = () => {
    setShowcaseOpen(false);
    setState((prev) => {
      const backup = prev.showcaseFamilyBackup;
      if (!backup) {
        return { ...prev, activeShowcaseScenarioId: null };
      }
      return {
        ...createInitialState(),
        ...backup,
        needRequests: backup.needRequests ?? [],
        remindersMuted: backup.remindersMuted ?? false,
        activeMode: 'parent',
        activeShowcaseScenarioId: null,
        showcaseFamilyBackup: undefined,
      };
    });
  };

  const handlePromoteToProfile = (draft: ProfilePromotionDraft) => {
    setState((prev) => ({
      ...prev,
      understandingProfile: {
        ...prev.understandingProfile,
        items: [
          ...prev.understandingProfile.items,
          {
            id: `prof-promo-${draft.sourceId}-${Date.now()}`,
            section: draft.targetSection,
            text: draft.text,
            shareWithGrandparents: draft.shareWithGrandparents,
            useInSos: false,
          },
        ],
        updatedAt: new Date().toISOString(),
      },
    }));
  };

  const handleToggleNoIncidentDate = (dateKey: string) => {
    setState((prev) => {
      const exists = prev.confirmedNoIncidentDates.includes(dateKey);
      return {
        ...prev,
        confirmedNoIncidentDates: exists
          ? prev.confirmedNoIncidentDates.filter((d) => d !== dateKey)
          : [...prev.confirmedNoIncidentDates, dateKey],
      };
    });
  };

  const handleOpenAbcFromSos = () => {
    setSosOpen(false);
    setAbcRequest(undefined);
    setOpenAbcNonce((n) => n + 1);
    setState((prev) => ({ ...prev, step: 6 }));
  };

  const handleResetDemo = () => {
    setSosOpen(false);
    setQuickNeedOpen(false);
    setShowcaseOpen(false);
    setKidGamePaused(false);
    setRewardPaused(false);
    setActiveSession(null);
    setActiveRewardAppId(null);
    setActiveKidGameId(null);
    latestSnapshotRef.current = null;
    setState((prev) =>
      prev.activeShowcaseScenarioId && prev.showcaseFamilyBackup
        ? startExample(prev.activeShowcaseScenarioId, prev.showcaseFamilyBackup)
        : { ...createInitialState(), activeMode: 'parent' }
    );
  };

  const currentActivity = activeSession ? getActivityById(activeSession.activityId) : undefined;
  const handleSelectNeed = (cardId: QuickNeedCardId) => {
    const request: NeedRequest = {
      id: crypto.randomUUID(),
      cardId,
      createdAt: new Date().toISOString(),
      context:
        currentActivity?.title ??
        (activeKidGameId ? getKidGameById(activeKidGameId)?.title : undefined) ??
        (activeRewardAppId ? 'Ứng dụng giải trí' : 'Góc của con'),
    };
    setState((prev) => ({ ...prev, needRequests: [request, ...prev.needRequests] }));
  };

  const handleSupportNeed = (id: string, result: string) => {
    setState((prev) => ({
      ...prev,
      needRequests: prev.needRequests.map((request) =>
        request.id === id && !request.supportedAt
          ? { ...request, supportedAt: new Date().toISOString(), result }
          : request
      ),
    }));
  };

  const handleNeedAbc = (request: NeedRequest) => {
    const label = QUICK_NEED_CARDS.find((card) => card.id === request.cardId)?.label ?? '';
    setAbcRequest({
      id: `abc-need-${request.id}`,
      occurredAt: request.createdAt,
      context: request.context,
      behavior: `Con chọn thẻ “${label}”`,
      adultResponse: request.result ?? '',
    });
    setOpenAbcNonce((nonce) => nonce + 1);
    setState((prev) => ({ ...prev, step: 6 }));
  };
  const handleDraftNeedResult = (id: string, result: string) => {
    setState((prev) => ({
      ...prev,
      needRequests: prev.needRequests.map((request) =>
        request.id === id && !request.supportedAt ? { ...request, result } : request
      ),
    }));
  };
  const activeSosCustomNote = getActiveSosCustomNote(state.understandingProfile);
  const todayDateKey = toLocalDateKey();
  const todayAbcCount = countIncidentsOnDate(state.abcIncidents, todayDateKey);
  const isChildInTimedPractice = Boolean(
    (activeSession && activeSession.mode === 'child') || activeKidGameId || activeRewardAppId
  );

  const triggerChildQuickPause = () => {
    stopVietnameseSpeech();
    if (activeSession && activeSession.mode === 'child') {
      quickCommandSeqRef.current += 1;
      setActivityQuickCommand({ type: 'rest', nonce: quickCommandSeqRef.current });
      return;
    }
    if (activeKidGameId) {
      setKidGamePaused(true);
      return;
    }
    if (activeRewardAppId) {
      setRewardPaused(true);
    }
  };

  const triggerChildQuickStop = () => {
    stopVietnameseSpeech();
    if (activeSession && activeSession.mode === 'child') {
      quickCommandSeqRef.current += 1;
      setActivityQuickCommand({ type: 'stop', nonce: quickCommandSeqRef.current });
      return;
    }
    if (activeKidGameId) {
      setKidGamePaused(false);
      setActiveKidGameId(null);
      return;
    }
    if (activeRewardAppId) {
      setRewardPaused(false);
      setActiveRewardAppId(null);
    }
  };

  const handleMarkNowNextShown = useCallback(
    (planId: string, milestones: number[]) => {
      setState((prev) => {
        if (prev.nowNextPlan.id !== planId) {
          return prev;
        }
        const merged = Array.from(new Set([...prev.nowNextPlan.shownMilestones, ...milestones]));
        if (merged.length === prev.nowNextPlan.shownMilestones.length) {
          return prev;
        }
        return {
          ...prev,
          nowNextPlan: {
            ...prev.nowNextPlan,
            shownMilestones: merged,
          },
        };
      });
    },
    [setState]
  );

  const childQuickNeedUi = (
    <>
      {!rewardPaused ? (
        <RewardGrantsReminder
          muted={state.remindersMuted}
          activeGrants={state.activeRewardGrants}
          configs={state.rewardConfigs}
          excludeAppId={activeRewardAppId}
          onMarkWarningShown={handleMarkRewardWarningShown}
        />
      ) : null}
      {!rewardPaused &&
      !kidGamePaused &&
      (activeRewardAppId ||
        (activeSession && activeSession.mode === 'child') ||
        activeKidGameId) ? (
        <NowNextReminder
          plan={state.nowNextPlan}
          onMarkShown={handleMarkNowNextShown}
          muted={state.remindersMuted}
        />
      ) : null}
      <div className="quick-need-fab-wrap no-print" style={{ gap: '0.5rem', flexWrap: 'wrap' }}>
        {state.remindersMuted ? (
          <Button
            variant="secondary"
            style={{ pointerEvents: 'auto' }}
            onClick={() => setState((prev) => ({ ...prev, remindersMuted: false }))}
          >
            Bật lại âm báo
          </Button>
        ) : null}
        <button type="button" className="quick-need-fab" onClick={() => setQuickNeedOpen(true)}>
          <MessageSquarePlus size={18} aria-hidden="true" />
          Con cần…
        </button>
      </div>
      <QuickNeedOverlay
        open={quickNeedOpen}
        priorityIds={state.quickNeedPriorityIds}
        soundEnabled={state.quickNeedSoundEnabled && !state.remindersMuted}
        onSoundChange={(enabled) =>
          setState((prev) => ({
            ...prev,
            quickNeedSoundEnabled: enabled,
            remindersMuted: enabled ? false : prev.remindersMuted,
          }))
        }
        inActivitySession={isChildInTimedPractice}
        onClose={() => setQuickNeedOpen(false)}
        onPauseActivity={triggerChildQuickPause}
        onStopActivity={triggerChildQuickStop}
        onCalmSilence={() => {
          triggerChildQuickPause();
          setState((prev) => ({ ...prev, remindersMuted: true }));
        }}
        onSelectNeed={handleSelectNeed}
      />
    </>
  );

  const parentGateModal = (
    <Modal isOpen={parentGateOpen} title="Mở Góc bố mẹ?" onClose={() => setParentGateOpen(false)}>
      <p style={{ fontSize: '0.92rem', color: 'var(--text-secondary)' }}>
        Bạn muốn chuyển sang Góc bố mẹ để xem lịch tập, ghi nhận buổi chơi và tiến bộ?
      </p>
      <div
        style={{ display: 'flex', gap: '0.65rem', justifyContent: 'flex-end', flexWrap: 'wrap' }}
      >
        <Button variant="secondary" onClick={() => setParentGateOpen(false)}>
          Quay lại
        </Button>
        <Button onClick={handleConfirmSwitchToParent}>Mở</Button>
      </div>
    </Modal>
  );

  if (storageFailed) {
    return (
      <main className="app-shell" role="alert">
        <Card>
          <h2>Chưa lưu được thay đổi</h2>
          <p>
            Hãy kiểm tra dung lượng và quyền lưu dữ liệu của trình duyệt rồi tải lại để thử lại.
          </p>
          <Button onClick={() => window.location.reload()}>Tải lại</Button>
        </Card>
      </main>
    );
  }

  if (state.activeMode === null) {
    return (
      <main className="app-shell">
        <RoleGate onSelectMode={(mode) => setState((prev) => ({ ...prev, activeMode: mode }))} />
      </main>
    );
  }

  if (state.activeMode === 'child' && activeRewardAppId) {
    const appConfig = state.rewardConfigs[activeRewardAppId];
    const grant = appConfig.locked ? state.activeRewardGrants[activeRewardAppId] : undefined;
    const totalMs = (grant?.durationMinutes ?? appConfig.durationMinutes) * 60_000;
    return (
      <main className="app-shell">
        {rewardPaused ? (
          <Card className="session-rest-card">
            <h2>Con đang nghỉ một chút</h2>
            <p>Âm thanh và hoạt động đã tạm dừng để con thở nhẹ và thư giãn.</p>
            <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
              <Button onClick={() => setRewardPaused(false)}>Chơi tiếp</Button>
              <Button
                variant="secondary"
                onClick={() => {
                  setRewardPaused(false);
                  setActiveRewardAppId(null);
                }}
              >
                Về Góc của con
              </Button>
            </div>
          </Card>
        ) : null}
        <div style={{ display: rewardPaused ? 'none' : 'block' }}>
          <EntertainmentAppView
            appId={activeRewardAppId}
            expiresAt={grant?.expiresAt}
            totalDurationMs={totalMs}
            warningMilestonesSeconds={
              grant?.warningMilestonesSeconds ?? appConfig.warningMilestonesSeconds
            }
            warningMode={
              state.remindersMuted ? 'visual' : (grant?.warningMode ?? appConfig.warningMode)
            }
            nextActivity={grant?.nextActivity ?? appConfig.nextActivity}
            shownWarningMilestones={grant?.shownWarningMilestones ?? []}
            key={grant?.redemptionId ?? activeRewardAppId}
            savedDrawingDataUrl={
              appConfig.locked ? grant?.savedDrawingDataUrl : state.freeDrawing?.dataUrl
            }
            savedDrawingStrokes={
              appConfig.locked ? grant?.savedDrawingStrokes : state.freeDrawing?.strokes
            }
            finishedEarly={grant?.finishedEarly}
            paused={rewardPaused}
            isFreeMode={!appConfig.locked}
            onMarkWarningShown={
              grant &&
              ((milestoneSec) =>
                handleMarkRewardWarningShown(activeRewardAppId, grant.redemptionId, milestoneSec))
            }
            onSaveDrawing={(dataUrl, strokes) =>
              handleSaveRewardDrawing(activeRewardAppId, grant?.redemptionId, dataUrl, strokes)
            }
            onFinishEarly={
              grant && (() => handleFinishRewardEarly(activeRewardAppId, grant.redemptionId))
            }
            onPickActivity={() => {
              setOpenChildExplorer(true);
              setActiveRewardAppId(null);
            }}
            onBackToChildHome={() => {
              setOpenChildExplorer(false);
              setActiveRewardAppId(null);
            }}
            onRequestParentMode={() => setParentGateOpen(true)}
          />
        </div>
        {childQuickNeedUi}
        {parentGateModal}
      </main>
    );
  }

  if (activeSession && currentActivity) {
    return (
      <main className="app-shell">
        {activeSession.mode === 'parent' ? (
          <header className="app-header">
            <div className="topbar__brand">
              <img
                src={APP_ILLUSTRATIONS.mascot}
                alt="Linh vật App Cầu Vồng"
                className="brand-mascot"
              />
              <div className="topbar__title">
                <h1>App Cầu Vồng</h1>
                <p>Cùng bé khôn lớn mỗi ngày</p>
              </div>
            </div>
            <div className="topbar__actions">
              <Button variant="danger" className="sos-header-btn" onClick={() => setSosOpen(true)}>
                <ShieldAlert size={15} aria-hidden="true" />
                SOS khẩn cấp
              </Button>
              <Badge tone="warning">
                <PlayfulSticker name="star" size={16} />
                {state.stars} sao
              </Badge>
              <Button variant="secondary" onClick={handleResetDemo}>
                <RotateCcw size={14} aria-hidden="true" />
                Reset
              </Button>
            </div>
          </header>
        ) : null}

        <ActivitySession
          key={activeSession.sessionId}
          activity={currentActivity}
          sessionId={activeSession.sessionId}
          source={activeSession.source}
          mode={activeSession.mode}
          taskId={activeSession.taskId}
          initialSnapshot={activeSession.initialSnapshot}
          externalQuickCommand={activeSession.mode === 'child' ? activityQuickCommand : null}
          onSnapshotChange={activeSession.mode === 'child' ? handleSnapshotChange : undefined}
          onFinishChildSession={handleFinishChildSession}
          onRequestParentMode={() => setParentGateOpen(true)}
          onSaveLog={handleSaveActivityLog}
          onExit={() => {
            latestSnapshotRef.current = null;
            setActiveSession(null);
          }}
          onOpenProgress={() => {
            latestSnapshotRef.current = null;
            setActiveSession(null);
            setState((prev) => ({ ...prev, activeMode: 'parent', step: 4 }));
          }}
        />
        {activeSession.mode === 'child' ? childQuickNeedUi : null}
        <SosSafeModal
          open={sosOpen}
          customNote={activeSosCustomNote}
          onClose={() => setSosOpen(false)}
          onOpenAbcLog={() => {
            setActiveSession(null);
            handleOpenAbcFromSos();
          }}
        />
        {parentGateModal}
      </main>
    );
  }

  if (state.activeMode === 'child' && activeKidGameId) {
    const activeKidGame = getKidGameById(activeKidGameId);
    if (activeKidGame) {
      return (
        <main className="app-shell">
          {kidGamePaused ? (
            <Card className="session-rest-card">
              <h2>Con đang nghỉ một chút</h2>
              <p>Trò chơi đã tạm dừng để con nghỉ ngơi. Sao con kiếm được vẫn được giữ nguyên.</p>
              <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
                <Button onClick={() => setKidGamePaused(false)}>Chơi tiếp</Button>
                <Button
                  variant="secondary"
                  onClick={() => {
                    setKidGamePaused(false);
                    setActiveKidGameId(null);
                  }}
                >
                  Kết thúc trò chơi
                </Button>
              </div>
            </Card>
          ) : null}
          <div style={{ display: kidGamePaused ? 'none' : 'block' }}>
            <KidGameSession
              key={activeKidGame.id}
              game={activeKidGame}
              stars={state.stars}
              onEarnStar={handleEarnKidGameStar}
              onExit={() => {
                setKidGamePaused(false);
                setActiveKidGameId(null);
              }}
            />
          </div>
          {childQuickNeedUi}
          {parentGateModal}
        </main>
      );
    }
  }

  if (state.activeMode === 'child') {
    return (
      <main className="app-shell">
        <ChildHomeView
          initiallyExplore={openChildExplorer}
          onCloseExplorer={() => setOpenChildExplorer(false)}
          todayActivities={childHomeActivities}
          todaySlotSchedule={childTodaySlots}
          isFallbackSuggestions={isFallbackSuggestions}
          pausedSession={state.pausedChildSession}
          stars={state.stars}
          nowNextSection={
            <NowNextChildCard
              muted={state.remindersMuted}
              plan={state.nowNextPlan}
              onUpdatePlan={(nextPlan) =>
                setState((prev) => ({
                  ...prev,
                  nowNextPlan: nextPlan,
                }))
              }
            />
          }
          kidGamesSection={<KidGamesSection onStartGame={(gameId) => setActiveKidGameId(gameId)} />}
          rewardsSection={
            <ChildRewardsSection
              stars={state.stars}
              configs={state.rewardConfigs}
              activeGrants={state.activeRewardGrants}
              onOpenApp={(appId) => {
                unlockSpeechAudio();
                setActiveKidGameId(null);
                setActiveRewardAppId(appId);
              }}
              onRedeemApp={handleRedeemRewardApp}
              onOpenQuickNeed={() => setQuickNeedOpen(true)}
            />
          }
          onStartActivity={(activityId, taskId) =>
            startActivitySession(activityId, 'child-home', taskId, 'child')
          }
          onResumePausedSession={handleResumePausedSession}
          onRequestParentMode={() => setParentGateOpen(true)}
        />
        {childQuickNeedUi}
        {parentGateModal}
      </main>
    );
  }

  if (state.step === 8) {
    return (
      <main className="app-shell">
        <GrandparentProfileView
          profile={state.understandingProfile}
          onBack={() => setParentGateOpen(true)}
        />
        {parentGateModal}
      </main>
    );
  }

  return (
    <>
      {!quickNeedPrintOpen ? (
        <main className="app-shell" key={state.activeShowcaseScenarioId ?? 'family'}>
          <header className="app-header">
            <div className="topbar__brand">
              <img
                src={APP_ILLUSTRATIONS.mascot}
                alt="Linh vật App Cầu Vồng"
                className="brand-mascot"
              />
              <div className="topbar__title">
                <h1>App Cầu Vồng</h1>
                <p>Góc bố mẹ • Cùng bé khôn lớn mỗi ngày</p>
              </div>
            </div>
            <div className="topbar__actions">
              <Button variant="danger" className="sos-header-btn" onClick={() => setSosOpen(true)}>
                <ShieldAlert size={15} aria-hidden="true" />
                SOS khẩn cấp
              </Button>
              <Button variant="secondary" onClick={handleSwitchToChildMode}>
                <Smile size={15} aria-hidden="true" />
                Sang Góc của con
              </Button>
              <Badge tone="warning">
                <PlayfulSticker name="star" size={16} />
                {state.stars} sao
              </Badge>
              <Button variant="secondary" onClick={handleResetDemo}>
                <RotateCcw size={14} aria-hidden="true" />
                Reset
              </Button>
            </div>
          </header>

          <nav className="parent-workspace-bar no-print" aria-label="Công cụ đồng hành gia đình">
            <div className="parent-workspace-bar__group">
              <button
                type="button"
                className={`parent-workspace-tab ${state.step === 7 ? 'parent-workspace-tab--active' : ''}`}
                onClick={() => setState((prev) => ({ ...prev, step: 7 }))}
              >
                <HeartHandshake size={15} aria-hidden="true" />
                Hồ sơ Hiểu Con
              </button>
              <button
                type="button"
                className="parent-workspace-tab"
                onClick={() => setState((prev) => ({ ...prev, step: 8 }))}
              >
                <Eye size={15} aria-hidden="true" />
                Cho ông bà xem
              </button>
              <button
                type="button"
                className={`parent-workspace-tab ${state.step === 6 ? 'parent-workspace-tab--active' : ''}`}
                onClick={() => setState((prev) => ({ ...prev, step: 6 }))}
              >
                <NotebookPen size={15} aria-hidden="true" />
                Nhật ký ABC
              </button>
              <button
                type="button"
                className={`parent-workspace-tab ${state.step === 5 ? 'parent-workspace-tab--active' : ''}`}
                onClick={() => setState((prev) => ({ ...prev, step: 5 }))}
              >
                <Gamepad2 size={15} aria-hidden="true" />
                Quản lý giờ giải trí
              </button>
            </div>
            <button
              type="button"
              className={`parent-workspace-tab parent-workspace-tab--demo ${showcaseOpen ? 'parent-workspace-tab--active' : ''}`}
              onClick={() => setShowcaseOpen((prev) => !prev)}
            >
              <Sparkles size={15} aria-hidden="true" />
              Dữ liệu minh họa
            </button>
          </nav>

          {hasFeedingFocus ? (
            <nav
              className="guided-feeding-bar no-print"
              aria-label="Lộ trình 5 bước can thiệp kén ăn"
            >
              <div className="guided-feeding-bar__title">
                Lộ trình 5 bước dễ hiểu (Bé chỉ ăn cơm/mì, kén rau):
              </div>
              <div className="guided-feeding-bar__steps">
                <button
                  type="button"
                  className={`guided-step-chip ${state.step === 1 ? 'guided-step-chip--active' : 'guided-step-chip--done'}`}
                  onClick={() => setState((prev) => ({ ...prev, step: 1 }))}
                >
                  1. Vấn đề
                </button>
                <button
                  type="button"
                  className={`guided-step-chip ${state.step === 2 ? 'guided-step-chip--active' : state.step === 9 || state.step === 3 || state.step === 4 ? 'guided-step-chip--done' : ''}`}
                  onClick={() => setState((prev) => ({ ...prev, step: 2 }))}
                >
                  2. Học liệu
                </button>
                <button
                  type="button"
                  className={`guided-step-chip ${state.step === 9 ? 'guided-step-chip--active' : state.passedFeedingQuiz ? 'guided-step-chip--done' : ''}`}
                  onClick={() => setState((prev) => ({ ...prev, step: 9 }))}
                >
                  3. Kiểm tra ({state.passedFeedingQuiz ? 'Đã đạt' : 'Bắt buộc'})
                </button>
                <button
                  type="button"
                  disabled={feedingQuizLocked}
                  className={`guided-step-chip ${state.step === 3 ? 'guided-step-chip--active' : feedingQuizLocked ? 'guided-step-chip--locked' : state.step === 4 ? 'guided-step-chip--done' : ''}`}
                  onClick={() => setState((prev) => ({ ...prev, step: 3 }))}
                >
                  {feedingQuizLocked ? <Lock size={13} aria-hidden="true" /> : null}
                  4. Lộ trình &amp; Đánh giá
                </button>
                <button
                  type="button"
                  className={`guided-step-chip ${state.step === 4 ? 'guided-step-chip--active' : ''}`}
                  onClick={() => setState((prev) => ({ ...prev, step: 4 }))}
                >
                  5. Phân tích hiệu quả
                </button>
              </div>
            </nav>
          ) : null}

          {state.activeShowcaseScenarioId ? (
            <div className="showcase-banner" role="status">
              <span>
                <strong>Chế độ Dữ liệu minh họa:</strong> Đang trình diễn tách riêng, dữ liệu thật
                của gia đình vẫn được bảo toàn.
              </span>
              <Button variant="secondary" onClick={handleExitShowcaseScenario}>
                <RotateCcw size={14} aria-hidden="true" />
                Thoát dữ liệu minh họa
              </Button>
            </div>
          ) : null}

          {showcaseOpen ? (
            <div style={{ marginBottom: '1rem' }} className="no-print">
              <DemoShowcasePanel
                activeScenarioId={state.activeShowcaseScenarioId}
                onStartScenario={handleStartShowcaseScenario}
              />
            </div>
          ) : null}

          {state.step === 1 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.35rem' }}>
              <NeedRequestsSection
                requests={state.needRequests}
                onSupport={handleSupportNeed}
                onOpenAbc={handleNeedAbc}
                onDraftResult={handleDraftNeedResult}
              />
              <div className="parent-priority-grid">
                <section aria-label="Lịch hôm nay">
                  <Card>
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        gap: '0.5rem',
                        flexWrap: 'wrap',
                      }}
                    >
                      <h2
                        style={{
                          fontSize: '1.05rem',
                          fontWeight: 800,
                          display: 'flex',
                          alignItems: 'center',
                          gap: '0.45rem',
                        }}
                      >
                        <CalendarDays size={18} color="#0284c7" aria-hidden="true" />
                        Lịch hôm nay ({todayTasks.length})
                      </h2>
                      <Button
                        variant="secondary"
                        onClick={() => setState((prev) => ({ ...prev, step: 3 }))}
                      >
                        Xếp lịch
                      </Button>
                    </div>
                    {todayTasks.length === 0 ? (
                      <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                        Hôm nay chưa có bài nào trong lịch. Bố mẹ có thể vào Lịch tập để thêm bài
                        cho con.
                      </p>
                    ) : (
                      <div className="parent-today-list">
                        {todayTasks.map((task) => (
                          <div key={task.id} className="parent-today-item">
                            <div>
                              <strong style={{ fontSize: '0.9rem' }}>{task.title}</strong>
                              <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                                {task.completed ? 'Đã hoàn thành' : 'Chưa thực hiện'}
                              </div>
                            </div>
                            <Button variant="secondary" onClick={() => handleToggleTask(task.id)}>
                              <Check size={14} aria-hidden="true" />
                              {task.completed ? 'Đã xong' : 'Hoàn thành'}
                            </Button>
                          </div>
                        ))}
                      </div>
                    )}
                  </Card>
                </section>

                <section aria-label="Buổi chờ ghi nhận">
                  <Card>
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        gap: '0.5rem',
                        flexWrap: 'wrap',
                      }}
                    >
                      <h2
                        style={{
                          fontSize: '1.05rem',
                          fontWeight: 800,
                          display: 'flex',
                          alignItems: 'center',
                          gap: '0.45rem',
                        }}
                      >
                        <ClipboardList size={18} color="#d97706" aria-hidden="true" />
                        Buổi chờ ghi nhận ({state.pendingSessions.length})
                      </h2>
                    </div>
                    {state.pendingSessions.length === 0 ? (
                      <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                        Chưa có buổi chơi nào từ Góc của con đang chờ xác nhận.
                      </p>
                    ) : (
                      <div className="parent-today-list">
                        {state.pendingSessions.map((pending) => (
                          <div key={pending.id} className="parent-today-item">
                            <div>
                              <strong style={{ fontSize: '0.9rem' }}>
                                {pending.activityTitle}
                              </strong>
                              <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                                {pending.outcomeStatus === 'stopped-early'
                                  ? `Con nghỉ sớm${pending.stoppedStepLabel ? ` ở bước ${pending.stoppedStepLabel}` : ''}`
                                  : 'Con đã xong lượt chơi'}
                              </div>
                            </div>
                            <Button onClick={() => handleOpenPendingSession(pending)}>
                              Ghi nhận ngay
                            </Button>
                          </div>
                        ))}
                      </div>
                    )}
                  </Card>
                </section>
              </div>

              <ProblemSelector
                selectedProblems={state.selectedProblems}
                selectedFeedingSymptoms={state.feedingSymptoms}
                onToggleFeedingSymptom={handleToggleFeedingSymptom}
                onToggleProblem={handleToggleProblem}
                onChangePriority={handleChangePriority}
                onApplyPreset={handleApplyPreset}
                onNext={() => setState((prev) => ({ ...prev, step: 2 }))}
              />
            </div>
          ) : null}

          {state.step === 2 ? (
            <SolutionsView
              selectedProblemIds={selectedProblemIds}
              viewedMaterialIds={state.viewedMaterialIds}
              onMarkViewed={handleMarkViewed}
              onGoToQuiz={
                hasFeedingFocus ? () => setState((prev) => ({ ...prev, step: 9 })) : undefined
              }
              quizPassed={state.passedFeedingQuiz}
              onBack={() => setState((prev) => ({ ...prev, step: 1 }))}
              onNext={() =>
                setState((prev) => ({
                  ...prev,
                  step: feedingQuizLocked ? 9 : 3,
                }))
              }
            />
          ) : null}

          {state.step === 9 ? (
            <ParentQuizView
              isPassed={state.passedFeedingQuiz}
              onPassQuiz={handlePassFeedingQuiz}
              onQuickDemoUnlock={handleQuickDemoUnlockQuiz}
              onBackToSolutions={() => setState((prev) => ({ ...prev, step: 2 }))}
              onGoToRoadmap={() => setState((prev) => ({ ...prev, step: 3 }))}
            />
          ) : null}

          {state.step === 3 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
              <RoadmapView
                currentWeek={currentWeek}
                selectedProblemIds={selectedProblemIds}
                duration={state.duration}
                tasks={state.tasks}
                stars={state.stars}
                roadmapStartDate={state.roadmapStartDate}
                feedingOutcomes={state.feedingOutcomes}
                onChangeDuration={handleChangeDuration}
                onToggleTask={handleToggleTask}
                onCompleteWeekSample={handleCompleteWeekSample}
                onRecordFeedingOutcome={handleRecordFeedingOutcome}
                onUpdateTask={handleUpdateTask}
                onAddCustomTask={handleAddCustomTask}
                onApplyFeedingPreset={handleApplyFeedingPreset}
                onSeedFeedingSample14Days={handleSeedFeedingSample14Days}
                onScheduleToday={handleScheduleToday}
                onMoveTask={handleMoveRoadmapTask}
                onDeleteTask={handleDeleteRoadmapTask}
                onAdjustWeekPace={handleAdjustWeekPace}
                onBack={() => setState((prev) => ({ ...prev, step: hasFeedingFocus ? 9 : 2 }))}
                onNext={() => setState((prev) => ({ ...prev, step: 4 }))}
              />
              <NowNextParentManager
                plan={state.nowNextPlan}
                activities={ACTIVITIES}
                onChangePlan={(nextPlan) =>
                  setState((prev) => ({ ...prev, nowNextPlan: nextPlan }))
                }
              />
            </div>
          ) : null}

          {state.step === 4 ? (
            <ProgressView
              roadmapStartDate={state.roadmapStartDate}
              selectedProblemIds={selectedProblemIds}
              stars={state.stars}
              completedTasksCount={completedTasksCount}
              totalTasksCount={activeTasks.length}
              tasks={activeTasks}
              feedingOutcomes={state.feedingOutcomes}
              activityLogs={state.activityLogs}
              starTransactions={state.starTransactions}
              abcIncidentsCount={state.abcIncidents.length}
              todayAbcCount={todayAbcCount}
              vocalNotesCount={state.vocalNotes.length}
              confirmedNoIncidentToday={state.confirmedNoIncidentDates.includes(todayDateKey)}
              onBack={() => setState((prev) => ({ ...prev, step: feedingQuizLocked ? 9 : 3 }))}
              onResetDemo={handleResetDemo}
              onOpenJournal={() => setState((prev) => ({ ...prev, step: 6 }))}
              onOpenProfile={() => setState((prev) => ({ ...prev, step: 7 }))}
            />
          ) : null}

          {state.step === 6 ? (
            <ActivityJournalView
              activityLogs={state.activityLogs}
              extraJournalSection={
                <AbcAndVocalJournalSection
                  abcIncidents={state.abcIncidents}
                  vocalNotes={state.vocalNotes}
                  confirmedNoIncidentDates={state.confirmedNoIncidentDates}
                  todayDateKey={todayDateKey}
                  openAbcNonce={openAbcNonce}
                  abcRequest={abcRequest}
                  onConsumeOpenAbcNonce={() => setOpenAbcNonce(0)}
                  onSaveAbc={(record) =>
                    setState((prev) => {
                      const nextAbc = deduplicateRecordSave(prev.abcIncidents, record);
                      return {
                        ...prev,
                        abcIncidents: nextAbc,
                        confirmedNoIncidentDates: reconcileNoIncidentDates(
                          prev.confirmedNoIncidentDates,
                          nextAbc
                        ),
                      };
                    })
                  }
                  onDeleteAbc={(id) =>
                    setState((prev) => ({
                      ...prev,
                      abcIncidents: prev.abcIncidents.filter((item) => item.id !== id),
                    }))
                  }
                  onSaveVocal={(record) =>
                    setState((prev) => ({
                      ...prev,
                      vocalNotes: deduplicateRecordSave(prev.vocalNotes, record),
                    }))
                  }
                  onDeleteVocal={(id) =>
                    setState((prev) => ({
                      ...prev,
                      vocalNotes: prev.vocalNotes.filter((item) => item.id !== id),
                    }))
                  }
                  onToggleNoIncidentDate={handleToggleNoIncidentDate}
                  onPromoteToProfile={handlePromoteToProfile}
                />
              }
              onBackToProgress={() => setState((prev) => ({ ...prev, step: 4 }))}
            />
          ) : null}

          {state.step === 7 ? (
            <section
              aria-label="Hồ sơ Hiểu Con và Hỗ trợ hằng ngày"
              style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}
            >
              <UnderstandingProfileEditor
                profile={state.understandingProfile}
                onChange={(nextProfile) =>
                  setState((prev) => ({ ...prev, understandingProfile: nextProfile }))
                }
                onOpenGrandparentView={() => setState((prev) => ({ ...prev, step: 8 }))}
              />
              <QuickNeedSettingsCard
                priorityIds={state.quickNeedPriorityIds}
                soundEnabled={state.quickNeedSoundEnabled}
                onChangeSettings={(nextSettings) =>
                  setState((prev) => ({
                    ...prev,
                    quickNeedPriorityIds: nextSettings.priorityIds,
                    quickNeedSoundEnabled: nextSettings.soundEnabled,
                  }))
                }
                onOpenPrint={() => setQuickNeedPrintOpen(true)}
              />
            </section>
          ) : null}

          {state.step === 5 ? (
            <ParentRewardsManager
              stars={state.stars}
              configs={state.rewardConfigs}
              activeGrants={state.activeRewardGrants}
              redemptions={state.rewardRedemptions}
              starTransactions={state.starTransactions}
              onSaveConfig={handleSaveRewardConfig}
              onTopUpDemoStars={handleTopUpDemoStars}
            />
          ) : null}

          <SosSafeModal
            open={sosOpen}
            customNote={activeSosCustomNote}
            onClose={() => setSosOpen(false)}
            onOpenAbcLog={handleOpenAbcFromSos}
          />

          {state.step !== 6 ? (
            <nav className="bottom-nav no-print" aria-label="Menu điều hướng chính">
              <div className="bottom-nav__inner">
                {MENU_TABS.map((item) => {
                  const disabled =
                    (item.step === 2 && selectedProblemIds.length === 0) ||
                    (item.step === 3 && feedingQuizLocked);
                  const isActive = state.step === item.step;
                  const isDone =
                    (state.step <= 4 && state.step > item.step) ||
                    (state.step === 9 && item.step <= 2);
                  const Icon = item.icon;

                  return (
                    <button
                      key={item.step}
                      type="button"
                      disabled={disabled}
                      aria-current={isActive ? 'page' : undefined}
                      className={`bottom-nav__item ${isActive ? 'bottom-nav__item--active' : isDone ? 'bottom-nav__item--done' : ''}`}
                      onClick={() => setState((prev) => ({ ...prev, step: item.step }))}
                    >
                      <Icon size={20} aria-hidden="true" />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </nav>
          ) : null}
        </main>
      ) : null}
      <QuickNeedPrintModal open={quickNeedPrintOpen} onClose={() => setQuickNeedPrintOpen(false)} />
    </>
  );
}
