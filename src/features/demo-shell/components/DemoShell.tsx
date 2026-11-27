import { useCallback, useEffect, useRef, useState } from 'react';
import {
  BarChart3,
  BookOpen,
  CalendarDays,
  Check,
  ClipboardCheck,
  ClipboardList,
  Gamepad2,
  RotateCcw,
  Smile,
} from 'lucide-react';
import { APP_ILLUSTRATIONS } from '@/assets/illustrations';
import {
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
import { SolutionsView } from '@/features/solutions';
import {
  adjustTasksForWeekPace,
  DAILY_FIXED_ROUTINES,
  deleteTaskInList,
  generateTimetable,
  getRoadmapStartDate,
  getRoadmapWeek,
  getTodayDayIndex,
  moveTaskInList,
  RoadmapView,
  TIME_SLOTS,
  type ChildResponse,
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
import { Badge, Button, Card, Modal, PlayfulSticker } from '@/components/ui';
import { RoleGate } from './RoleGate';
import { withStorageLock } from '@/services/storageLock';

type DemoStep = 1 | 2 | 3 | 4 | 5 | 6;

interface DemoState {
  activeMode: AppMode | null;
  step: DemoStep;
  selectedProblems: SelectedProblem[];
  viewedMaterialIds: string[];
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

function createInitialState(): DemoState {
  const defaultProblems: SelectedProblem[] = [{ id: 'communication', priority: 'moderate' }];
  return {
    activeMode: null,
    step: 1,
    selectedProblems: defaultProblems,
    viewedMaterialIds: [],
    duration: '1m',
    roadmapStartDate: getRoadmapStartDate(),
    tasks: generateTimetable(['communication'], '1m'),
    stars: 0,
    activityLogs: [],
    pendingSessions: [],
    pausedChildSession: null,
    rewardConfigs: DEFAULT_REWARD_CONFIGS,
    activeRewardGrants: {},
    rewardRedemptions: [],
    starTransactions: [],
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
      parsed.step === 6
        ? parsed.step
        : fallback.step,
    selectedProblems: Array.isArray(parsed.selectedProblems)
      ? parsed.selectedProblems
      : fallback.selectedProblems,
    viewedMaterialIds: Array.isArray(parsed.viewedMaterialIds) ? parsed.viewedMaterialIds : [],
    duration:
      parsed.duration === '1w' || parsed.duration === '1m' || parsed.duration === '2m'
        ? parsed.duration
        : fallback.duration,
    tasks: Array.isArray(parsed.tasks) ? parsed.tasks : fallback.tasks,
    roadmapStartDate,
    stars: typeof parsed.stars === 'number' ? parsed.stars : 0,
    activityLogs: Array.isArray(parsed.activityLogs) ? parsed.activityLogs : [],
    pendingSessions: Array.isArray(parsed.pendingSessions) ? parsed.pendingSessions : [],
    pausedChildSession: parsed.pausedChildSession ?? null,
    rewardConfigs: normalizeRewardConfigs(parsed.rewardConfigs),
    activeRewardGrants: parsed.activeRewardGrants ?? {},
    freeDrawing: parsed.freeDrawing,
    rewardRedemptions: Array.isArray(parsed.rewardRedemptions) ? parsed.rewardRedemptions : [],
    starTransactions: Array.isArray(parsed.starTransactions) ? parsed.starTransactions : [],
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
        completed: existing.completed,
        dayIndex: existing.dayIndex,
        slot: existing.slot,
        durationMinutes: existing.durationMinutes,
      };
    });

    const customTasks = prevTasks.filter(
      (task) => Boolean(task.activityId) && !generatedIds.has(task.id)
    );
    return [...mergedGenerated, ...customTasks];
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
    void redeemRewardAtomically(STORAGE_KEY, appId, undefined, state, (result) => {
      displayState(loadSavedState());
      complete(result);
    }).catch(() => setStorageFailed(true));
  };

  const handleMarkRewardWarningShown = (
    appId: RewardAppId,
    redemptionId: string,
    milestoneSec: number
  ) => {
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
  };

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

  const handleResetDemo = () => {
    setActiveSession(null);
    setActiveRewardAppId(null);
    setActiveKidGameId(null);
    latestSnapshotRef.current = null;
    setState({ ...createInitialState(), activeMode: 'parent' });
  };

  const currentActivity = activeSession ? getActivityById(activeSession.activityId) : undefined;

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
        <EntertainmentAppView
          appId={activeRewardAppId}
          expiresAt={grant?.expiresAt}
          totalDurationMs={totalMs}
          warningMilestonesSeconds={
            grant?.warningMilestonesSeconds ?? appConfig.warningMilestonesSeconds
          }
          warningMode={grant?.warningMode ?? appConfig.warningMode}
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
        {parentGateModal}
      </main>
    );
  }

  if (state.activeMode === 'child' && activeKidGameId) {
    const activeKidGame = getKidGameById(activeKidGameId);
    if (activeKidGame) {
      return (
        <main className="app-shell">
          <KidGameSession
            key={activeKidGame.id}
            game={activeKidGame}
            stars={state.stars}
            onEarnStar={handleEarnKidGameStar}
            onExit={() => setActiveKidGameId(null)}
          />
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
          kidGamesSection={<KidGamesSection onStartGame={(gameId) => setActiveKidGameId(gameId)} />}
          rewardsSection={
            <ChildRewardsSection
              stars={state.stars}
              configs={state.rewardConfigs}
              activeGrants={state.activeRewardGrants}
              onOpenApp={(appId) => {
                setActiveKidGameId(null);
                setActiveRewardAppId(appId);
              }}
              onRedeemApp={handleRedeemRewardApp}
            />
          }
          onStartActivity={(activityId, taskId) =>
            startActivitySession(activityId, 'child-home', taskId, 'child')
          }
          onResumePausedSession={handleResumePausedSession}
          onRequestParentMode={() => setParentGateOpen(true)}
        />
        {parentGateModal}
      </main>
    );
  }

  return (
    <main className="app-shell">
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
          <Button
            variant={state.step === 5 ? 'primary' : 'secondary'}
            onClick={() => setState((prev) => ({ ...prev, step: 5 }))}
          >
            <Gamepad2 size={15} aria-hidden="true" />
            Quản lý giờ giải trí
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

      {state.step === 1 ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.35rem' }}>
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
                    Hôm nay chưa có bài nào trong lịch. Bố mẹ có thể vào Lịch tập để thêm bài cho
                    con.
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
                          <strong style={{ fontSize: '0.9rem' }}>{pending.activityTitle}</strong>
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
          onBack={() => setState((prev) => ({ ...prev, step: 1 }))}
          onNext={() => setState((prev) => ({ ...prev, step: 3 }))}
        />
      ) : null}

      {state.step === 3 ? (
        <RoadmapView
          currentWeek={currentWeek}
          selectedProblemIds={selectedProblemIds}
          duration={state.duration}
          tasks={state.tasks}
          stars={state.stars}
          onChangeDuration={handleChangeDuration}
          onToggleTask={handleToggleTask}
          onCompleteWeekSample={handleCompleteWeekSample}
          onScheduleToday={handleScheduleToday}
          onMoveTask={handleMoveRoadmapTask}
          onDeleteTask={handleDeleteRoadmapTask}
          onAdjustWeekPace={handleAdjustWeekPace}
          onBack={() => setState((prev) => ({ ...prev, step: 2 }))}
          onNext={() => setState((prev) => ({ ...prev, step: 4 }))}
        />
      ) : null}

      {state.step === 4 ? (
        <ProgressView
          roadmapStartDate={state.roadmapStartDate}
          selectedProblemIds={selectedProblemIds}
          stars={state.stars}
          completedTasksCount={completedTasksCount}
          totalTasksCount={activeTasks.length}
          tasks={activeTasks}
          activityLogs={state.activityLogs}
          starTransactions={state.starTransactions}
          onBack={() => setState((prev) => ({ ...prev, step: 3 }))}
          onResetDemo={handleResetDemo}
          onOpenJournal={() => setState((prev) => ({ ...prev, step: 6 }))}
        />
      ) : null}

      {state.step === 6 ? (
        <ActivityJournalView
          activityLogs={state.activityLogs}
          onBackToProgress={() => setState((prev) => ({ ...prev, step: 4 }))}
        />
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

      <nav className="bottom-nav" aria-label="Menu điều hướng chính">
        <div className="bottom-nav__inner">
          {MENU_TABS.map((item) => {
            const disabled = item.step > 1 && selectedProblemIds.length === 0;
            const isActive = state.step === item.step || (item.step === 4 && state.step === 6);
            const isDone = state.step <= 4 && state.step > item.step;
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
    </main>
  );
}
