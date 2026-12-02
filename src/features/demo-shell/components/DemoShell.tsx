import { useCallback, useEffect, useRef, useState } from 'react';
import { MessageSquarePlus, RotateCcw, ShieldAlert } from 'lucide-react';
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
  AssessmentFlow,
  getGoalDefinitionById,
  getRecommendedActivityIds,
  type AssessmentCompletionPayload,
  type ProblemId,
} from '@/features/assessment';
import { SolutionsView } from '@/features/solutions';
import {
  adjustTasksForWeekPace,
  applySchedulePreviewPreservingHistory,
  DAILY_FIXED_ROUTINES,
  deleteTaskInList,
  generatePersonalizedSchedule,
  generateSevenDayPreviewSchedule,
  generateTimetable,
  getRoadmapWeek,
  getTodayDayIndex,
  moveTaskInList,
  RoadmapView,
  SchedulePreview,
  TIME_SLOTS,
  type ChildResponse,
  type RoadmapDuration,
  type TimeSlot,
  type TimetableTask,
} from '@/features/roadmap';
import { BehaviorObservationForm, ProgressView } from '@/features/progress';
import type { BehaviorObservation } from '@/types/care';
import {
  ChildRewardsSection,
  EntertainmentAppView,
  ParentRewardsManager,
  redeemRewardAtomically,
  RewardGrantsReminder,
  type DrawingStroke,
  type RewardAppConfig,
  type RewardAppId,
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
  QuickNeedOverlay,
  QuickNeedPrintModal,
  QuickNeedSettingsCard,
  type NeedRequest,
  type QuickNeedCardId,
} from '@/features/quick-need';
import { NowNextChildCard, NowNextParentManager, NowNextReminder } from '@/features/now-next';
import { stopVietnameseSpeech, unlockSpeechAudio } from '@/utils/vietnameseSpeech';
import { Badge, Button, Card, ImeInput, Modal, PlayfulSticker } from '@/components/ui';
import { ParentMobileShell } from './ParentMobileShell';
import { ParentTodayView } from './ParentTodayView';
import { RoleGate } from './RoleGate';
import { useFamilyState } from '../hooks/useFamilyState';
import {
  FAMILY_STATE_STORAGE_KEY,
  confirmActivityLogInState,
  createDefaultOnboardingState,
  createInitialFamilyState,
} from '../services/familyStateStorage';
import type { OnboardingState } from '@/types/care';
import type { ParentTab } from '../types/familyState.types';

interface ActiveSessionState {
  activityId: string;
  sessionId: string;
  source: ActivitySource;
  mode: AppMode;
  taskId?: string;
  goalId?: string;
  goalVersion?: number;
  initialSnapshot?: InProgressSessionSnapshot;
}

const STORAGE_KEY = FAMILY_STATE_STORAGE_KEY;

