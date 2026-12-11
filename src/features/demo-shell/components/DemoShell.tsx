import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Lock, MessageSquarePlus, ShieldAlert } from 'lucide-react';
import { APP_ILLUSTRATIONS } from '@/assets/illustrations';
import {
  ActivitySession,
  ChildHomeView,
  getActivityById,
  getActivityForTask,
  getActivityPracticeInstruction,
  type ActivityDefinition,
  type ActivitySessionLog,
  type ActivitySource,
  type AppMode,
  type InProgressSessionSnapshot,
  type PendingActivitySession,
} from '@/features/activities';
import {
  getGoalDefinitionById,
  getRecommendedActivityIds,
  type ProblemId,
} from '@/features/assessment';
import {
  DemoAccountView,
  MobileWelcomeFlow,
  calculateChildAgeFromBirthDate,
  findAccountById,
  getWorkspaceFromSession,
  readDemoSession,
  type AuthenticatedPayload,
  type DemoAccountId,
  type DemoSession,
  type GuestDraftResolutionMode,
  type WorkspaceTransferSummary,
} from '@/features/auth';
import { deduplicateRecordSave, type DailyCheckIn } from '@/features/family-records';
import {
  ChildProfileEditor,
  PersonalizationPrompt,
  UnderstandChildView,
  areCapabilitiesComplete,
  disablePrompt,
  getJourneyReadiness,
  markPromptShownInSession,
  readPromptShownInSession,
  shouldShowPersonalizationPrompt,
  snoozePrompt72h,
  type PersonalizationPromptTrigger,
} from '@/features/parent-onboarding';
import {
  clearStudyLesson,
  SolutionsView,
  toggleSavedLessonIds,
  UNIFIED_LESSONS,
  useStudyLessonId,
  type SolutionsRoadmapPayload,
} from '@/features/solutions';
import {
  LearningPathEntryCard,
  LearningPathPage,
  buildLearningPathTree,
} from '@/features/learning-path';
import { SocialStoriesLibrary, markSocialStoryCompleted } from '@/features/social-stories';
import {
  DEMO_PARENT_ACCOUNTS,
  DEMO_SESSION_STORAGE_KEY,
  FAMILY_TRANSFER_JOURNAL_KEY,
  GUEST_WORKSPACE,
  getFamilyWorkspaceKey,
} from '@/services/familyWorkspace';
import type { JourneyReadinessInput, MaterialFeedbackValue } from '@/types/parentJourney';
import {
  buildTrainingPlanFromSurvey,
  ChildPracticeSchedule,
  DAILY_FIXED_ROUTINES,
  deleteTaskInList,
  getRoadmapWeek,
  getTodayDayIndex,
  PRESET_ROADMAPS,
  RoadmapView,
  SchedulePreview,
  TIME_SLOTS,
  TrainingSetupWizard,
  type SlotTimeWindow,
  type TimeSlot,
  type TimetableTask,
} from '@/features/roadmap';
import { BehaviorObservationForm, ProgressView } from '@/features/progress';
import type { BehaviorObservation, ChildAgeGroup } from '@/types/care';
import {
  ChildRewardsSection,
  EntertainmentAppView,
  RewardGrantsReminder,
  applyRewardRedemptionToState,
  type DrawingStroke,
  type RewardAppConfig,
  type RewardAppId,
} from '@/features/rewards';
import {
  getKidGameById,
  KidGameSession,
  KidGamesSection,
  useCalmAmbientAudio,
  type KidGameRewardPayload,
} from '@/features/kid-games';
import { SosSafeModal } from '@/features/safety-sos';
import {
  QuickNeedOverlay,
  QuickNeedPrintModal,
  type NeedRequest,
  type QuickNeedCardId,
} from '@/features/quick-need';
import { NowNextChildCard, NowNextReminder } from '@/features/now-next';
import { stopVietnameseSpeech, unlockSpeechAudio } from '@/utils/vietnameseSpeech';
import { Badge, Button, Card, ChildGenderProvider, Modal, PlayfulSticker } from '@/components/ui';
import {
  HOME_COMPANION_POPUP_MAX,
  HOME_TOPICS_POPUP_MAX,
  HomePage,
  buildWeeklyParentDashboard,
  markHomeTopicViewed,
  toggleMicroMissionState,
  type ParentMicroMissionId,
} from '@/features/home';
import { ParentMobileShell } from './ParentMobileShell';
import { ParentSettingsView, type SettingsSubPage } from './ParentSettingsView';
import { ParentTodayView } from './ParentTodayView';
import { AgePracticeCatalog, PracticeLevelPrompt, ScheduleAgePractice } from './AgePracticeCards';
import { useFamilyState } from '../hooks/useFamilyState';
import {
  confirmActivityLogInState,
  createInitialFamilyState,
  peekFamilyStateReadOnly,
  resetFamilyWorkspaceAtomically,
} from '../services/familyStateStorage';
import {
  applyParentPlanDraft,
  computePlanSourceFingerprint,
  createParentPlanDraft,
  type ParentPlanDraft,
} from '../services/parentPlan';
import { getParentNavigationMode, normalizeParentTabForMode } from '../services/parentNavigation';
import {
  getAgePracticeTasks,
  getPracticeAssessment,
  getPracticeLevel,
  reviewPracticeSuggestion,
} from '../services/practiceLevel';
import {
  initializeAccountWorkspace,
  readConsistentSessionAndWorkspace,
  signOutDemoAccount,
  summarizeFamilyWorkspace,
  switchDemoAccount,
  transferGuestWorkspace,
} from '../services/workspaceTransfer';
import type { ChildProfile } from '@/types/care';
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
  practiceAgeGroup?: ChildAgeGroup;
}

const EMPTY_SUMMARY: WorkspaceTransferSummary = {
  hasData: false,
  stage: null,
  concernCount: 0,
  materialCount: 0,
  taskCount: 0,
  stars: 0,
  isActivated: false,
};

export function DemoShell() {
  const [session, setSession] = useState<DemoSession | null>(() => readDemoSession());
  const workspace = getWorkspaceFromSession(session);
  const {
    state,
    setState,
    commitState,
    refreshFromStorage,
    saveStatus,
    storageFailed,
    recoveryBlocked,
    setStorageFailed,
  } = useFamilyState(workspace, { mode: 'persistent' });
  const sandboxFamily = useFamilyState(workspace, { mode: 'sandbox' });
  const [childSandboxActive, setChildSandboxActive] = useState(false);
  const [activeOverlay, setActiveOverlay] = useState<
    'understand' | 'account' | 'plan-preview' | 'profile-editor' | 'learning-path' | null
  >(() => {
    const initialHasProfile =
      Boolean(state.profileSavedAt) ||
      (state.parentJourney.legacyActivated && state.onboardingState.completed);
    return session !== null && !initialHasProfile ? 'profile-editor' : null;
  });
  const [scheduleSubTab, setScheduleSubTab] = useState<'today' | 'week' | 'progress'>(() => {
    if (state.parentTab === 'progress') {
      return 'progress';
    }
    if (state.parentTab === 'schedule') {
      return 'week';
    }
    return 'today';
  });
  const [isPreviewingHome, setIsPreviewingHome] = useState(false);
  const [materialsSubTab, setMaterialsSubTab] = useState<'lessons' | 'stories'>('lessons');
  const [materialFilterRequest, setMaterialFilterRequest] = useState<'all' | ProblemId>('all');
  const [promptOpen, setPromptOpen] = useState(false);
  const [dismissedPracticeNotice, setDismissedPracticeNotice] = useState<string | null>(null);
  const [planDraft, setPlanDraft] = useState<ParentPlanDraft | null>(null);
  const [planEditedTasks, setPlanEditedTasks] = useState<TimetableTask[] | null>(null);
  const [planDraftVersion, setPlanDraftVersion] = useState(0);
  const [planError, setPlanError] = useState<string | null>(null);
  const [planCommitBusy, setPlanCommitBusy] = useState(false);
  const [pendingPlanReturn, setPendingPlanReturn] = useState(false);
  const planCommitLockRef = useRef(false);
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [, setAccountSummaryNonce] = useState(0);
  const [openChildExplorer, setOpenChildExplorer] = useState(false);
  const [observationModalOpen, setObservationModalOpen] = useState(false);
  const [isConfiguringTraining, setIsConfiguringTraining] = useState(false);
  const [trainingHintProblems, setTrainingHintProblems] = useState<ProblemId[]>([]);
  const [activeSession, setActiveSession] = useState<ActiveSessionState | null>(null);
  const [activeRewardAppId, setActiveRewardAppId] = useState<RewardAppId | null>(null);
  const [activeKidGameId, setActiveKidGameId] = useState<string | null>(null);
  const [childAmbientSoundEnabled, setChildAmbientSoundEnabled] = useState(true);
  const [parentGateOpen, setParentGateOpen] = useState(false);
  const [sosOpen, setSosOpen] = useState(false);
  const [settingsSubPage, setSettingsSubPage] = useState<SettingsSubPage>('main');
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

  const navigationMode = getParentNavigationMode(state.parentJourney);
  const studyLessonId = useStudyLessonId();
  const effectiveParentTab = normalizeParentTabForMode(
    studyLessonId !== null ? 'materials' : state.parentTab,
    navigationMode
  );
  const journeyReadiness = getJourneyReadiness({
    journey: state.parentJourney,
    onboarding: state.onboardingState,
  });
  const childProfileDisplayName = (
    state.childProfile.name || state.onboardingState.profileDraft.name
  ).trim();
  const hasCompleteChildProfile =
    childProfileDisplayName.length > 0 &&
    (Boolean(state.profileSavedAt) ||
      (state.parentJourney.legacyActivated && state.onboardingState.completed) ||
      journeyReadiness.canPreviewPlan);
  const hasSavedProfile =
    Boolean(state.profileSavedAt) ||
    (state.parentJourney.legacyActivated && state.onboardingState.completed);
  const canAccessChildMode =
    navigationMode === 'active' || (workspace.kind !== 'guest' && hasCompleteChildProfile);
  const isSandboxMode = canAccessChildMode && navigationMode === 'discovery' && childSandboxActive;
  const childState = isSandboxMode ? sandboxFamily.state : state;
  const setChildState = isSandboxMode ? sandboxFamily.setState : setState;
  const commitChildState = isSandboxMode ? sandboxFamily.commitState : commitState;
  const isChildAmbientActive =
    !recoveryBlocked &&
    !storageFailed &&
    canAccessChildMode &&
    (isSandboxMode || (navigationMode === 'active' && state.activeMode === 'child'));

  useCalmAmbientAudio({
    active: isChildAmbientActive,
    enabled: childAmbientSoundEnabled,
    mutedByCalmSilence: childState.remindersMuted,
  });

  const closeTransientOverlays = useCallback(
    (options?: { preservePendingPlan?: boolean }) => {
      setChildSandboxActive(false);
      sandboxFamily.setState(createInitialFamilyState());
      setActiveOverlay(null);
      setPromptOpen(false);
      setDismissedPracticeNotice(null);
      setIsPreviewingHome(false);
      setOpenChildExplorer(false);
      setObservationModalOpen(false);
      setIsConfiguringTraining(false);
      setActiveSession(null);
      setActiveRewardAppId(null);
      setActiveKidGameId(null);
      setParentGateOpen(false);
      setSosOpen(false);
      setSettingsSubPage('main');
      setQuickNeedOpen(false);
      setQuickNeedPrintOpen(false);
      setKidGamePaused(false);
      setRewardPaused(false);
      setPlanError(null);
      setPlanCommitBusy(false);
      planCommitLockRef.current = false;
      if (!options?.preservePendingPlan) {
        setPlanDraft(null);
        setPlanEditedTasks(null);
        setPendingPlanReturn(false);
      }
      latestSnapshotRef.current = null;
    },
    [sandboxFamily]
  );

  useEffect(() => {
    let active = true;
    const syncSession = () => {
      void readConsistentSessionAndWorkspace().then((res) => {
        if (!active || !res.ok) {
          return;
        }
        setSession((prev) => {
          const prevId = prev?.accountId ?? null;
          const nextId = res.session?.accountId ?? null;
          if (prevId !== nextId) {
            closeTransientOverlays();
          }
          return res.session;
        });
      });
    };

    const handleSessionStorage = (event: StorageEvent) => {
      if (
        event.key === null ||
        event.key === DEMO_SESSION_STORAGE_KEY ||
        event.key === FAMILY_TRANSFER_JOURNAL_KEY
      ) {
        syncSession();
      }
    };

    window.addEventListener('storage', handleSessionStorage);
    return () => {
      active = false;
      window.removeEventListener('storage', handleSessionStorage);
    };
  }, [closeTransientOverlays]);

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
  const currentWeek = getRoadmapWeek(state.roadmapStartDate);
  const practiceLevel = getPracticeLevel(state);
  const practiceTasks = getAgePracticeTasks(state, practiceLevel);
  const practiceAssessment = navigationMode === 'active' ? getPracticeAssessment(state) : null;
  const practiceDirection =
    practiceAssessment?.kind === 'suggestion'
      ? practiceAssessment.suggestion.direction
      : practiceAssessment?.kind === 'limit'
        ? practiceAssessment.direction
        : null;
  const practiceNoticeKey = practiceDirection
    ? JSON.stringify([practiceLevel, practiceDirection, state.practiceReviewedAt])
    : null;
  const showPracticeNotice =
    practiceNoticeKey !== null && practiceNoticeKey !== dismissedPracticeNotice;
  const practiceFeedback = practiceAssessment ? (
    <PracticeLevelPrompt
      key={
        practiceAssessment.kind === 'suggestion'
          ? practiceAssessment.suggestion.key
          : practiceAssessment.kind
      }
      assessment={practiceAssessment}
      currentLevel={practiceLevel}
      currentWeek={currentWeek}
      onDismissNotice={
        showPracticeNotice ? () => setDismissedPracticeNotice(practiceNoticeKey) : undefined
      }
      onReview={(suggestion, accept) => {
        const now = new Date();
        setState((prev) => reviewPracticeSuggestion(prev, suggestion, accept, now));
      }}
    />
  ) : null;
  const activeTasks = practiceTasks.filter(
    (t) => selectedProblemIds.includes(t.problemId) || Boolean(t.activityId) || Boolean(t.isCustom)
  );
  const completedTasksCount = activeTasks.filter((t) => t.completed).length;

  const todayDayIndex = getTodayDayIndex();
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
        setChildState((prev) => ({ ...prev, pausedChildSession: snapshot }));
      }
    },
    [setChildState]
  );

  const startActivitySession = (
    activityId: string,
    source: ActivitySource,
    taskId?: string,
    modeOverride?: AppMode,
    practiceAgeGroup?: ChildAgeGroup
  ) => {
    const activity = getActivityById(activityId);
    if (!activity) {
      return;
    }
    const matchingTask = taskId
      ? (isSandboxMode ? childState.tasks : practiceTasks).find((t) => t.id === taskId)
      : undefined;
    const goalId = matchingTask?.goalId ?? activity.goalId;
    const goalVersion = matchingTask?.goalVersion ?? activity.goalVersion;
    const mode = modeOverride ?? (isSandboxMode ? 'child' : state.activeMode) ?? 'parent';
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
      practiceAgeGroup: practiceAgeGroup ?? matchingTask?.practiceAgeGroup,
    });
  };

  const handleResumePausedSession = () => {
    const snapshot = childState.pausedChildSession;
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
      practiceAgeGroup: snapshot.practiceAgeGroup,
      initialSnapshot: resumeSnapshot,
    });
  };

  const handleFinishChildSession = (pending: PendingActivitySession) => {
    latestSnapshotRef.current = null;
    setChildState((prev) => {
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
      practiceAgeGroup: pending.practiceAgeGroup,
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
      practiceAgeGroup: pending.practiceAgeGroup,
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

    if (isSandboxMode) {
      setChildSandboxActive(false);
      sandboxFamily.setState(createInitialFamilyState());
      maybeTriggerPrompt('exit-sandbox', true);
      return;
    }

    setScheduleSubTab('today');
    setState((prev) => ({
      ...prev,
      activeMode: 'parent',
      parentTab: 'today',
      pausedChildSession: shouldPause ? snapshot : prev.pausedChildSession,
    }));
  };

  const handleSwitchToChildMode = () => {
    if (!canAccessChildMode) {
      return;
    }
    setOpenChildExplorer(false);
    setSosOpen(false);
    setQuickNeedOpen(false);
    setKidGamePaused(false);
    setRewardPaused(false);
    setActiveSession(null);
    setActiveRewardAppId(null);
    setActiveKidGameId(null);
    latestSnapshotRef.current = null;

    if (navigationMode === 'discovery') {
      sandboxFamily.setState(createInitialFamilyState());
      setChildSandboxActive(true);
      return;
    }

    setState((prev) => ({ ...prev, activeMode: 'child' }));
  };

  const handleSaveActivityLog = (log: ActivitySessionLog) => {
    latestSnapshotRef.current = null;
    const now = new Date();
    setState((prev) => {
      const task = log.taskId
        ? getAgePracticeTasks(prev, getPracticeLevel(prev, now), now).find(
            (item) => item.id === log.taskId
          )
        : undefined;
      const withPractice = task?.practiceAgeGroup
        ? { ...prev, tasks: prev.tasks.map((item) => (item.id === task.id ? task : item)) }
        : prev;
      return confirmActivityLogInState(withPractice, log);
    });
  };

  const handleDeleteRoadmapTask = (taskId: string) => {
    setState((prev) => ({
      ...prev,
      tasks: deleteTaskInList(prev.tasks, taskId),
    }));
  };

  const handleMarkViewed = (materialId: string) => {
    const openedAt = new Date().toISOString();
    setState((prev) => ({
      ...prev,
      viewedMaterialIds: prev.viewedMaterialIds.includes(materialId)
        ? prev.viewedMaterialIds
        : [...prev.viewedMaterialIds, materialId],
      materialLastOpenedAt: {
        ...prev.materialLastOpenedAt,
        [materialId]: openedAt,
      },
    }));
  };

  const maybeTriggerPrompt = (trigger: PersonalizationPromptTrigger, forceExitSandbox = false) => {
    const allowed = shouldShowPersonalizationPrompt({
      trigger,
      promptState: state.parentJourney.prompt,
      isActivated: navigationMode === 'active',
      blockers: {
        onColdStart: false,
        timerActive: false,
        isMediaOrQuizActive: false,
        isFormOrLoginOpen:
          activeOverlay === 'account' ||
          activeOverlay === 'understand' ||
          activeOverlay === 'profile-editor' ||
          activeOverlay === 'plan-preview' ||
          (!forceExitSandbox && effectiveParentTab === 'settings') ||
          observationModalOpen ||
          isConfiguringTraining,
        isChildMode: !forceExitSandbox && (state.activeMode === 'child' || childSandboxActive),
        isOtherModalOpen: observationModalOpen || parentGateOpen || quickNeedPrintOpen,
        isSosOpen: sosOpen,
      },
      sessionAlreadyShown: readPromptShownInSession(),
    });
    if (allowed) {
      markPromptShownInSession();
      setPromptOpen(true);
    }
  };

  const handleMaterialClose = ({ completed }: { materialId: string; completed: boolean }) => {
    if (completed) {
      maybeTriggerPrompt('complete-material');
    } else if (state.viewedMaterialIds.length >= 2) {
      maybeTriggerPrompt('browse-two-materials');
    }
  };

  const handleToggleSavedMaterial = (materialId: string) => {
    setState((prev) => ({
      ...prev,
      savedMaterialIds: toggleSavedLessonIds(prev.savedMaterialIds, materialId),
    }));
  };

  const handleMarkReadingCompleted = (materialId: string) => {
    setState((prev) => {
      const current = prev.completedReadingIds ?? [];
      if (current.includes(materialId)) {
        return prev;
      }
      return { ...prev, completedReadingIds: [...current, materialId] };
    });
  };

  const handleMaterialFeedback = (materialId: string, value: MaterialFeedbackValue) => {
    setState((prev) => ({
      ...prev,
      materialFeedback: {
        ...prev.materialFeedback,
        [materialId]: value,
      },
    }));
  };

  const handleMarkVideoCompleted = (materialId: string) => {
    setState((prev) => {
      if (prev.completedVideoIds.includes(materialId)) {
        return prev;
      }
      return { ...prev, completedVideoIds: [...prev.completedVideoIds, materialId] };
    });
  };

  const handlePassVideoQuiz = (materialId: string) => {
    setState((prev) => ({
      ...prev,
      completedVideoIds: prev.completedVideoIds.includes(materialId)
        ? prev.completedVideoIds
        : [...prev.completedVideoIds, materialId],
      passedMaterialQuizIds: prev.passedMaterialQuizIds.includes(materialId)
        ? prev.passedMaterialQuizIds
        : [...prev.passedMaterialQuizIds, materialId],
    }));
  };

  const handlePassStudyQuiz = (lessonId: string) => {
    setState((prev) =>
      prev.passedMaterialQuizIds.includes(lessonId)
        ? prev
        : { ...prev, passedMaterialQuizIds: [...prev.passedMaterialQuizIds, lessonId] }
    );
  };

  const handleBuildRoadmapFromMaterials = ({ problemIds }: SolutionsRoadmapPayload) => {
    setTrainingHintProblems(problemIds);
    setIsConfiguringTraining(true);
    setState((prev) => ({
      ...prev,
      parentTab: 'schedule',
    }));
  };

  const handleCompleteTrainingSetup = ({
    symptoms,
    preferredSlots,
    slotTimeWindows,
    presetId,
  }: {
    symptoms: string[];
    preferredSlots: TimeSlot[];
    slotTimeWindows: Partial<Record<TimeSlot, SlotTimeWindow>>;
    presetId: string;
  }) => {
    setIsConfiguringTraining(false);
    setState((prev) => {
      const plan = buildTrainingPlanFromSurvey({
        symptoms,
        preferredSlots,
        slotTimeWindows,
        presetId,
        favoriteNote: prev.childProfile.favoriteNote,
        childName: prev.childProfile.name,
      });
      const nextProblems = plan.selectedProblemIds.map((id) => ({
        id,
        priority: prev.selectedProblems.find((p) => p.id === id)?.priority ?? ('moderate' as const),
      }));
      const preserved = prev.tasks.filter((t) => t.completed);
      const preservedIds = new Set(preserved.map((t) => t.id));
      return {
        ...prev,
        duration: '1m',
        selectedPresetId: plan.presetId,
        childProfile: {
          ...prev.childProfile,
          preferredSlots,
          slotTimeWindows,
        },
        onboardingState: {
          ...prev.onboardingState,
          draftObservedSymptoms: symptoms,
        },
        selectedProblems: nextProblems,
        tasks: [...preserved, ...plan.tasks.filter((t) => !preservedIds.has(t.id))],
      };
    });
  };

  const handleToggleTask = (taskId: string) => {
    setState((prev) => {
      let earnedStar = 0;
      let taskTitle = '';
      const taskTxId = `tx-task-${taskId}`;
      const nextTasks = prev.tasks.map((task) => {
        if (task.id !== taskId) {
          return task;
        }
        if (!task.completed) {
          const alreadyRewarded = prev.starTransactions.some(
            (tx) => tx.id === taskTxId || tx.label === `Hoàn thành lịch: ${task.title}`
          );
          if (!alreadyRewarded) {
            earnedStar = 1;
            taskTitle = task.title;
          }
          return { ...task, completed: true };
        }
        return { ...task, completed: false };
      });
      const nextTx =
        earnedStar > 0
          ? [
              {
                id: taskTxId,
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
    let outcome: { ok: boolean; neededStars?: number } = { ok: false };
    void commitChildState(
      (prev) => {
        const redeemed = applyRewardRedemptionToState(prev, appId);
        outcome = { ok: redeemed.ok, neededStars: redeemed.neededStars };
        return redeemed.state;
      },
      (commitResult) => {
        if (!commitResult.ok) {
          setStorageFailed(true);
          complete({ ok: false });
          return;
        }
        complete(outcome);
      }
    );
  };

  const handleMarkRewardWarningShown = useCallback(
    (appId: RewardAppId, redemptionId: string, milestoneSec: number) => {
      setChildState((prev) => {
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
    [setChildState]
  );

  const handleSaveRewardDrawing = (
    appId: RewardAppId,
    redemptionId: string | undefined,
    dataUrl: string | undefined,
    strokes: DrawingStroke[]
  ) => {
    setChildState((prev) => {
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
    setChildState((prev) => {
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

  const handleEarnKidGameStar = ({ game, starsEarned, ageGroup, label }: KidGameRewardPayload) => {
    setChildState((prev) => ({
      ...prev,
      stars: prev.stars + starsEarned,
      starTransactions: [
        {
          id: `tx-kidgame-${game.id}-${ageGroup}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          kind: 'activity',
          delta: starsEarned,
          label,
          createdAt: new Date().toISOString(),
        },
        ...prev.starTransactions,
      ],
    }));
  };

  const handleResetFamilyData = () => {
    closeTransientOverlays();
    const currentAccount = session ? findAccountById(session.accountId) : null;
    const isDemoBuiltIn =
      session?.accountId === 'demo-parent-a' || session?.accountId === 'demo-parent-b';
    void resetFamilyWorkspaceAtomically(workspace, {
      clearGuestLegacy: workspace.kind === 'guest',
    }).then(async (res) => {
      if (!res.ok) {
        setStorageFailed(true);
        return;
      }
      if (currentAccount) {
        await initializeAccountWorkspace(currentAccount, {
          isNewRegistration: !isDemoBuiltIn,
          isDemo: isDemoBuiltIn,
        });
      }
      setAccountSummaryNonce((n) => n + 1);
      refreshFromStorage();
    });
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
    setChildState((prev) => ({ ...prev, needRequests: [request, ...prev.needRequests] }));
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
      setChildState((prev) => {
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
    [setChildState]
  );

  const setParentTab = (tab: ParentTab) => {
    if (tab !== 'materials') clearStudyLesson();
    setActiveOverlay(null);
    setIsPreviewingHome(false);
    setSettingsSubPage('main');
    if (tab === 'schedule') {
      setScheduleSubTab('week');
    } else if (tab === 'today') {
      setScheduleSubTab('today');
    } else if (tab === 'progress') {
      setScheduleSubTab('progress');
    }
    setState((prev) => ({ ...prev, activeMode: 'parent', parentTab: tab }));
  };

  const weeklyDashboardSummary = useMemo(
    () =>
      buildWeeklyParentDashboard({
        childName: childProfileDisplayName,
        tasks: state.tasks,
        roadmapStartDate: state.roadmapStartDate,
        activityLogs: state.activityLogs,
        dailyCheckIns: state.dailyCheckIns,
        materialLastOpenedAt: state.materialLastOpenedAt,
        microMissions: state.parentMicroMissions,
      }),
    [
      childProfileDisplayName,
      state.activityLogs,
      state.dailyCheckIns,
      state.materialLastOpenedAt,
      state.parentMicroMissions,
      state.roadmapStartDate,
      state.tasks,
    ]
  );

  const handleToggleMicroMission = (
    missionId: ParentMicroMissionId,
    isCurrentlyCompleted: boolean,
    isAutoEligible: boolean
  ) => {
    const todayKey = weeklyDashboardSummary.todayKey;
    setState((prev) => ({
      ...prev,
      parentMicroMissions: toggleMicroMissionState(
        prev.parentMicroMissions,
        missionId,
        isCurrentlyCompleted,
        isAutoEligible,
        todayKey
      ),
    }));
  };

  const handleSaveDailyCheckIn = async (entry: DailyCheckIn) => {
    const result = await commitState(
      (prev) => ({
        ...prev,
        dailyCheckIns: deduplicateRecordSave(prev.dailyCheckIns, entry),
      }),
      undefined,
      { keepOpenOnWriteFailure: true }
    );
    return result.ok;
  };

  const handleDeleteDailyCheckIn = async (entryId: string) => {
    const result = await commitState(
      (prev) => ({
        ...prev,
        dailyCheckIns: prev.dailyCheckIns.filter((item) => item.id !== entryId),
      }),
      undefined,
      { keepOpenOnWriteFailure: true }
    );
    return result.ok;
  };

  const handleAddBehaviorObservation = (observation: BehaviorObservation) => {
    setState((prev) => ({
      ...prev,
      behaviorObservations: [observation, ...prev.behaviorObservations],
    }));
  };

  const handleAuthenticated = async ({
    session: nextSession,
    account,
    isNewRegistration,
    isDemo,
  }: AuthenticatedPayload) => {
    setAuthBusy(true);
    setAuthError(null);
    const initRes = await initializeAccountWorkspace(account, {
      isNewRegistration,
      isDemo,
    });
    setAuthBusy(false);
    if (!initRes.ok) {
      setAuthError('Chưa khởi tạo được hồ sơ trên thiết bị. Vui lòng thử lại.');
      return;
    }
    closeTransientOverlays();
    setSession(nextSession);
    setAccountSummaryNonce((n) => n + 1);
    const loadedWorkspace = peekFamilyStateReadOnly(getWorkspaceFromSession(nextSession));
    const needsProfileSetup =
      isNewRegistration ||
      (loadedWorkspace.ok &&
        !loadedWorkspace.state.profileSavedAt &&
        !(
          loadedWorkspace.state.parentJourney.legacyActivated &&
          loadedWorkspace.state.onboardingState.completed
        ));
    if (needsProfileSetup) {
      setActiveOverlay('profile-editor');
    }
    refreshFromStorage();
  };

  const handleSaveChildIdentity = (nextProfile: ChildProfile) => {
    const nowIso = new Date().toISOString();
    setState((prev) => ({
      ...prev,
      childProfile: {
        ...prev.childProfile,
        ...nextProfile,
      },
      onboardingState: {
        ...prev.onboardingState,
        profileDraft: {
          ...prev.onboardingState.profileDraft,
          ...nextProfile,
        },
        updatedAt: nowIso,
      },
    }));
  };

  const handleSaveChildProfile = (completedInput: JourneyReadinessInput) => {
    const nowIso = new Date().toISOString();
    setState((prev) => {
      const baseNext = {
        ...prev,
        profileSavedAt: nowIso,
        parentTab: 'materials' as const,
        parentJourney: completedInput.journey,
        onboardingState: completedInput.onboarding,
        childProfile: {
          ...prev.childProfile,
          ...completedInput.onboarding.profileDraft,
        },
        selectedProblems: completedInput.journey.concernIds.map((id) => ({
          id,
          priority:
            prev.selectedProblems.find((p) => p.id === id)?.priority ?? ('moderate' as const),
        })),
      };
      const draftRes = createParentPlanDraft(baseNext);
      if (draftRes.ok) {
        const applied = applyParentPlanDraft(baseNext, draftRes.draft, draftRes.draft.tasks);
        if (applied.ok) {
          return {
            ...applied.state,
            parentTab: 'materials' as const,
          };
        }
      }
      return baseNext;
    });
    setActiveOverlay(null);
  };

  const handleSelectDemoAccount = async (
    accountId: DemoAccountId,
    mode: GuestDraftResolutionMode
  ) => {
    setAuthBusy(true);
    setAuthError(null);
    const res = await transferGuestWorkspace({ kind: 'demo-account', accountId }, mode);
    setAuthBusy(false);
    if (!res.ok) {
      setAuthError(
        res.reason === 'conflict'
          ? 'Tài khoản đã có dữ liệu, không thể bắt đầu trống mà chưa xác nhận.'
          : 'Chưa lưu được trên trình duyệt. Vui lòng thử lại.'
      );
      return { ok: false, error: 'Chưa lưu được trên trình duyệt.' };
    }
    const shouldReturnToPlan = pendingPlanReturn;
    closeTransientOverlays({ preservePendingPlan: shouldReturnToPlan });
    setSession(res.session);
    setAccountSummaryNonce((n) => n + 1);

    if (shouldReturnToPlan) {
      const targetPeek = peekFamilyStateReadOnly({ kind: 'demo-account', accountId });
      setPendingPlanReturn(false);
      if (
        targetPeek.ok &&
        !targetPeek.state.parentJourney.activatedAt &&
        !targetPeek.state.parentJourney.legacyActivated
      ) {
        const draftRes = createParentPlanDraft(targetPeek.state);
        if (draftRes.ok) {
          const sameFingerprint = planDraft?.sourceFingerprint === draftRes.draft.sourceFingerprint;
          setPlanDraft(draftRes.draft);
          if (!sameFingerprint || !planEditedTasks) {
            setPlanEditedTasks(draftRes.draft.tasks);
          }
          setPlanDraftVersion((v) => v + 1);
          setActiveOverlay('plan-preview');
        }
      }
    }
    return { ok: true };
  };

  const handleSwitchDemoAccount = async (accountId: DemoAccountId) => {
    setAuthBusy(true);
    setAuthError(null);
    const res = await switchDemoAccount(accountId);
    setAuthBusy(false);
    if (!res.ok) {
      setAuthError('Chưa chuyển được tài khoản trên trình duyệt. Vui lòng thử lại.');
      return { ok: false, error: 'Chưa chuyển được tài khoản.' };
    }
    closeTransientOverlays();
    setSession(res.session);
    setAccountSummaryNonce((n) => n + 1);
    return { ok: true };
  };

  const openPlanPreviewFromState = (sourceState = state) => {
    const draftRes = createParentPlanDraft(sourceState);
    setPlanError(null);
    if (!draftRes.ok) {
      setPlanError(draftRes.message);
      return;
    }
    setPlanDraft(draftRes.draft);
    setPlanEditedTasks(draftRes.draft.tasks);
    setPlanDraftVersion((v) => v + 1);
    setIsPreviewingHome(false);
    setActiveOverlay('plan-preview');
  };

  const handleConfirmActivatePlan = async (editedTasks: TimetableTask[]) => {
    if (!planDraft || planCommitLockRef.current) {
      return;
    }
    planCommitLockRef.current = true;
    setPlanCommitBusy(true);
    setPlanError(null);

    const applied = applyParentPlanDraft(state, planDraft, editedTasks);
    if (!applied.ok) {
      planCommitLockRef.current = false;
      setPlanCommitBusy(false);
      setPlanError(applied.message);
      return;
    }

    const committed = await commitState(() => applied.state);
    planCommitLockRef.current = false;
    setPlanCommitBusy(false);

    if (!committed.ok) {
      setPlanError('Không thể lưu lịch vào trình duyệt, vui lòng thử lại.');
      return;
    }

    setPlanDraft(null);
    setPlanEditedTasks(null);
    setPendingPlanReturn(false);
    setActiveOverlay(null);
  };

  const handleSignOut = async () => {
    setAuthBusy(true);
    setAuthError(null);
    const res = await signOutDemoAccount();
    setAuthBusy(false);
    if (!res.ok) {
      setAuthError('Chưa đăng xuất được trên trình duyệt. Vui lòng thử lại.');
      return { ok: false, error: 'Chưa đăng xuất được.' };
    }
    closeTransientOverlays();
    setSession(null);
    setAccountSummaryNonce((n) => n + 1);
    return { ok: true };
  };

  const handleResetWorkspaceFromAccount = async () => {
    setAuthBusy(true);
    setAuthError(null);
    const res = await resetFamilyWorkspaceAtomically(workspace, {
      clearGuestLegacy: workspace.kind === 'guest',
    });
    setAuthBusy(false);
    if (!res.ok) {
      setAuthError(
        res.reason === 'cleanup-failed'
          ? 'Đã xóa hồ sơ hiện tại nhưng chưa dọn hết dữ liệu dự phòng cũ.'
          : 'Chưa xóa được dữ liệu trên trình duyệt.'
      );
      refreshFromStorage();
      return { ok: false, error: 'Chưa xóa hoàn toàn.' };
    }
    closeTransientOverlays();
    setAccountSummaryNonce((n) => n + 1);
    refreshFromStorage();
    return { ok: true };
  };

  const childRemindersUi = (
    <>
      {!rewardPaused ? (
        <RewardGrantsReminder
          muted={childState.remindersMuted}
          activeGrants={childState.activeRewardGrants}
          configs={childState.rewardConfigs}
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
          plan={childState.nowNextPlan}
          onMarkShown={handleMarkNowNextShown}
          muted={childState.remindersMuted}
        />
      ) : null}
    </>
  );

  const childQuickNeedUi = (
    <>
      {childRemindersUi}
      <div className="quick-need-fab-wrap no-print" style={{ gap: '0.5rem', flexWrap: 'wrap' }}>
        {childState.remindersMuted ? (
          <Button
            variant="secondary"
            style={{ pointerEvents: 'auto' }}
            onClick={() => setChildState((prev) => ({ ...prev, remindersMuted: false }))}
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
        priorityIds={childState.quickNeedPriorityIds}
        soundEnabled={childState.quickNeedSoundEnabled && !childState.remindersMuted}
        onSoundChange={(enabled) =>
          setChildState((prev) => ({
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
          setChildState((prev) => ({ ...prev, remindersMuted: true }));
        }}
        onSelectNeed={handleSelectNeed}
      />
    </>
  );

  const parentGateModal = (
    <Modal isOpen={parentGateOpen} title="Mở Góc bố mẹ?" onClose={() => setParentGateOpen(false)}>
      <p style={{ fontSize: '0.96rem', color: 'var(--text-secondary)' }}>
        Bạn muốn chuyển sang Góc bố mẹ để xem lịch học cùng con, ghi nhận buổi chơi và tiến bộ?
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

  if (recoveryBlocked || storageFailed) {
    return (
      <main className="app-shell" role="alert">
        <Card>
          <h2>
            {recoveryBlocked ? 'Cần khôi phục dữ liệu phiên trước' : 'Chưa lưu được thay đổi'}
          </h2>
          <p>Hãy kiểm tra dung lượng và quyền lưu dữ liệu của trình duyệt rồi thử khôi phục lại.</p>
          <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
            <Button onClick={refreshFromStorage}>Thử lại</Button>
            <Button variant="secondary" onClick={() => window.location.reload()}>
              Tải lại
            </Button>
          </div>
        </Card>
      </main>
    );
  }

  const requiresWelcomeAuth =
    session === null && navigationMode !== 'active' && state.activeMode !== 'child';

  if (requiresWelcomeAuth) {
    return <MobileWelcomeFlow onAuthenticated={(payload) => void handleAuthenticated(payload)} />;
  }

  const accountRecord = session ? findAccountById(session.accountId) : null;
  const resolvedChildGender =
    state.childProfile.gender ??
    state.onboardingState.profileDraft.gender ??
    accountRecord?.child.gender;

  const isActiveChildView =
    canAccessChildMode &&
    (isSandboxMode || (navigationMode === 'active' && state.activeMode === 'child'));

  const sandboxBanner = isSandboxMode ? (
    <div className="sandbox-banner" role="status">
      <Badge tone="warning">Trải nghiệm mẫu</Badge>
      <span>Không lưu vào hồ sơ gia đình</span>
    </div>
  ) : null;

  const childShellAmbient = (
    <div className="child-shell-ambient" aria-hidden="true">
      <span className="child-shell-blob child-shell-blob--primary" />
      <span className="child-shell-blob child-shell-blob--secondary" />
      <span className="child-shell-blob child-shell-blob--accent" />
    </div>
  );

  if (isActiveChildView && activeRewardAppId) {
    const appConfig = childState.rewardConfigs[activeRewardAppId];
    const grant = appConfig.locked ? childState.activeRewardGrants[activeRewardAppId] : undefined;
    const totalMs = (grant?.durationMinutes ?? appConfig.durationMinutes) * 60_000;
    return (
      <ChildGenderProvider gender={resolvedChildGender}>
        <main className="app-shell child-mode-shell" data-child-gender={resolvedChildGender}>
          {childShellAmbient}
          {sandboxBanner}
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
                childState.remindersMuted ? 'visual' : (grant?.warningMode ?? appConfig.warningMode)
              }
              nextActivity={grant?.nextActivity ?? appConfig.nextActivity}
              shownWarningMilestones={grant?.shownWarningMilestones ?? []}
              key={grant?.redemptionId ?? activeRewardAppId}
              savedDrawingDataUrl={
                appConfig.locked ? grant?.savedDrawingDataUrl : childState.freeDrawing?.dataUrl
              }
              savedDrawingStrokes={
                appConfig.locked ? grant?.savedDrawingStrokes : childState.freeDrawing?.strokes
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
      </ChildGenderProvider>
    );
  }

  if (activeSession && currentActivity) {
    const activeGoalDef = activeSession.goalId
      ? getGoalDefinitionById(activeSession.goalId)
      : undefined;
    const isChildSession = activeSession.mode === 'child';
    const sessionContent = (
      <main
        className={isChildSession ? 'app-shell child-mode-shell' : 'app-shell'}
        data-child-gender={isChildSession ? resolvedChildGender : undefined}
      >
        {isChildSession ? childShellAmbient : null}
        {isChildSession ? sandboxBanner : null}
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
          practiceAgeGroup={activeSession.practiceAgeGroup}
          practiceInstruction={
            activeSession.practiceAgeGroup
              ? getActivityPracticeInstruction(
                  activeSession.activityId,
                  activeSession.practiceAgeGroup
                )
              : undefined
          }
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
            setScheduleSubTab('progress');
            setState((prev) => ({ ...prev, activeMode: 'parent', parentTab: 'progress' }));
          }}
        />
        {activeSession.mode === 'parent' &&
        showPracticeNotice &&
        state.activityLogs.some((log) => log.id === activeSession.sessionId)
          ? practiceFeedback
          : null}
        {activeSession.mode === 'child' ? childQuickNeedUi : null}
        <SosSafeModal open={sosOpen} onClose={() => setSosOpen(false)} />
        {parentGateModal}
      </main>
    );

    return isChildSession ? (
      <ChildGenderProvider gender={resolvedChildGender}>{sessionContent}</ChildGenderProvider>
    ) : (
      sessionContent
    );
  }

  if (isActiveChildView && activeKidGameId) {
    const activeKidGame = getKidGameById(activeKidGameId);
    if (activeKidGame) {
      return (
        <ChildGenderProvider gender={resolvedChildGender}>
          <main
            className="app-shell child-mode-shell child-game-fullbleed"
            data-child-gender={resolvedChildGender}
          >
            {sandboxBanner ? (
              <div className="child-game-fullbleed__sandbox">{sandboxBanner}</div>
            ) : null}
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
            <div
              className="child-game-fullbleed__stage"
              style={{ display: kidGamePaused ? 'none' : 'flex' }}
            >
              <KidGameSession
                key={activeKidGame.id}
                game={activeKidGame}
                stars={childState.stars}
                ageGroup={practiceLevel}
                childGender={resolvedChildGender}
                mutedByCalmSilence={childState.remindersMuted}
                onEarnStar={handleEarnKidGameStar}
                onExit={() => {
                  setKidGamePaused(false);
                  setActiveKidGameId(null);
                }}
              />
            </div>
            {childRemindersUi}
            {parentGateModal}
          </main>
        </ChildGenderProvider>
      );
    }
  }

  if (isActiveChildView) {
    return (
      <ChildGenderProvider gender={resolvedChildGender}>
        <main className="app-shell child-mode-shell" data-child-gender={resolvedChildGender}>
          {childShellAmbient}
          {sandboxBanner}
          <ChildHomeView
            childName={childProfileDisplayName}
            childGender={resolvedChildGender}
            initiallyExplore={openChildExplorer}
            onCloseExplorer={() => setOpenChildExplorer(false)}
            todayActivities={isSandboxMode ? [] : childHomeActivities}
            todaySlotSchedule={isSandboxMode ? [] : childTodaySlots}
            isFallbackSuggestions={isSandboxMode ? false : isFallbackSuggestions}
            pausedSession={childState.pausedChildSession}
            recommendedActivityIds={isSandboxMode ? [] : recommendedActivityIds}
            stars={childState.stars}
            ambientSoundEnabled={childAmbientSoundEnabled && !childState.remindersMuted}
            onToggleAmbientSound={() => {
              const nextEnabled = !(childAmbientSoundEnabled && !childState.remindersMuted);
              setChildAmbientSoundEnabled(nextEnabled);
              if (nextEnabled && childState.remindersMuted) {
                setChildState((prev) => ({ ...prev, remindersMuted: false }));
              }
            }}
            nowNextSection={
              <NowNextChildCard
                muted={childState.remindersMuted}
                plan={childState.nowNextPlan}
                onUpdatePlan={(nextPlan) =>
                  setChildState((prev) => ({
                    ...prev,
                    nowNextPlan: nextPlan,
                  }))
                }
              />
            }
            agePracticeSection={
              practiceLevel ? (
                <AgePracticeCatalog
                  level={practiceLevel}
                  onStartActivity={(activityId) =>
                    startActivitySession(
                      activityId,
                      'child-home',
                      undefined,
                      'child',
                      practiceLevel
                    )
                  }
                />
              ) : null
            }
            childScheduleSection={
              <ChildPracticeSchedule
                childName={childProfileDisplayName}
                currentWeek={currentWeek}
                practiceLevel={isSandboxMode ? undefined : practiceLevel}
                tasks={isSandboxMode ? [] : activeTasks}
                todaySlotSchedule={isSandboxMode ? [] : childTodaySlots}
                onStartActivity={(activityId, taskId) =>
                  startActivitySession(activityId, 'child-home', taskId, 'child')
                }
              />
            }
            kidGamesSection={
              <KidGamesSection
                ageGroup={practiceLevel}
                onStartGame={(gameId) => setActiveKidGameId(gameId)}
              />
            }
            rewardsSection={
              <ChildRewardsSection
                stars={childState.stars}
                configs={childState.rewardConfigs}
                activeGrants={childState.activeRewardGrants}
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
      </ChildGenderProvider>
    );
  }

  const latestSnapshot = state.assessmentHistory[state.assessmentHistory.length - 1];
  const observedSymptoms =
    latestSnapshot?.observedSymptoms && latestSnapshot.observedSymptoms.length > 0
      ? latestSnapshot.observedSymptoms
      : state.onboardingState.draftObservedSymptoms;

  const accountLabel = state.parentProfile?.name || accountRecord?.parent.name || 'Tài khoản';

  const resolvedDraftName =
    state.onboardingState.profileDraft.name.trim() ||
    state.childProfile.name.trim() ||
    accountRecord?.child.name ||
    '';
  const resolvedDraftFullName =
    state.onboardingState.profileDraft.fullName?.trim() ||
    state.childProfile.fullName?.trim() ||
    accountRecord?.child.fullName;
  const resolvedDraftBirthDate =
    state.onboardingState.profileDraft.birthDate ||
    state.childProfile.birthDate ||
    accountRecord?.child.birthDate;
  const resolvedAgeMeta = resolvedDraftBirthDate
    ? calculateChildAgeFromBirthDate(resolvedDraftBirthDate)
    : null;
  const effectiveStudyBirthDate = state.childProfile.birthDate || resolvedDraftBirthDate;
  const savedStudyAge = effectiveStudyBirthDate
    ? calculateChildAgeFromBirthDate(effectiveStudyBirthDate)
    : null;
  const resolvedDraftCompanion =
    (state.onboardingState.profileDraft.companionName.trim() &&
    state.onboardingState.profileDraft.companionName.trim() !== 'Bố mẹ'
      ? state.onboardingState.profileDraft.companionName.trim()
      : '') ||
    (state.childProfile.companionName.trim() && state.childProfile.companionName.trim() !== 'Bố mẹ'
      ? state.childProfile.companionName.trim()
      : '') ||
    state.parentProfile?.name ||
    accountRecord?.parent.name ||
    'Bố mẹ';
  const resolvedOnboardingState = {
    ...state.onboardingState,
    profileDraft: {
      ...state.onboardingState.profileDraft,
      name: resolvedDraftName,
      fullName: resolvedDraftFullName,
      gender: resolvedChildGender,
      birthDate: resolvedDraftBirthDate,
      birthYear:
        resolvedAgeMeta?.birthYear ??
        state.onboardingState.profileDraft.birthYear ??
        state.childProfile.birthYear,
      birthMonth:
        resolvedAgeMeta?.birthMonth ??
        state.onboardingState.profileDraft.birthMonth ??
        state.childProfile.birthMonth,
      ageGroup:
        resolvedAgeMeta?.ageGroup ??
        state.onboardingState.profileDraft.ageGroup ??
        state.childProfile.ageGroup ??
        accountRecord?.child.ageGroup,
      companionName: resolvedDraftCompanion,
    },
  };

  const currentSummaryRes = summarizeFamilyWorkspace(workspace);
  const currentSummary = currentSummaryRes.ok ? currentSummaryRes.summary : EMPTY_SUMMARY;
  const guestSummaryRes = summarizeFamilyWorkspace(GUEST_WORKSPACE);
  const guestSummary = guestSummaryRes.ok ? guestSummaryRes.summary : EMPTY_SUMMARY;
  const accountSummaries: Record<DemoAccountId, WorkspaceTransferSummary> = {
    'demo-parent-a': (() => {
      const res = summarizeFamilyWorkspace({
        kind: 'demo-account',
        accountId: DEMO_PARENT_ACCOUNTS[0]!,
      });
      return res.ok ? res.summary : EMPTY_SUMMARY;
    })(),
    'demo-parent-b': (() => {
      const res = summarizeFamilyWorkspace({
        kind: 'demo-account',
        accountId: DEMO_PARENT_ACCOUNTS[1]!,
      });
      return res.ok ? res.summary : EMPTY_SUMMARY;
    })(),
  };

  const renderAccountView = (withBackAction?: () => void) => (
    <DemoAccountView
      session={session}
      guestSummary={guestSummary}
      accountSummaries={accountSummaries}
      currentSummary={currentSummary}
      parentProfile={state.parentProfile ?? accountRecord?.parent}
      childName={childProfileDisplayName || accountRecord?.child.name}
      childBirthDate={
        state.childProfile.birthDate ||
        state.onboardingState.profileDraft.birthDate ||
        accountRecord?.child.birthDate
      }
      childAgeGroup={
        state.childProfile.ageGroup ||
        state.onboardingState.profileDraft.ageGroup ||
        accountRecord?.child.ageGroup
      }
      promptDisabled={state.parentJourney.prompt.disabled}
      busy={authBusy}
      errorMessage={authError}
      pendingReturnHint={
        pendingPlanReturn
          ? 'Sau khi chọn tài khoản, ứng dụng sẽ quay lại bản nháp lộ trình 4 tuần để bạn xác nhận kích hoạt.'
          : null
      }
      onSelectAccount={handleSelectDemoAccount}
      onSwitchAccount={handleSwitchDemoAccount}
      onSignOut={handleSignOut}
      onResetCurrentWorkspace={handleResetWorkspaceFromAccount}
      onOpenUnderstand={() => {
        if (navigationMode === 'discovery') {
          setParentTab('understand');
        } else {
          setActiveOverlay('understand');
        }
      }}
      onTogglePromptDisabled={(disabled) =>
        setState((prev) => ({
          ...prev,
          parentJourney: {
            ...prev.parentJourney,
            prompt: { ...prev.parentJourney.prompt, disabled },
          },
        }))
      }
      onCancel={withBackAction}
    />
  );

  const renderUnderstandView = (withBackAction?: () => void) => (
    <UnderstandChildView
      input={{ journey: state.parentJourney, onboarding: state.onboardingState }}
      saveStatus={saveStatus}
      onChange={(next) =>
        setState((prev) => ({
          ...prev,
          parentJourney: next.journey,
          onboardingState: next.onboarding,
        }))
      }
      onRetrySave={() => {
        void refreshFromStorage();
      }}
      onExploreMaterials={() => {
        setActiveOverlay(null);
        setParentTab('materials');
      }}
      onPreviewPlan={() => openPlanPreviewFromState(state)}
      onBack={withBackAction}
    />
  );

  const isPlanDraftStale = Boolean(
    planDraft && computePlanSourceFingerprint(state) !== planDraft.sourceFingerprint
  );

  const materialProblems =
    state.selectedProblems.length > 0 ? selectedProblemIds : state.parentJourney.concernIds;

  const learningPathSummary = (() => {
    const previewTree = buildLearningPathTree({
      lessons: UNIFIED_LESSONS,
      matchInput: {
        selectedProblemIds: materialProblems,
        observedSymptoms,
        selectedGoalIds: state.selectedGoals.map((g) => g.goalId),
        capabilities: state.onboardingState.draftCapabilities,
        autismSupportLevel:
          state.childProfile.autismSupportLevel ??
          state.onboardingState.profileDraft.autismSupportLevel,
        childAgeGroup:
          state.childProfile.ageGroup ??
          state.onboardingState.profileDraft.ageGroup ??
          resolvedAgeMeta?.ageGroup ??
          accountRecord?.child.ageGroup,
        materialFeedback: state.materialFeedback,
        childName: childProfileDisplayName,
      },
      dailyCheckIns: state.dailyCheckIns,
      skippedLessonIds: state.skippedPathLessonIds ?? [],
      completedVideoIds: state.completedVideoIds,
      completedReadingIds: state.completedReadingIds ?? [],
      passedMaterialQuizIds: state.passedMaterialQuizIds,
    });
    const activeCluster = previewTree.clusters.find((c) => c.id === previewTree.currentClusterId);
    return {
      completedCount: previewTree.focusCompletedLessons,
      totalCount: previewTree.focusTotalLessons,
      nextClusterTitle: activeCluster?.shortTitle,
      nextLessonLabel: previewTree.currentNode?.shortLabel,
    };
  })();

  return (
    <>
      {!quickNeedPrintOpen ? (
        <ParentMobileShell
          stars={state.stars}
          childName={childProfileDisplayName}
          childAgeGroup={state.childProfile.ageGroup ?? state.onboardingState.profileDraft.ageGroup}
          hasCompletedProfile={hasSavedProfile}
          activeTab={effectiveParentTab}
          navigationMode={navigationMode}
          accountLabel={accountLabel}
          isPreviewingHome={isPreviewingHome}
          hideBottomNav={activeOverlay === 'learning-path'}
          onSelectTab={(tab) => {
            if (tab === 'materials' && effectiveParentTab !== 'materials')
              setMaterialFilterRequest('all');
            setParentTab(tab);
          }}
          onOpenProfileEditor={() => setActiveOverlay('profile-editor')}
          onSwitchToChild={canAccessChildMode ? handleSwitchToChildMode : undefined}
          onOpenSos={() => setSosOpen(true)}
          onOpenSettings={() => setParentTab('settings')}
        >
          {activeOverlay === 'learning-path' ? (
            <LearningPathPage
              childName={childProfileDisplayName}
              childAgeGroup={
                state.childProfile.ageGroup ??
                state.onboardingState.profileDraft.ageGroup ??
                resolvedAgeMeta?.ageGroup ??
                accountRecord?.child.ageGroup
              }
              autismSupportLevel={
                state.childProfile.autismSupportLevel ??
                state.onboardingState.profileDraft.autismSupportLevel
              }
              capabilities={state.onboardingState.draftCapabilities}
              selectedProblemIds={materialProblems}
              observedSymptoms={observedSymptoms}
              selectedGoalIds={state.selectedGoals.map((g) => g.goalId)}
              dailyCheckIns={state.dailyCheckIns}
              skippedLessonIds={state.skippedPathLessonIds ?? []}
              viewedMaterialIds={state.viewedMaterialIds}
              completedVideoIds={state.completedVideoIds}
              completedReadingIds={state.completedReadingIds ?? []}
              passedMaterialQuizIds={state.passedMaterialQuizIds}
              savedMaterialIds={state.savedMaterialIds}
              materialFeedback={state.materialFeedback}
              onBack={() => setActiveOverlay(null)}
              onOpenProfileEditor={() => setActiveOverlay('profile-editor')}
              onMarkViewed={handleMarkViewed}
              onMarkVideoCompleted={handleMarkVideoCompleted}
              onMarkReadingCompleted={handleMarkReadingCompleted}
              onPassVideoQuiz={handlePassVideoQuiz}
              onToggleSaved={handleToggleSavedMaterial}
              onMaterialFeedback={handleMaterialFeedback}
              onSkipLesson={(lessonId) =>
                setState((prev) => {
                  const existing = prev.skippedPathLessonIds ?? [];
                  const nextSkipped = existing.includes(lessonId)
                    ? existing.filter((id) => id !== lessonId)
                    : [...existing, lessonId];
                  return {
                    ...prev,
                    skippedPathLessonIds: nextSkipped,
                  };
                })
              }
              onStartActivity={(activityId) =>
                startActivitySession(activityId, 'solutions', undefined, 'parent')
              }
            />
          ) : null}

          {activeOverlay === 'profile-editor' ? (
            <ChildProfileEditor
              key={`${workspace.kind === 'guest' ? 'guest' : workspace.accountId}-${state.profileSavedAt ?? 'unsaved'}`}
              initialInput={{
                journey: state.parentJourney,
                onboarding: resolvedOnboardingState,
              }}
              isEditing={hasSavedProfile}
              onSave={handleSaveChildProfile}
              onSaveIdentity={handleSaveChildIdentity}
              onBack={() => setActiveOverlay(null)}
            />
          ) : null}

          {activeOverlay === 'account' ? renderAccountView(() => setActiveOverlay(null)) : null}

          {activeOverlay === 'understand'
            ? renderUnderstandView(() => setActiveOverlay(null))
            : null}

          {activeOverlay === 'plan-preview' && planDraft ? (
            <SchedulePreview
              key={`${planDraft.sourceFingerprint}-${planDraftVersion}`}
              initialTasks={planEditedTasks ?? planDraft.tasks}
              preferredSlots={state.onboardingState.profileDraft.preferredSlots}
              weeksCount={4}
              confirmLabel={
                navigationMode === 'active'
                  ? 'Cập nhật lịch 4 tuần (giữ lịch sử cũ)'
                  : 'Xác nhận & kích hoạt lộ trình 4 tuần'
              }
              companionSummary={planDraft.companionSummary}
              externalSummaryNote={planDraft.externalSummaryNote}
              warningBanner={
                isPlanDraftStale
                  ? 'Hồ sơ Hiểu con vừa thay đổi. Hãy tạo lại bản nháp mới trước khi kích hoạt.'
                  : null
              }
              errorBanner={planError}
              busy={planCommitBusy}
              requiresLogin={workspace.kind === 'guest'}
              onTasksChange={setPlanEditedTasks}
              onRefreshDraft={() => openPlanPreviewFromState(state)}
              onRequestLoginBeforeActivate={() => {
                setPendingPlanReturn(true);
                setActiveOverlay('account');
              }}
              onApply={(editedTasks) => void handleConfirmActivatePlan(editedTasks)}
              onCancel={() => {
                setPendingPlanReturn(false);
                setActiveOverlay('profile-editor');
              }}
            />
          ) : null}

          {activeOverlay === null && effectiveParentTab === 'home' ? (
            <HomePage
              key={getFamilyWorkspaceKey(workspace)}
              childName={childProfileDisplayName}
              hasCompletedProfile={hasSavedProfile}
              remainingTodayCount={todayTasks.filter((task) => !task.completed).length}
              onOpenSchedule={() => setParentTab('today')}
              homeGuidance={state.homeGuidance}
              dailyCheckIn={{
                entries: state.dailyCheckIns,
                childBirthDate: effectiveStudyBirthDate,
                onSave: handleSaveDailyCheckIn,
                onDelete: handleDeleteDailyCheckIn,
              }}
              learningPathEntry={
                <LearningPathEntryCard
                  childName={childProfileDisplayName}
                  completedCount={learningPathSummary.completedCount}
                  totalCount={learningPathSummary.totalCount}
                  nextClusterTitle={learningPathSummary.nextClusterTitle}
                  nextLessonLabel={learningPathSummary.nextLessonLabel}
                  variant="home"
                  onOpen={() => setActiveOverlay('learning-path')}
                />
              }
              weeklyDashboard={{
                summary: weeklyDashboardSummary,
                onToggleMission: handleToggleMicroMission,
                onOpenProgress: () => setParentTab('progress'),
              }}
              onMarkTopicViewed={(topicId) =>
                setState((prev) => ({
                  ...prev,
                  homeGuidance: {
                    ...prev.homeGuidance,
                    viewedTopicIds: markHomeTopicViewed(prev.homeGuidance.viewedTopicIds, topicId),
                  },
                }))
              }
              onCompanionPopupShown={() =>
                setState((prev) => ({
                  ...prev,
                  homeGuidance: {
                    ...prev.homeGuidance,
                    companionPopupShownCount: Math.min(
                      HOME_COMPANION_POPUP_MAX,
                      prev.homeGuidance.companionPopupShownCount + 1
                    ),
                  },
                }))
              }
              onTopicsPopupShown={() =>
                setState((prev) => ({
                  ...prev,
                  homeGuidance: {
                    ...prev.homeGuidance,
                    topicsPopupShownCount: Math.min(
                      HOME_TOPICS_POPUP_MAX,
                      prev.homeGuidance.topicsPopupShownCount + 1
                    ),
                  },
                }))
              }
              onDismissTopicsPopup={() =>
                setState((prev) => ({
                  ...prev,
                  homeGuidance: {
                    ...prev.homeGuidance,
                    topicsPopupDismissed: true,
                  },
                }))
              }
              onExploreMaterials={() => {
                setMaterialFilterRequest('all');
                setParentTab('materials');
              }}
              onOpenProfileEditor={() => setActiveOverlay('profile-editor')}
              onSelectTopic={(problemId) => {
                setMaterialFilterRequest(problemId);
                setParentTab('materials');
              }}
            />
          ) : null}

          {activeOverlay === null && effectiveParentTab === 'materials' ? (
            <div className="mobile-stack">
              <div className="schedule-subtabs" role="tablist" aria-label="Phân mục Góc Học Tập">
                <button
                  type="button"
                  role="tab"
                  aria-selected={materialsSubTab === 'lessons'}
                  className={`schedule-subtab-btn ${
                    materialsSubTab === 'lessons' ? 'is-active' : ''
                  }`}
                  onClick={() => setMaterialsSubTab('lessons')}
                >
                  Bài học bố mẹ
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={materialsSubTab === 'stories'}
                  className={`schedule-subtab-btn ${
                    materialsSubTab === 'stories' ? 'is-active' : ''
                  }`}
                  onClick={() => setMaterialsSubTab('stories')}
                >
                  Truyện Xã Hội
                </button>
              </div>

              {materialsSubTab === 'stories' ? (
                <SocialStoriesLibrary
                  childName={childProfileDisplayName}
                  completedStoryIds={state.completedSocialStoryIds ?? []}
                  onCompleteStory={(storyId) => {
                    setState((prev) => ({
                      ...prev,
                      completedSocialStoryIds: markSocialStoryCompleted(
                        prev.completedSocialStoryIds ?? [],
                        storyId
                      ),
                    }));
                  }}
                />
              ) : hasSavedProfile ? (
                <>
                  {studyLessonId === null ? (
                    <LearningPathEntryCard
                      childName={childProfileDisplayName}
                      completedCount={learningPathSummary.completedCount}
                      totalCount={learningPathSummary.totalCount}
                      nextClusterTitle={learningPathSummary.nextClusterTitle}
                      nextLessonLabel={learningPathSummary.nextLessonLabel}
                      variant="compact"
                      onOpen={() => setActiveOverlay('learning-path')}
                    />
                  ) : null}
                  <SolutionsView
                    key={`${getFamilyWorkspaceKey(workspace)}-${materialFilterRequest}`}
                    studyCatalog={{
                      workspaceKey: getFamilyWorkspaceKey(workspace),
                      ageInMonths: savedStudyAge?.valid
                        ? savedStudyAge.years * 12 + savedStudyAge.months
                        : undefined,
                      onPassed: handlePassStudyQuiz,
                      onReturnToCatalog: () => setParentTab('materials'),
                    }}
                    context={navigationMode === 'discovery' ? 'discovery' : 'personalized'}
                    selectedProblemIds={materialProblems}
                    observedSymptoms={navigationMode === 'discovery' ? [] : observedSymptoms}
                    selectedGoalIds={state.selectedGoals.map((g) => g.goalId)}
                    childAgeGroup={
                      resolvedAgeMeta?.ageGroup ??
                      state.childProfile.ageGroup ??
                      state.onboardingState.profileDraft.ageGroup ??
                      accountRecord?.child.ageGroup
                    }
                    autismSupportLevel={
                      state.childProfile.autismSupportLevel ??
                      state.onboardingState.profileDraft.autismSupportLevel
                    }
                    capabilities={state.onboardingState.draftCapabilities}
                    hasConfirmedCapabilities={
                      state.parentJourney.confirmedSections.includes('capabilities') &&
                      areCapabilitiesComplete(state.onboardingState.draftCapabilities)
                    }
                    hasCompletedTrainingSurvey={observedSymptoms.length > 0}
                    childName={childProfileDisplayName}
                    viewedMaterialIds={state.viewedMaterialIds}
                    completedVideoIds={state.completedVideoIds}
                    completedReadingIds={state.completedReadingIds ?? []}
                    passedMaterialQuizIds={state.passedMaterialQuizIds}
                    savedMaterialIds={state.savedMaterialIds}
                    materialFeedback={state.materialFeedback}
                    initialFilterProblem={materialFilterRequest}
                    onMarkViewed={handleMarkViewed}
                    onMarkVideoCompleted={handleMarkVideoCompleted}
                    onMarkReadingCompleted={handleMarkReadingCompleted}
                    onPassVideoQuiz={handlePassVideoQuiz}
                    onToggleSaved={handleToggleSavedMaterial}
                    onMaterialFeedback={handleMaterialFeedback}
                    onMaterialClose={handleMaterialClose}
                    onRequestPersonalization={() => setActiveOverlay('profile-editor')}
                    onBuildRoadmap={
                      navigationMode === 'active' ? handleBuildRoadmapFromMaterials : undefined
                    }
                    onStartActivity={(activityId) =>
                      startActivitySession(activityId, 'solutions', undefined, 'parent')
                    }
                    onBack={() => setParentTab('home')}
                    onNext={() => setParentTab('schedule')}
                  />
                </>
              ) : (
                <Card className="materials-lock-card" role="region" aria-label="Khóa Góc Học Tập">
                  <div className="materials-lock-card__icon">
                    <Lock size={28} color="#d97706" aria-hidden="true" />
                  </div>
                  <Badge tone="warning">Cần hoàn tất hồ sơ</Badge>
                  <h2>Hoàn tất hồ sơ để mở Góc Học Tập</h2>
                  <p>
                    Bố mẹ cần trả lời 5 câu hỏi ngắn và bấm lưu trong phần Chỉnh sửa hồ sơ để mở
                    khóa học liệu phù hợp nhất cho bé.
                  </p>
                  <Button onClick={() => setActiveOverlay('profile-editor')}>
                    Chỉnh sửa hồ sơ ngay
                  </Button>
                </Card>
              )}
            </div>
          ) : null}

          {activeOverlay === null && effectiveParentTab === 'schedule' ? (
            <div className="mobile-stack">
              {showPracticeNotice ||
              scheduleSubTab !== 'today' ||
              practiceAssessment?.kind === 'suggestion' ||
              practiceAssessment?.kind === 'limit'
                ? practiceFeedback
                : null}
              {practiceLevel ? <ScheduleAgePractice level={practiceLevel} /> : null}
              <div className="schedule-subtabs" role="tablist" aria-label="Chế độ xem Lịch học">
                <button
                  type="button"
                  role="tab"
                  aria-selected={scheduleSubTab === 'today'}
                  className={`schedule-subtab-btn ${scheduleSubTab === 'today' ? 'is-active' : ''}`}
                  onClick={() => setScheduleSubTab('today')}
                >
                  Hôm nay
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={scheduleSubTab === 'week'}
                  className={`schedule-subtab-btn ${scheduleSubTab === 'week' ? 'is-active' : ''}`}
                  onClick={() => setScheduleSubTab('week')}
                >
                  Lịch tuần
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={scheduleSubTab === 'progress'}
                  className={`schedule-subtab-btn ${
                    scheduleSubTab === 'progress' ? 'is-active' : ''
                  }`}
                  onClick={() => setScheduleSubTab('progress')}
                >
                  Tiến bộ
                </button>
              </div>

              {scheduleSubTab === 'today' ? (
                <ParentTodayView
                  childName={childProfileDisplayName}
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
                  onOpenSchedule={() => setScheduleSubTab('week')}
                  onOpenMaterials={() => setParentTab('materials')}
                  onSwitchToChild={canAccessChildMode ? handleSwitchToChildMode : undefined}
                  onOpenObservation={() => setObservationModalOpen(true)}
                />
              ) : null}

              {scheduleSubTab === 'week' ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
                  {isConfiguringTraining ||
                  (state.tasks.length === 0 && observedSymptoms.length === 0) ? (
                    <TrainingSetupWizard
                      childName={childProfileDisplayName}
                      initialSymptoms={observedSymptoms}
                      initialPreferredSlots={state.childProfile.preferredSlots}
                      initialSlotTimeWindows={state.childProfile.slotTimeWindows}
                      initialProblemHints={trainingHintProblems}
                      initialPresetId={state.selectedPresetId}
                      onCancel={
                        state.tasks.length > 0 ? () => setIsConfiguringTraining(false) : undefined
                      }
                      onComplete={handleCompleteTrainingSetup}
                    />
                  ) : (
                    <RoadmapView
                      currentWeek={currentWeek}
                      selectedProblemIds={selectedProblemIds}
                      observedSymptoms={observedSymptoms}
                      presetTitle={
                        PRESET_ROADMAPS.find(
                          (p) => p.id === (state.selectedPresetId ?? state.tasks[0]?.presetId)
                        )?.title
                      }
                      duration={state.duration}
                      tasks={practiceTasks}
                      activityLogs={state.activityLogs}
                      stars={state.stars}
                      childProfile={state.childProfile}
                      selectedGoals={state.selectedGoals}
                      onToggleTask={handleToggleTask}
                      onDeleteTask={handleDeleteRoadmapTask}
                      onStartActivity={(activityId, taskId) =>
                        startActivitySession(activityId, 'roadmap', taskId, 'parent')
                      }
                      onSaveTaskEvaluation={handleSaveActivityLog}
                      onUpdateTask={(updatedTask) =>
                        setState((prev) => ({
                          ...prev,
                          tasks: prev.tasks.map((t) => (t.id === updatedTask.id ? updatedTask : t)),
                        }))
                      }
                      onOpenSurveySetup={() => setIsConfiguringTraining(true)}
                      onBack={() => setParentTab('materials')}
                      onNext={() => setScheduleSubTab('progress')}
                    />
                  )}
                </div>
              ) : null}

              {scheduleSubTab === 'progress' ? (
                <ProgressView
                  childName={childProfileDisplayName}
                  roadmapStartDate={state.roadmapStartDate}
                  selectedProblemIds={selectedProblemIds}
                  observedSymptoms={observedSymptoms}
                  stars={state.stars}
                  completedTasksCount={completedTasksCount}
                  totalTasksCount={activeTasks.length}
                  tasks={activeTasks}
                  activityLogs={state.activityLogs.filter((l) => !l.id.startsWith('demo-stage-w'))}
                  dailyCheckIns={state.dailyCheckIns}
                  completedSocialStoryIds={state.completedSocialStoryIds ?? []}
                  starTransactions={state.starTransactions}
                  behaviorObservations={state.behaviorObservations.filter(
                    (o) => o.id !== 'demo-obs-w1' && o.id !== 'demo-obs-w4'
                  )}
                  onAddBehaviorObservation={handleAddBehaviorObservation}
                  onUpdateActivityLog={handleSaveActivityLog}
                  onOpenSurveySetup={() => {
                    setIsConfiguringTraining(true);
                    setScheduleSubTab('week');
                  }}
                  onBack={() => setScheduleSubTab('week')}
                  onReassess={() => setActiveOverlay('profile-editor')}
                  onResetDemo={handleResetFamilyData}
                />
              ) : null}
            </div>
          ) : null}

          {activeOverlay === null && effectiveParentTab === 'settings' ? (
            <ParentSettingsView
              parentProfile={state.parentProfile ?? accountRecord?.parent}
              childProfile={state.childProfile}
              hasCompletedProfile={hasSavedProfile}
              stars={state.stars}
              rewardConfigs={state.rewardConfigs}
              activeRewardGrants={state.activeRewardGrants}
              rewardRedemptions={state.rewardRedemptions}
              starTransactions={state.starTransactions}
              quickNeedPriorityIds={state.quickNeedPriorityIds}
              quickNeedSoundEnabled={state.quickNeedSoundEnabled}
              canSignOut={Boolean(session)}
              subPage={settingsSubPage}
              onChangeSubPage={setSettingsSubPage}
              onEditProfile={() => setActiveOverlay('profile-editor')}
              onSignOut={() => void handleSignOut()}
              onSaveRewardConfig={handleSaveRewardConfig}
              onTopUpDemoStars={handleTopUpDemoStars}
              onChangeQuickNeedSettings={(nextSettings) =>
                setState((prev) => ({
                  ...prev,
                  quickNeedPriorityIds: nextSettings.priorityIds,
                  quickNeedSoundEnabled: nextSettings.soundEnabled,
                }))
              }
              onOpenQuickNeedPrint={() => setQuickNeedPrintOpen(true)}
              onOpenSos={() => setSosOpen(true)}
              onResetFamilyData={handleResetFamilyData}
            />
          ) : null}

          <SosSafeModal open={sosOpen} onClose={() => setSosOpen(false)} />
          <PersonalizationPrompt
            isOpen={promptOpen}
            initialConcerns={state.parentJourney.concernIds}
            onAccept={(pickedConcerns) => {
              setPromptOpen(false);
              if (pickedConcerns.length > 0) {
                setState((prev) => ({
                  ...prev,
                  parentJourney: {
                    ...prev.parentJourney,
                    concernIds: Array.from(
                      new Set([...prev.parentJourney.concernIds, ...pickedConcerns])
                    ),
                  },
                }));
              }
              setActiveOverlay('profile-editor');
            }}
            onSnooze={() => {
              setPromptOpen(false);
              setState((prev) => ({
                ...prev,
                parentJourney: {
                  ...prev.parentJourney,
                  prompt: snoozePrompt72h(prev.parentJourney.prompt),
                },
              }));
            }}
            onDismissForever={() => {
              setPromptOpen(false);
              setState((prev) => ({
                ...prev,
                parentJourney: {
                  ...prev.parentJourney,
                  prompt: disablePrompt(prev.parentJourney.prompt),
                },
              }));
            }}
          />
        </ParentMobileShell>
      ) : null}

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
    </>
  );
}