export function DemoShell() {
  const { state, setState, refreshFromStorage, storageFailed, setStorageFailed } = useFamilyState();
  const [openChildExplorer, setOpenChildExplorer] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [settingsView, setSettingsView] = useState<'main' | 'rewards'>('main');
  const [nowNextModalOpen, setNowNextModalOpen] = useState(false);
  const [observationModalOpen, setObservationModalOpen] = useState(false);
  const [isReassessing, setIsReassessing] = useState(false);
  const [reassessDraft, setReassessDraft] = useState<OnboardingState | null>(null);
  const pendingPreviewTasksRef = useRef<TimetableTask[] | null>(null);
  const [activeSession, setActiveSession] = useState<ActiveSessionState | null>(null);
  const [activeRewardAppId, setActiveRewardAppId] = useState<RewardAppId | null>(null);
  const [activeKidGameId, setActiveKidGameId] = useState<string | null>(null);
  const [parentGateOpen, setParentGateOpen] = useState(false);
  const [sosOpen, setSosOpen] = useState(false);
  const [quickNeedOpen, setQuickNeedOpen] = useState(false);
  const [quickNeedPrintOpen, setQuickNeedPrintOpen] = useState(false);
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

  const selectedProblemIds = state.selectedProblems.map((p) => p.id);
  const activeTasks = state.tasks.filter(
    (t) => selectedProblemIds.includes(t.problemId) || Boolean(t.activityId) || Boolean(t.isCustom)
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

  const goalActivityIds = state.selectedGoals.flatMap(
    (g) => getGoalDefinitionById(g.goalId)?.activityIds ?? []
  );
  const registryActivityIds = getRecommendedActivityIds(selectedProblemIds);
  const recommendedActivityIds = Array.from(new Set([...goalActivityIds, ...registryActivityIds]));

  const isFallbackSuggestions = scheduledTodayActivities.length === 0;
  const childHomeActivities = isFallbackSuggestions
    ? recommendedActivityIds
        .slice(0, 3)
        .map((id) => getActivityById(id))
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
    const matchingTask = taskId ? state.tasks.find((t) => t.id === taskId) : undefined;
    const goalId = matchingTask?.goalId ?? activity.goalId;
    const goalVersion = matchingTask?.goalVersion ?? activity.goalVersion;
    const mode = modeOverride ?? state.activeMode ?? 'parent';
    const sessionId = `sess-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    latestSnapshotRef.current = null;
    setActiveRewardAppId(null);
    setActiveKidGameId(null);
    setActiveSession({
      activityId,
      sessionId,
      source,
      mode,
      taskId,
      goalId,
      goalVersion,
    });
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
      mode: snapshot.mode,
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
      arrangedStepIds: pending.arrangedStepIds,
      screenSequenceCompleted: pending.screenSequenceCompleted,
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
      parentTab: 'today',
      pausedChildSession: shouldPause ? snapshot : prev.pausedChildSession,
    }));
  };

  const handleSwitchToChildMode = () => {
    setOpenChildExplorer(false);
    setSettingsOpen(false);
    setSettingsView('main');
    setNowNextModalOpen(false);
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
    setState((prev) => confirmActivityLogInState(prev, log));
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
      durationMinutes: activity.recommendedMinutes ?? 10,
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

  const handleMarkViewed = (materialId: string) => {
    setState((prev) => {
      if (prev.viewedMaterialIds.includes(materialId)) {
        return prev;
      }
      return { ...prev, viewedMaterialIds: [...prev.viewedMaterialIds, materialId] };
    });
  };

  const handleChangeDuration = (duration: RoadmapDuration) => {
    setState((prev) => {
      const merged = mergeTimetableWithExisting(
        prev.tasks,
        prev.selectedProblems.map((p) => p.id),
        duration
      );
      const mergedIds = new Set(merged.map((t) => t.id));
      const preservedCustom = prev.tasks.filter((t) => t.isCustom && !mergedIds.has(t.id));
      return {
        ...prev,
        duration,
        tasks: [...preservedCustom, ...merged],
      };
    });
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
      refreshFromStorage();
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

  const handleResetFamilyData = () => {
    setSosOpen(false);
    setQuickNeedOpen(false);
    setSettingsOpen(false);
    setSettingsView('main');
    setNowNextModalOpen(false);
    setKidGamePaused(false);
    setRewardPaused(false);
    setActiveSession(null);
    setActiveRewardAppId(null);
    setActiveKidGameId(null);
    latestSnapshotRef.current = null;
    setState({ ...createInitialFamilyState(), activeMode: 'parent', parentTab: 'today' });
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

  const handleDraftNeedResult = (id: string, result: string) => {
    setState((prev) => ({
      ...prev,
      needRequests: prev.needRequests.map((request) =>
        request.id === id && !request.supportedAt ? { ...request, result } : request
      ),
    }));
  };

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

  const setParentTab = (tab: ParentTab) => {
    setIsReassessing(false);
    setReassessDraft(null);
    setState((prev) => ({ ...prev, parentTab: tab }));
  };

  const handleAddBehaviorObservation = (observation: BehaviorObservation) => {
    setState((prev) => ({
      ...prev,
      behaviorObservations: [observation, ...prev.behaviorObservations],
    }));
  };

  const handleStartReassessment = () => {
    const latestSnapshot = state.assessmentHistory[state.assessmentHistory.length - 1];
    const base = createDefaultOnboardingState();
    setReassessDraft({
      ...base,
      step: 'profile',
      completed: false,
      profileDraft: state.childProfile,
      draftCapabilities: latestSnapshot?.capabilities ?? base.draftCapabilities,
      draftSelectedGoalIds: state.selectedGoals.map((g) => g.goalId),
    });
    setIsReassessing(true);
  };

  const handleCompleteAssessment = (payload: AssessmentCompletionPayload) => {
    const previewTasks =
      pendingPreviewTasksRef.current ??
      generateSevenDayPreviewSchedule({
        goals: payload.goalDefinitions,
        preferredSlots: payload.childProfile.preferredSlots,
        weekNumber: currentWeek,
      });
    pendingPreviewTasksRef.current = null;
    const wasReassessing = isReassessing;
    setIsReassessing(false);
    setReassessDraft(null);

    setState((prev) => {
      const nextProblems = payload.selectedProblemIds.map((id) => ({
        id,
        priority: prev.selectedProblems.find((p) => p.id === id)?.priority ?? ('moderate' as const),
      }));
      const fullPersonalized = generatePersonalizedSchedule({
        goals: payload.goalDefinitions,
        selectedProblemIds: payload.selectedProblemIds,
        preferredSlots: payload.childProfile.preferredSlots,
        duration: prev.duration,
        favoriteNote: payload.childProfile.favoriteNote,
        childName: payload.childProfile.name,
      });
      const previewIds = new Set(previewTasks.map((t) => t.id));
      const mergedIncoming = [
        ...previewTasks,
        ...fullPersonalized.filter(
          (t) =>
            !previewIds.has(t.id) &&
            !(t.weekNumber === currentWeek && t.id.startsWith(`preview-w${currentWeek}-`))
        ),
      ];
      const nextTasks = wasReassessing
        ? applySchedulePreviewPreservingHistory(
            prev.tasks,
            mergedIncoming,
            getRoadmapWeek(prev.roadmapStartDate),
            getTodayDayIndex()
          )
        : mergedIncoming;

      return {
        ...prev,
        childProfile: payload.childProfile,
        assessmentHistory: [...prev.assessmentHistory, payload.snapshot],
        selectedGoals: payload.selectedGoals,
        selectedProblems: nextProblems,
        tasks: nextTasks,
        parentTab: 'today',
        onboardingState: {
          ...prev.onboardingState,
          step: 'completed',
          completed: true,
          profileDraft: payload.childProfile,
          updatedAt: new Date().toISOString(),
        },
      };
    });
  };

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
      <p style={{ fontSize: '0.96rem', color: 'var(--text-secondary)' }}>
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
        <RoleGate
          onSelectMode={(mode) =>
            setState((prev) => ({
              ...prev,
              activeMode: mode,
              parentTab: 'today',
            }))
          }
        />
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
    const activeGoalDef = activeSession.goalId
      ? getGoalDefinitionById(activeSession.goalId)
      : undefined;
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
          goalId={activeSession.goalId}
          goalVersion={activeSession.goalVersion}
          difficultyLabel={activeGoalDef?.difficultyLabel}
          usualSupportCondition={activeGoalDef?.usualSupportCondition}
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
            setState((prev) => ({ ...prev, activeMode: 'parent', parentTab: 'progress' }));
          }}
        />
        {activeSession.mode === 'child' ? childQuickNeedUi : null}
        <SosSafeModal open={sosOpen} onClose={() => setSosOpen(false)} />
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
          recommendedActivityIds={recommendedActivityIds}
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

  const showOnboardingOrReassess = !state.onboardingState.completed || isReassessing;

  const latestSnapshot = state.assessmentHistory[state.assessmentHistory.length - 1];
  const observedSymptoms =
    latestSnapshot?.observedSymptoms && latestSnapshot.observedSymptoms.length > 0
      ? latestSnapshot.observedSymptoms
      : state.onboardingState.draftObservedSymptoms;

  return (
    <>
      {!quickNeedPrintOpen ? (
        <ParentMobileShell
          stars={state.stars}
          childName={state.childProfile.name}
          activeTab={state.parentTab}
          hideBottomNav={showOnboardingOrReassess}
          onSelectTab={setParentTab}
          onSwitchToChild={handleSwitchToChildMode}
          onOpenSos={() => setSosOpen(true)}
          onOpenSettings={() => {
            setSettingsView('main');
            setSettingsOpen(true);
          }}
        >
          {showOnboardingOrReassess ? (
            <AssessmentFlow
              mode={isReassessing ? 'reassess' : 'initial'}
              onboardingState={
                isReassessing && reassessDraft ? reassessDraft : state.onboardingState
              }
              onUpdateOnboarding={(nextDraft) => {
                if (isReassessing) {
                  setReassessDraft(nextDraft);
                } else {
                  setState((prev) => ({ ...prev, onboardingState: nextDraft }));
                }
              }}
              onCancelReassess={
                isReassessing
                  ? () => {
                      setIsReassessing(false);
                      setReassessDraft(null);
                    }
                  : undefined
              }
              renderScheduleStep={({
                selectedGoals,
                preferredSlots,
                onBack,
                onConfirmSchedule,
              }) => {
                const proposed = generateSevenDayPreviewSchedule({
                  goals: selectedGoals,
                  preferredSlots,
                  weekNumber: currentWeek,
                });
                return (
                  <SchedulePreview
                    initialTasks={proposed}
                    preferredSlots={preferredSlots}
                    onCancel={onBack}
                    onApply={(editedTasks) => {
                      pendingPreviewTasksRef.current = editedTasks;
                      onConfirmSchedule();
                    }}
                  />
                );
              }}
              onComplete={handleCompleteAssessment}
            />
          ) : null}

          {!showOnboardingOrReassess && state.parentTab === 'today' ? (
            <ParentTodayView
              childName={state.childProfile.name}
              favoriteNote={state.childProfile.favoriteNote}
              needRequests={state.needRequests}
              onSupportNeed={handleSupportNeed}
              onDraftNeedResult={handleDraftNeedResult}
              pausedChildSession={state.pausedChildSession}
              onResumePausedSession={handleResumePausedSession}
              pendingSessions={state.pendingSessions}
              onOpenPendingSession={handleOpenPendingSession}
              todayTasks={todayTasks}
              activityLogs={state.activityLogs}
              onStartActivity={(activityId, taskId) =>
                startActivitySession(activityId, 'roadmap', taskId, 'parent')
              }
              onSaveTaskEvaluation={handleSaveActivityLog}
              onToggleTask={handleToggleTask}
              onOpenSchedule={() => setParentTab('schedule')}
              onOpenMaterials={() => setParentTab('materials')}
              onSwitchToChild={handleSwitchToChildMode}
              onOpenObservation={() => setObservationModalOpen(true)}
            />
          ) : null}

          {!showOnboardingOrReassess && state.parentTab === 'materials' ? (
            <SolutionsView
              selectedProblemIds={selectedProblemIds}
              observedSymptoms={observedSymptoms}
              childName={state.childProfile.name}
              viewedMaterialIds={state.viewedMaterialIds}
              onMarkViewed={handleMarkViewed}
              onStartActivity={(activityId) =>
                startActivitySession(activityId, 'solutions', undefined, 'parent')
              }
              onBack={() => setParentTab('today')}
              onNext={() => setParentTab('schedule')}
            />
          ) : null}

          {!showOnboardingOrReassess && state.parentTab === 'schedule' ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
              <RoadmapView
                currentWeek={currentWeek}
                selectedProblemIds={selectedProblemIds}
                duration={state.duration}
                tasks={state.tasks}
                activityLogs={state.activityLogs}
                stars={state.stars}
                childProfile={state.childProfile}
                selectedGoals={state.selectedGoals}
                onChangeDuration={handleChangeDuration}
                onToggleTask={handleToggleTask}
                onCompleteWeekSample={handleCompleteWeekSample}
                onScheduleToday={handleScheduleToday}
                onMoveTask={handleMoveRoadmapTask}
                onDeleteTask={handleDeleteRoadmapTask}
                onAdjustWeekPace={handleAdjustWeekPace}
                onStartActivity={(activityId, taskId) =>
                  startActivitySession(activityId, 'roadmap', taskId, 'parent')
                }
                onSaveTaskEvaluation={handleSaveActivityLog}
                onAddCustomTask={(customTask) =>
                  setState((prev) => ({ ...prev, tasks: [customTask, ...prev.tasks] }))
                }
                onUpdateTask={(updatedTask) =>
                  setState((prev) => ({
                    ...prev,
                    tasks: prev.tasks.map((t) => (t.id === updatedTask.id ? updatedTask : t)),
                  }))
                }
                onUpdateChildInterests={(favoriteNote) =>
                  setState((prev) => ({
                    ...prev,
                    childProfile: { ...prev.childProfile, favoriteNote },
                  }))
                }
                onTogglePreferredSlot={(slot) =>
                  setState((prev) => {
                    const current = prev.childProfile.preferredSlots;
                    const exists = current.includes(slot);
                    const nextSlots = exists
                      ? current.length > 1
                        ? current.filter((s) => s !== slot)
                        : current
                      : [...current, slot];
                    return {
                      ...prev,
                      childProfile: { ...prev.childProfile, preferredSlots: nextSlots },
                    };
                  })
                }
                onChangeSelectedGoals={(nextGoals) =>
                  setState((prev) => {
                    const existingProblemIds = new Set(prev.selectedProblems.map((p) => p.id));
                    const addedProblems = nextGoals
                      .map((g) => g.problemId)
                      .filter((id) => !existingProblemIds.has(id));
                    const uniqueAdded = Array.from(new Set(addedProblems)).map((id) => ({
                      id,
                      priority: 'moderate' as const,
                    }));
                    const nextProblems = [...prev.selectedProblems, ...uniqueAdded];
                    const prevPriorityKey = prev.selectedGoals
                      .filter((g) => g.isPriority)
                      .map((g) => g.goalId)
                      .join(',');
                    const nextPriorityKey = nextGoals
                      .filter((g) => g.isPriority)
                      .map((g) => g.goalId)
                      .join(',');
                    if (prevPriorityKey === nextPriorityKey) {
                      return {
                        ...prev,
                        selectedGoals: nextGoals,
                        selectedProblems: nextProblems,
                      };
                    }
                    const prioritySelected = nextGoals.filter((g) => g.isPriority);
                    const sourceGoals = prioritySelected.length > 0 ? prioritySelected : nextGoals;
                    const goalDefs = sourceGoals
                      .map((g) => getGoalDefinitionById(g.goalId))
                      .filter((item): item is NonNullable<typeof item> => Boolean(item));
                    const suggested = generatePersonalizedSchedule({
                      goals: goalDefs,
                      selectedProblemIds: nextProblems.map((p) => p.id),
                      preferredSlots: prev.childProfile.preferredSlots,
                      duration: prev.duration,
                      favoriteNote: prev.childProfile.favoriteNote,
                      childName: prev.childProfile.name,
                    });
                    const preserved = prev.tasks.filter((t) => t.completed || t.isCustom);
                    const preservedIds = new Set(preserved.map((t) => t.id));
                    return {
                      ...prev,
                      selectedGoals: nextGoals,
                      selectedProblems: nextProblems,
                      tasks: [...preserved, ...suggested.filter((t) => !preservedIds.has(t.id))],
                    };
                  })
                }
                onRegeneratePersonalizedSchedule={() =>
                  setState((prev) => {
                    const prioritySelected = prev.selectedGoals.filter((g) => g.isPriority);
                    const sourceGoals =
                      prioritySelected.length > 0 ? prioritySelected : prev.selectedGoals;
                    const goalDefs = sourceGoals
                      .map((g) => getGoalDefinitionById(g.goalId))
                      .filter((item): item is NonNullable<typeof item> => Boolean(item));
                    const suggested = generatePersonalizedSchedule({
                      goals: goalDefs,
                      selectedProblemIds: prev.selectedProblems.map((p) => p.id),
                      preferredSlots: prev.childProfile.preferredSlots,
                      duration: prev.duration,
                      favoriteNote: prev.childProfile.favoriteNote,
                      childName: prev.childProfile.name,
                    });
                    const preserved = prev.tasks.filter((t) => t.completed || t.isCustom);
                    const preservedIds = new Set(preserved.map((t) => t.id));
                    return {
                      ...prev,
                      tasks: [...preserved, ...suggested.filter((t) => !preservedIds.has(t.id))],
                    };
                  })
                }
                onReassess={handleStartReassessment}
                onOpenNowNext={() => setNowNextModalOpen(true)}
                isNowNextOpen={nowNextModalOpen}
                onBack={() => setParentTab('materials')}
                onNext={() => setParentTab('progress')}
              />
            </div>
          ) : null}

          {!showOnboardingOrReassess && state.parentTab === 'progress' ? (
            <ProgressView
              roadmapStartDate={state.roadmapStartDate}
              selectedProblemIds={selectedProblemIds}
              stars={state.stars}
              completedTasksCount={completedTasksCount}
              totalTasksCount={activeTasks.length}
              tasks={activeTasks}
              activityLogs={state.activityLogs.filter((l) => !l.id.startsWith('demo-stage-w'))}
              starTransactions={state.starTransactions}
              behaviorObservations={state.behaviorObservations.filter(
                (o) => o.id !== 'demo-obs-w1' && o.id !== 'demo-obs-w4'
              )}
              onAddBehaviorObservation={handleAddBehaviorObservation}
              onUpdateActivityLog={handleSaveActivityLog}
              onBack={() => setParentTab('schedule')}
              onReassess={handleStartReassessment}
              onResetDemo={handleResetFamilyData}
            />
          ) : null}

          <SosSafeModal open={sosOpen} onClose={() => setSosOpen(false)} />
        </ParentMobileShell>
      ) : null}

      <Modal
        isOpen={settingsOpen}
        title={settingsView === 'rewards' ? 'Quản lý giờ giải trí' : 'Cài đặt phụ huynh & Giải trí'}
        onClose={() => {
          setSettingsOpen(false);
          setSettingsView('main');
        }}
      >
        <div className="mobile-stack">
          {settingsView === 'main' ? (
            <Card>
              <h3 style={{ fontSize: '1rem', fontWeight: 800 }}>Thông tin ban đầu của bé</h3>
              <div className="settings-profile-grid">
                <label className="activity-log-field">
                  <span className="activity-log-field__label">Tên gọi của con</span>
                  <ImeInput
                    type="text"
                    className="activity-note-input"
                    value={state.childProfile.name}
                    onValueChange={(nextName) =>
                      setState((prev) => ({
                        ...prev,
                        childProfile: { ...prev.childProfile, name: nextName },
                      }))
                    }
                  />
                </label>
                <label className="activity-log-field">
                  <span className="activity-log-field__label">Người đồng hành chính</span>
                  <ImeInput
                    type="text"
                    className="activity-note-input"
                    value={state.childProfile.companionName}
                    onValueChange={(nextCompanion) =>
                      setState((prev) => ({
                        ...prev,
                        childProfile: { ...prev.childProfile, companionName: nextCompanion },
                      }))
                    }
                  />
                </label>
              </div>
            </Card>
          ) : null}

          <ParentRewardsManager
            stars={state.stars}
            configs={state.rewardConfigs}
            activeGrants={state.activeRewardGrants}
            redemptions={state.rewardRedemptions}
            starTransactions={state.starTransactions}
            onSaveConfig={handleSaveRewardConfig}
            onTopUpDemoStars={handleTopUpDemoStars}
            displayMode={settingsView === 'rewards' ? 'configurator' : 'compact'}
            onOpenConfigurator={() => setSettingsView('rewards')}
            onBackFromConfigurator={() => setSettingsView('main')}
          />

          {settingsView === 'main' ? (
            <>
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
                onOpenPrint={() => {
                  setSettingsOpen(false);
                  setSettingsView('main');
                  setQuickNeedPrintOpen(true);
                }}
              />
              <Card>
                <div className="mobile-card-actions">
                  <Button variant="secondary" onClick={handleResetFamilyData}>
                    <RotateCcw size={15} aria-hidden="true" />
                    Đặt lại dữ liệu ban đầu
                  </Button>
                </div>
              </Card>
            </>
          ) : null}
        </div>
      </Modal>

      <Modal
        isOpen={observationModalOpen}
        title="Ghi nhận quan sát hành vi / sinh hoạt"
        onClose={() => setObservationModalOpen(false)}
      >
        <BehaviorObservationForm
          embedded
          onSave={(obs) => {
            handleAddBehaviorObservation(obs);
            setObservationModalOpen(false);
          }}
          onCancel={() => setObservationModalOpen(false)}
        />
      </Modal>

      <QuickNeedPrintModal open={quickNeedPrintOpen} onClose={() => setQuickNeedPrintOpen(false)} />

      <Modal
        isOpen={nowNextModalOpen}
        title="Chuyển hoạt động: Bây giờ → Tiếp theo"
        onClose={() => setNowNextModalOpen(false)}
      >
        <NowNextParentManager
          plan={state.nowNextPlan}
          activities={ACTIVITIES}
          onChangePlan={(nextPlan) => setState((prev) => ({ ...prev, nowNextPlan: nextPlan }))}
        />
      </Modal>
    </>
  );
}
