import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  HandHeart,
  Lock,
  PauseCircle,
  Play,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { APP_ILLUSTRATIONS } from '@/assets/illustrations';
import { Badge, Button, Card } from '@/components/ui';
import {
  type ActivitySpeechEvent,
  buildActivitySpeechText,
  speakVietnamese,
  stopVietnameseSpeech,
} from '@/utils/vietnameseSpeech';
import {
  BALL_OUTCOME_OPTIONS,
  deriveOverallStepSupportLevel,
  formatCommunicationSummary,
  formatMatchPairSummary,
  formatMotorFineSummary,
  formatMotorGrossSummary,
  formatNeedChoiceSummary,
  formatObservedAction,
  formatStepSequenceSummary,
  formatTurnTakingSummary,
  getSkillGroupById,
  MODALITY_OPTIONS,
  SUPPORT_LEVEL_OPTIONS,
} from '../data/activities.data';
import type {
  ActivityDefinition,
  ActivitySessionLog,
  ActivitySource,
  AppMode,
  BallRollOutcome,
  CommunicationModality,
  InProgressSessionSnapshot,
  PendingActivitySession,
  PlayMode,
  StepSupportSummary,
  SupportLevel,
  TurnActor,
} from '../types/activity.types';
import type { SessionMeasurement } from '@/types/care';
import { MatchPairChildStage } from './MatchPairChildStage';
import { NeedChoiceChildStage } from './NeedChoiceChildStage';
import { RealWorldGuideChildStage } from './RealWorldGuideChildStage';
import { SessionReviewForm } from './SessionReviewForm';
import { TurnTakingChildStage } from './TurnTakingChildStage';
import { VisualSequenceChildStage } from './VisualSequenceChildStage';

export interface ActivitySessionProps {
  activity: ActivityDefinition;
  sessionId: string;
  source: ActivitySource;
  mode?: AppMode;
  taskId?: string;
  goalId?: string;
  goalVersion?: number;
  difficultyLabel?: string;
  usualSupportCondition?: string;
  practiceAgeGroup?: ActivitySessionLog['practiceAgeGroup'];
  practiceInstruction?: string;
  initialSnapshot?: InProgressSessionSnapshot;
  externalQuickCommand?: { type: 'rest' | 'stop'; nonce: number } | null;
  onSnapshotChange?: (snapshot: InProgressSessionSnapshot) => void;
  onFinishChildSession?: (pending: PendingActivitySession) => void;
  onRequestParentMode?: () => void;
  onSaveLog: (log: ActivitySessionLog) => void;
  onExit: () => void;
  onOpenProgress: () => void;
}

type SessionPhase = 'prep' | 'child' | 'resting' | 'child-done' | 'parent-log';

function buildInitialStepSupport(
  activity: ActivityDefinition,
  preset?: Record<string, SupportLevel>
): Record<string, SupportLevel> {
  if (!activity.subSteps || activity.subSteps.length === 0) {
    return {};
  }
  const initialLevel = activity.defaultStepSupport ?? 'independent';
  const record: Record<string, SupportLevel> = {};
  for (const sub of activity.subSteps) {
    record[sub.id] = preset?.[sub.id] ?? initialLevel;
  }
  return record;
}

export function ActivitySession({
  activity,
  sessionId,
  source,
  mode = 'parent',
  taskId,
  goalId,
  goalVersion,
  difficultyLabel,
  usualSupportCondition,
  practiceAgeGroup,
  practiceInstruction,
  initialSnapshot,
  externalQuickCommand,
  onSnapshotChange,
  onFinishChildSession,
  onRequestParentMode,
  onSaveLog,
  onExit,
  onOpenProgress,
}: ActivitySessionProps) {
  const isChildOnlyMode = mode === 'child';
  const isMatchPair = activity.kind === 'match-pair';
  const isRealWorldGuide = activity.kind === 'real-world-guide';
  const isTurnTaking = activity.kind === 'turn-taking';
  const isNeedChoice = activity.kind === 'need-choice';
  const isVisualSequence = activity.kind === 'visual-sequence';
  const turn = activity.turnInstructions;
  const isGreeting = activity.id === 'comm-greet-wave';
  const ballAction = activity.ballAction ?? 'lăn';
  const modalityOptions = isGreeting
    ? [MODALITY_OPTIONS[0]!, { value: 'gesture' as const, label: 'Vẫy tay' }, MODALITY_OPTIONS[2]!]
    : MODALITY_OPTIONS;
  const ballOutcomeOptions =
    ballAction === 'lăn'
      ? BALL_OUTCOME_OPTIONS
      : [
          { value: 'rolled-towards' as const, label: 'Bóng được ném về phía rổ' },
          { value: 'reached-basket' as const, label: 'Bóng vào rổ' },
        ];
  const hasSubSteps = Boolean(activity.subSteps && activity.subSteps.length >= 2);
  const isFineMotor = activity.id === 'motor-fine-sticker';
  const defaultTargetId = activity.options[0]?.id;

  const [phase, setPhase] = useState<SessionPhase>(initialSnapshot?.phase ?? 'prep');
  const [finishedAt, setFinishedAt] = useState(initialSnapshot?.finishedAt);
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [selectedOptionId, setSelectedOptionId] = useState<string | undefined>(
    initialSnapshot?.selectedOptionId ?? (isMatchPair ? defaultTargetId : undefined)
  );
  const [modality, setModality] = useState<CommunicationModality>(
    initialSnapshot?.modality ?? 'touch-card'
  );
  const [playMode, setPlayMode] = useState<PlayMode>(
    initialSnapshot?.playMode ?? (isRealWorldGuide ? 'real-objects' : 'screen')
  );
  const [supportLevel, setSupportLevel] = useState<SupportLevel>(
    initialSnapshot?.supportLevel ?? 'independent'
  );
  const [stepSupportLevels, setStepSupportLevels] = useState<Record<string, SupportLevel>>(() =>
    buildInitialStepSupport(activity, initialSnapshot?.stepSupportLevels)
  );
  const [guideStepIndex, setGuideStepIndex] = useState(initialSnapshot?.guideStepIndex ?? 0);
  const [currentTurn, setCurrentTurn] = useState<TurnActor>(
    initialSnapshot?.currentTurn ?? 'child'
  );
  const [ballOutcome, setBallOutcome] = useState<BallRollOutcome>(
    initialSnapshot?.ballOutcome ?? 'reached-basket'
  );
  const [parentConfirmed, setParentConfirmed] = useState(false);
  const [note, setNote] = useState(initialSnapshot?.note ?? '');
  const [isSaved, setIsSaved] = useState(false);
  const [childOutcomeStatus, setChildOutcomeStatus] = useState<'finished' | 'stopped-early'>(
    'finished'
  );
  const [showMeasurementCapture, setShowMeasurementCapture] = useState(false);
  const [draftMeasurement, setDraftMeasurement] = useState<SessionMeasurement | null>(null);
  const [measurementInputError, setMeasurementInputError] = useState(false);
  const [measurementSaveError, setMeasurementSaveError] = useState('');

  // Match-pair specific state
  const [targetOptionId, setTargetOptionId] = useState<string>(
    initialSnapshot?.targetOptionId || defaultTargetId || ''
  );
  const [isSwapped, setIsSwapped] = useState(initialSnapshot?.isSwapped ?? false);
  const [isMatched, setIsMatched] = useState(initialSnapshot?.isMatched ?? false);
  const [retryCount, setRetryCount] = useState(initialSnapshot?.retryCount ?? 0);
  const [lastWrongOptionId, setLastWrongOptionId] = useState<string | null>(null);
  const [arrangedStepIds, setArrangedStepIds] = useState<string[]>(
    initialSnapshot?.arrangedStepIds ?? []
  );
  const sequenceSteps = activity.sequenceSteps ?? [];
  const screenSequenceCompleted =
    sequenceSteps.length > 0 && arrangedStepIds.length >= sequenceSteps.length;

  useEffect(() => {
    if (!onSnapshotChange) {
      return;
    }
    onSnapshotChange({
      sessionId,
      activityId: activity.id,
      source,
      mode,
      taskId,
      practiceAgeGroup,
      phase,
      finishedAt,
      selectedOptionId,
      modality,
      playMode,
      supportLevel,
      stepSupportLevels,
      guideStepIndex,
      currentTurn,
      targetOptionId,
      isSwapped,
      isMatched,
      retryCount,
      ballOutcome,
      arrangedStepIds,
      screenSequenceCompleted,
      note,
    });
  }, [
    onSnapshotChange,
    sessionId,
    activity.id,
    source,
    mode,
    taskId,
    practiceAgeGroup,
    phase,
    finishedAt,
    selectedOptionId,
    modality,
    playMode,
    supportLevel,
    stepSupportLevels,
    guideStepIndex,
    currentTurn,
    targetOptionId,
    isSwapped,
    isMatched,
    retryCount,
    ballOutcome,
    arrangedStepIds,
    screenSequenceCompleted,
    note,
  ]);

  const group = getSkillGroupById(activity.groupId);
  const targetOption =
    activity.options.find((opt) => opt.id === targetOptionId) ?? activity.options[0];
  const selectedOption = activity.options.find((opt) => opt.id === selectedOptionId);

  useEffect(() => () => stopVietnameseSpeech(), []);

  const speakCase = (event: ActivitySpeechEvent, enabledOverride?: boolean) => {
    const phrase = buildActivitySpeechText(event);
    speakVietnamese(phrase, { enabled: enabledOverride ?? soundEnabled });
  };

  const getCurrentChildCue = () => {
    if (isRealWorldGuide) {
      const steps = activity.guideSteps ?? [];
      if (activity.guideCompletion && guideStepIndex >= steps.length) {
        return buildActivitySpeechText({
          type: 'guide-complete',
          stepTitle: activity.guideCompletion.title,
          stepCaption: activity.guideCompletion.caption,
        });
      }
      const activeStep = steps[guideStepIndex] ?? steps[0];
      if (activeStep) {
        return buildActivitySpeechText({
          type: 'guide-step',
          stepIndex: guideStepIndex,
          stepTitle: activeStep.title,
          stepCaption: activeStep.caption,
        });
      }
    }
    if (isTurnTaking) {
      return buildActivitySpeechText({
        type: 'start-child',
        childPrompt: activity.childPrompt,
        turnActor: currentTurn,
      });
    }
    if (isMatchPair && targetOption) {
      return buildActivitySpeechText({
        type: 'start-child',
        childPrompt: activity.childPrompt,
        targetLabel: targetOption.label,
      });
    }
    return activity.childPrompt;
  };

  const stepSummaries: StepSupportSummary[] | undefined =
    hasSubSteps && activity.subSteps
      ? activity.subSteps.map((sub) => ({
          id: sub.id,
          label: sub.label,
          supportLevel: stepSupportLevels[sub.id] ?? activity.defaultStepSupport ?? 'independent',
        }))
      : undefined;

  const effectiveSupportLevel = stepSummaries
    ? deriveOverallStepSupportLevel(stepSummaries.map((s) => s.supportLevel))
    : supportLevel;

  function summarizeObservation(): string {
    if (turn) return formatTurnTakingSummary(supportLevel, note, activity.title, turn.action);
    if (isNeedChoice) return formatNeedChoiceSummary(selectedOption, supportLevel, activity.title);
    if (isFineMotor)
      return formatMotorFineSummary(stepSupportLevels.peel!, stepSupportLevels.place!);
    if (stepSummaries) return formatStepSequenceSummary(activity.title, stepSummaries);
    if (activity.supportsBallOutcome)
      return formatMotorGrossSummary(ballOutcome, supportLevel, ballAction);
    if (isMatchPair)
      return formatMatchPairSummary(selectedOption, playMode, supportLevel, retryCount);
    if (isRealWorldGuide)
      return formatObservedAction(activity.title.toLocaleLowerCase('vi'), supportLevel);
    if (isGreeting) {
      const actions: Record<CommunicationModality, string> = {
        gesture: 'vẫy tay chào',
        spoken: 'nói lời chào',
        'point-real': 'chào bố mẹ bằng cử chỉ',
        'touch-card': selectedOption ? `chạm thẻ “${selectedOption.label}”` : 'chọn cách chào',
      };
      return formatObservedAction(actions[modality], supportLevel);
    }
    return formatCommunicationSummary(selectedOption, modality, supportLevel);
  }

  const summaryPreview = summarizeObservation();
  const confirmation = isTurnTaking
    ? 'quan sát con tham gia trao lượt'
    : isRealWorldGuide
      ? 'quan sát con thực hành ngoài đời'
      : isGreeting
        ? 'quan sát lời chào hoặc cử chỉ'
        : isMatchPair
          ? playMode === 'real-objects'
            ? 'quan sát con ghép đôi tất thật'
            : 'quan sát con ghép thẻ trên màn hình'
          : 'đưa món đồ thật cho con';

  const handleToggleSound = () => {
    const nextEnabled = !soundEnabled;
    setSoundEnabled(nextEnabled);
    if (!nextEnabled) {
      stopVietnameseSpeech(true);
      return;
    }
    speakCase(
      {
        type: 'toggle-on',
        phase,
        isChildOnlyMode,
        title: activity.title,
        parentInstruction: activity.parentInstruction,
        childPrepPrompt: activity.childPrepPrompt,
        childPrompt: activity.childPrompt,
        activeChildCue: getCurrentChildCue(),
        childOutcomeStatus,
      },
      true
    );
  };

  const handleStartChild = () => {
    setPlayMode(isRealWorldGuide ? 'real-objects' : 'screen');
    setPhase('child');
    const firstStep = isRealWorldGuide ? activity.guideSteps?.[0] : undefined;
    speakCase({
      type: 'start-child',
      childPrompt: activity.childPrompt,
      stepTitle: firstStep?.title,
      stepCaption: firstStep?.caption,
      turnActor: isTurnTaking ? currentTurn : undefined,
      targetLabel: isMatchPair && targetOption ? targetOption.label : undefined,
    });
  };

  const handleGuideStepChange = (nextIndex: number) => {
    setGuideStepIndex(nextIndex);
    const steps = activity.guideSteps ?? [];
    if (activity.guideCompletion && nextIndex >= steps.length) {
      speakCase({
        type: 'guide-complete',
        stepTitle: activity.guideCompletion.title,
        stepCaption: activity.guideCompletion.caption,
      });
      return;
    }
    const nextStep = steps[nextIndex] ?? steps[0];
    if (nextStep) {
      speakCase({
        type: 'guide-step',
        stepIndex: nextIndex,
        stepTitle: nextStep.title,
        stepCaption: nextStep.caption,
      });
    }
  };

  const handlePauseToRest = () => {
    setPhase('resting');
    if (isChildOnlyMode) {
      stopVietnameseSpeech();
    } else {
      speakCase({ type: 'pause-rest' });
    }
  };

  const handleResumeFromRest = () => {
    setPhase('child');
    speakCase({
      type: 'resume-play',
      activePrompt: getCurrentChildCue(),
    });
  };

  const handleSwitchTurn = () => {
    const nextTurn: TurnActor = currentTurn === 'child' ? 'parent' : 'child';
    setCurrentTurn(nextTurn);
    speakCase({ type: 'turn-switch', nextTurn });
  };

  const handleSelectChildChoice = (optionId: string, spokenLabel: string) => {
    setSelectedOptionId(optionId);
    setModality('touch-card');
    setSupportLevel('independent');
    setIsSaved(false);
    speakCase({ type: 'choice-selected', optionLabel: spokenLabel });
  };

  const handleSelectMatchOption = (optionId: string) => {
    if (!targetOption) {
      return;
    }
    setIsSaved(false);
    if (optionId === targetOption.id) {
      setIsMatched(true);
      setLastWrongOptionId(null);
      setSelectedOptionId(targetOption.id);
      setPlayMode('screen');
      setSupportLevel(retryCount > 0 ? 'prompted' : 'independent');
      speakCase({ type: 'match-correct', targetLabel: targetOption.label });
      return;
    }

    setRetryCount((prev) => prev + 1);
    setLastWrongOptionId(optionId);
    speakCase({ type: 'match-wrong' });
  };

  const handleSwitchTarget = () => {
    if (activity.options.length < 2) {
      return;
    }
    const nextTarget =
      activity.options.find((opt) => opt.id !== targetOptionId) ?? activity.options[0]!;
    setTargetOptionId(nextTarget.id);
    setSelectedOptionId(nextTarget.id);
    setIsMatched(false);
    setLastWrongOptionId(null);
    setRetryCount(0);
    setIsSaved(false);
    speakCase({ type: 'match-switch-target', targetLabel: nextTarget.label });
  };

  const openParentLog = () => {
    setFinishedAt((previous) => previous ?? new Date().toISOString());
    setPhase('parent-log');
  };

  const handleOffScreenChoice = (observedModality: CommunicationModality) => {
    const observedOption = isGreeting
      ? observedModality === 'gesture'
        ? 'wave-hand'
        : 'say-hello'
      : undefined;
    setSelectedOptionId(observedOption);
    setModality(observedModality);
    setSupportLevel('independent');
    speakCase({ type: 'choice-offscreen' });
    openParentLog();
  };

  const handleStartRealObjects = () => {
    setPlayMode('real-objects');
    setSupportLevel('independent');
    setIsSaved(false);
    if (isChildOnlyMode) {
      finishChildOutcome('finished', true, { playMode: 'real-objects' });
    } else {
      openParentLog();
    }
    speakCase({ type: 'start-real-objects' });
  };

  const handleMarkWholeSessionNotDone = () => {
    setSupportLevel('not-done');
    if (activity.subSteps) {
      const next: Record<string, SupportLevel> = {};
      for (const sub of activity.subSteps) {
        next[sub.id] = 'not-done';
      }
      setStepSupportLevels(next);
    }
    setIsSaved(false);
  };

  const finishChildOutcome = (
    outcomeStatus: 'finished' | 'stopped-early',
    skipSpeech = false,
    observation?: Partial<
      Pick<PendingActivitySession, 'modality' | 'playMode' | 'selectedOptionId'>
    >
  ) => {
    if (onFinishChildSession) {
      const stoppedStep =
        outcomeStatus === 'stopped-early' && activity.guideSteps
          ? activity.guideSteps[guideStepIndex]?.title
          : undefined;
      onFinishChildSession({
        id: sessionId,
        activityId: activity.id,
        activityTitle: activity.title,
        activityBadge: activity.badgeLabel,
        groupId: activity.groupId,
        groupTitle: group?.title ?? 'Kỹ năng tại nhà',
        taskId,
        goalId: goalId ?? activity.goalId,
        goalVersion: goalVersion ?? activity.goalVersion,
        practiceAgeGroup,
        source,
        supportLevel: outcomeStatus === 'stopped-early' ? 'not-done' : effectiveSupportLevel,
        finishedAt: new Date().toISOString(),
        outcomeStatus,
        stoppedStepLabel: stoppedStep,
        selectedOptionId,
        modality: activity.kind === 'choice' && selectedOptionId ? modality : undefined,
        playMode: isMatchPair ? playMode : isRealWorldGuide ? 'real-objects' : undefined,
        retryCount: isMatchPair ? retryCount : undefined,
        stepSupportLevels: hasSubSteps ? stepSupportLevels : undefined,
        ballOutcome: activity.supportsBallOutcome ? ballOutcome : undefined,
        arrangedStepIds: isVisualSequence ? arrangedStepIds : undefined,
        screenSequenceCompleted: isVisualSequence ? screenSequenceCompleted : undefined,
        note: note.trim() ? note.trim() : undefined,
        ...observation,
      });
    }
    setChildOutcomeStatus(outcomeStatus);
    setPhase('child-done');
    if (!skipSpeech) {
      speakCase({
        type: 'complete-child',
        isChildOnlyMode: true,
        outcomeStatus,
      });
    }
  };

  const handleCompleteChildStage = () => {
    if (isChildOnlyMode) {
      finishChildOutcome('finished');
    } else {
      openParentLog();
      speakCase({
        type: 'complete-child',
        isChildOnlyMode: false,
        outcomeStatus: 'finished',
      });
    }
  };

  const handlePauseAndLog = () => {
    if (isChildOnlyMode) {
      finishChildOutcome('stopped-early');
      return;
    }
    if (!hasSubSteps) {
      handleMarkWholeSessionNotDone();
    }
    openParentLog();
    speakCase({
      type: 'complete-child',
      isChildOnlyMode: false,
      outcomeStatus: 'stopped-early',
    });
  };

  const quickCommandHandlersRef = useRef({
    rest: handlePauseToRest,
    stop: handlePauseAndLog,
  });
  quickCommandHandlersRef.current = {
    rest: handlePauseToRest,
    stop: handlePauseAndLog,
  };
  const lastQuickCommandNonceRef = useRef<number | null>(externalQuickCommand?.nonce ?? null);

  useEffect(() => {
    if (!externalQuickCommand) {
      return;
    }
    if (lastQuickCommandNonceRef.current === externalQuickCommand.nonce) {
      return;
    }
    lastQuickCommandNonceRef.current = externalQuickCommand.nonce;
    if (externalQuickCommand.type === 'rest') {
      if (phase === 'child' || phase === 'prep') {
        quickCommandHandlersRef.current.rest();
      }
      return;
    }
    if (externalQuickCommand.type === 'stop') {
      if (phase === 'child' || phase === 'resting' || phase === 'prep') {
        quickCommandHandlersRef.current.stop();
      }
    }
  }, [externalQuickCommand, phase]);

  const handleSave = () => {
    if (showMeasurementCapture && measurementInputError) {
      setMeasurementSaveError('Vui lòng nhập số nguyên không âm hợp lệ cho các ô đo lường.');
      return;
    }
    setMeasurementSaveError('');
    const confirmedAt = new Date().toISOString();
    const log: ActivitySessionLog = {
      id: sessionId,
      activityId: activity.id,
      activityTitle: activity.title,
      activityBadge: activity.badgeLabel,
      groupId: activity.groupId,
      groupTitle: group?.title ?? 'Kỹ năng tại nhà',
      source,
      taskId,
      goalId: goalId ?? activity.goalId,
      goalVersion: goalVersion ?? activity.goalVersion,
      practiceAgeGroup,
      difficultyLabel,
      usualSupportCondition,
      completedAt: finishedAt ?? confirmedAt,
      confirmedAt,
      supportLevel: effectiveSupportLevel,
      summaryText: summaryPreview,
      selectedOptionId,
      modality: activity.kind === 'choice' ? modality : undefined,
      playMode: isMatchPair ? playMode : isRealWorldGuide ? 'real-objects' : undefined,
      retryCount: isMatchPair ? retryCount : undefined,
      stepSupportLevels: hasSubSteps ? stepSupportLevels : undefined,
      stepSummaries,
      ballOutcome: activity.supportsBallOutcome ? ballOutcome : undefined,
      parentGaveToy: parentConfirmed,
      arrangedStepIds: isVisualSequence ? arrangedStepIds : undefined,
      screenSequenceCompleted: isVisualSequence ? screenSequenceCompleted : undefined,
      note: !isTurnTaking && note.trim() ? note.trim() : undefined,
      measurement: showMeasurementCapture && draftMeasurement ? draftMeasurement : undefined,
    };
    onSaveLog(log);
    setIsSaved(true);
  };

  const soundButton = (
    <Button variant="secondary" onClick={handleToggleSound} className="activity-sound-btn">
      {soundEnabled ? (
        <Volume2 size={16} aria-hidden="true" />
      ) : (
        <VolumeX size={16} aria-hidden="true" />
      )}
      {soundEnabled ? 'Âm thanh: Đang bật' : 'Âm thanh: Đang tắt'}
    </Button>
  );

  const parentSwitchButton =
    isChildOnlyMode && onRequestParentMode ? (
      <Button variant="secondary" onClick={onRequestParentMode} className="child-parent-switch-btn">
        <Lock size={14} aria-hidden="true" />
        Dành cho bố mẹ
      </Button>
    ) : null;

  if (phase === 'prep') {
    if (isChildOnlyMode) {
      return (
        <section aria-label="Chuẩn bị chơi cùng con" className="activity-session">
          <div className="activity-session__topbar">
            <Button variant="secondary" onClick={onExit}>
              <ArrowLeft size={16} aria-hidden="true" />
              Quay lại
            </Button>
            <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap' }}>
              {soundButton}
              {parentSwitchButton}
            </div>
          </div>

          <Card className="child-prep-card">
            <img
              src={activity.childImage}
              alt={activity.childTitle}
              className="child-prep-card__img"
            />
            <h2 style={{ fontSize: '1.35rem', fontWeight: 800, textAlign: 'center' }}>
              {activity.childTitle}
            </h2>
            <p className="child-prep-card__prompt">{activity.childPrepPrompt}</p>
            {practiceInstruction ? (
              <details className="activity-instruction-box">
                <summary>Bố mẹ xem cách tập</summary>
                <p>{practiceInstruction}</p>
              </details>
            ) : null}

            {isTurnTaking ? (
              <div className="activity-log-field" style={{ alignItems: 'center' }}>
                <span className="activity-log-field__label">Ai bắt đầu trước?</span>
                <div className="pill-group" role="group" aria-label="Chọn người bắt đầu">
                  {activity.options.map((opt) => {
                    const actor = opt.id as TurnActor;
                    const active = currentTurn === actor;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        aria-pressed={active}
                        className={`pill-btn ${active ? 'pill-btn--active' : ''}`}
                        onClick={() => setCurrentTurn(actor)}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : null}

            <Button className="activity-start-btn" onClick={handleStartChild}>
              <Play size={18} aria-hidden="true" />
              Bắt đầu
            </Button>
          </Card>
        </section>
      );
    }

    const previewItems = isRealWorldGuide
      ? (activity.guideSteps ?? []).map((step) => ({
          id: step.id,
          label: step.title,
          image: step.image,
          alt: step.alt,
        }))
      : isVisualSequence
        ? sequenceSteps.map((step) => ({
            id: step.id,
            label: step.title,
            image: step.image,
            alt: step.alt,
          }))
        : activity.options;

    return (
      <section aria-label="Chuẩn bị hoạt động cùng con" className="activity-session">
        <div className="activity-session__topbar">
          <Button variant="secondary" onClick={onExit}>
            <ArrowLeft size={16} aria-hidden="true" />
            Quay lại
          </Button>
          {soundButton}
        </div>

        <div className="activity-mascot-banner">
          <img
            src={APP_ILLUSTRATIONS.mascot}
            alt="Linh vật Cầu Vồng chào cả nhà"
            className="activity-mascot-banner__img"
          />
          <div>
            <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
              <Badge tone="info">{group?.title ?? 'Kỹ năng tại nhà'}</Badge>
              {activity.badgeLabel ? <Badge tone="warning">{activity.badgeLabel}</Badge> : null}
            </div>
            <p style={{ fontSize: '0.86rem', fontWeight: 700, marginTop: '0.25rem' }}>
              Cầu Vồng chào cả nhà! Cùng chuẩn bị đồ quen thuộc trước khi mời con chơi nhé.
            </p>
          </div>
        </div>

        <Card>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 800 }}>{activity.title}</h2>
            <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>{activity.goal}</p>
          </div>

          <div className="activity-prep-box">
            <h3 style={{ fontSize: '0.92rem', fontWeight: 800 }}>Đồ dùng cần chuẩn bị</h3>
            <ul className="symptom-list">
              {activity.prepMaterials.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>

          <div className="activity-instruction-box">
            <strong>Hướng dẫn cho bố mẹ:</strong> {activity.parentInstruction}
          </div>
          {practiceInstruction ? (
            <div className="activity-instruction-box">
              <strong>Cách tập gợi ý:</strong> {practiceInstruction}
            </div>
          ) : null}

          {previewItems.length > 0 ? (
            <div>
              <div
                style={{
                  fontSize: '0.82rem',
                  fontWeight: 700,
                  color: 'var(--text-secondary)',
                  marginBottom: '0.5rem',
                }}
              >
                {isRealWorldGuide
                  ? 'Hình minh họa đồ dùng & thao tác:'
                  : turn
                    ? `${turn.object} và hai thẻ lượt:`
                    : 'Hai thẻ hình sẽ hiển thị cho con:'}
              </div>
              {turn ? (
                <div className="turn-prep-row">
                  <div className="activity-card activity-card--preview">
                    <img src={turn.image} alt={turn.object} className="activity-card__img" />
                    <span className="activity-card__label" style={{ fontSize: '0.95rem' }}>
                      {turn.object}
                    </span>
                  </div>
                  {previewItems.map((item) => (
                    <div key={item.id} className="activity-card activity-card--preview">
                      <img src={item.image} alt={item.alt} className="activity-card__img" />
                      <span className="activity-card__label" style={{ fontSize: '0.95rem' }}>
                        {item.label}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <div
                  className={
                    previewItems.length === 1
                      ? 'activity-single-preview'
                      : previewItems.length >= 3
                        ? 'activity-three-preview'
                        : 'activity-choice-grid'
                  }
                >
                  {previewItems.map((item) => (
                    <div key={item.id} className="activity-card activity-card--preview">
                      <img
                        src={item.image}
                        alt={item.alt}
                        className={
                          isRealWorldGuide ? 'guide-step-preview-img' : 'activity-card__img'
                        }
                      />
                      <span className="activity-card__label" style={{ fontSize: '0.95rem' }}>
                        {item.label}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : null}

          {isTurnTaking ? (
            <div className="activity-log-field">
              <span className="activity-log-field__label">Chọn người bắt đầu</span>
              <div className="pill-group" role="group" aria-label="Chọn người bắt đầu">
                {activity.options.map((opt) => {
                  const actor = opt.id as TurnActor;
                  const active = currentTurn === actor;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      aria-pressed={active}
                      className={`pill-btn ${active ? 'pill-btn--active' : ''}`}
                      onClick={() => setCurrentTurn(actor)}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>
          ) : null}

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.65rem' }}>
            <Button className="activity-start-btn" onClick={handleStartChild}>
              <Play size={18} aria-hidden="true" />
              Bắt đầu cùng con
            </Button>
            {activity.supportsRealObjects ? (
              <Button
                variant="secondary"
                className="activity-start-btn"
                onClick={handleStartRealObjects}
              >
                Chơi bằng tất thật
              </Button>
            ) : null}
          </div>
        </Card>
      </section>
    );
  }

  if (phase === 'resting') {
    return (
      <section aria-label="Tạm nghỉ cùng con" className="activity-session">
        <div className="activity-session__topbar">
          <div />
          {parentSwitchButton}
        </div>
        <Card className="activity-rest-card">
          <img
            src={APP_ILLUSTRATIONS.mascot}
            alt="Cầu Vồng đồng hành khi con nghỉ"
            className="activity-rest-card__img"
          />
          <h2 style={{ fontSize: '1.25rem', fontWeight: 800 }}>
            Không sao đâu, mình nghỉ một chút nhé!
          </h2>
          <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', maxWidth: '28rem' }}>
            {isChildOnlyMode
              ? 'Con có thể chơi tiếp hoặc dừng ở đây.'
              : 'Khi con thoải mái hơn, bố mẹ có thể quay lại trò chơi hoặc lưu lại phần con đã làm hôm nay.'}
          </p>
          <div className="activity-rest-card__actions">
            <Button onClick={handleResumeFromRest}>
              <Play size={16} aria-hidden="true" />
              Tiếp tục chơi
            </Button>
            <Button variant="secondary" onClick={handlePauseAndLog}>
              {isChildOnlyMode ? 'Dừng chơi' : 'Ghi nhận & kết thúc buổi'}
            </Button>
          </div>
        </Card>
      </section>
    );
  }

  if (phase === 'child-done') {
    return (
      <section aria-label="Hoàn thành lượt chơi" className="activity-session">
        <div className="activity-session__topbar">
          <div />
          {parentSwitchButton}
        </div>
        <Card className="activity-rest-card">
          <img
            src={APP_ILLUSTRATIONS.celebration}
            alt="Cầu Vồng chúc mừng con"
            className="celebration-banner__img"
          />
          <h2 style={{ fontSize: '1.3rem', fontWeight: 800 }}>
            {childOutcomeStatus === 'finished'
              ? 'Hoan hô! Con đã chơi rất ngoan!'
              : 'Mình nghỉ ngơi nhé!'}
          </h2>
          <p style={{ fontSize: '0.92rem', color: 'var(--text-secondary)', maxWidth: '28rem' }}>
            Con có thể về Góc của con.
          </p>
          <div className="activity-rest-card__actions">
            <Button onClick={onExit} className="activity-start-btn">
              Về Góc của con
            </Button>
          </div>
        </Card>
      </section>
    );
  }

  if (phase === 'child') {
    return (
      <section
        aria-label="Màn hình thực hành của trẻ"
        className="activity-session activity-child-screen"
      >
        <div className="activity-session__topbar">
          <Button variant="secondary" className="activity-rest-btn" onClick={handlePauseToRest}>
            <PauseCircle size={18} aria-hidden="true" />
            Con muốn nghỉ
          </Button>
          <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap' }}>
            {soundEnabled ? (
              <Button
                variant="secondary"
                className="activity-sound-btn"
                onClick={() =>
                  speakCase({
                    type: 'replay-child',
                    activeChildCue: getCurrentChildCue(),
                  })
                }
              >
                <Volume2 size={16} aria-hidden="true" />
                Nghe lại
              </Button>
            ) : null}
            {soundButton}
            {parentSwitchButton}
          </div>
        </div>

        {turn ? (
          <TurnTakingChildStage
            prompt={activity.childPrompt}
            instructions={turn}
            currentTurn={currentTurn}
            options={activity.options}
            onSwitchTurn={handleSwitchTurn}
            onFinishToParent={handleCompleteChildStage}
          />
        ) : isNeedChoice ? (
          <NeedChoiceChildStage
            childMode={isChildOnlyMode}
            prompt={activity.childPrompt}
            options={activity.options}
            selectedOptionId={selectedOptionId}
            needResponses={activity.needResponses}
            onSelectChoice={handleSelectChildChoice}
            onFinish={handleCompleteChildStage}
          />
        ) : isVisualSequence ? (
          <VisualSequenceChildStage
            childMode={isChildOnlyMode}
            prompt={activity.childPrompt}
            steps={sequenceSteps}
            arrangedStepIds={arrangedStepIds}
            onToggleStepInOrder={(stepId) => {
              setArrangedStepIds((prev) =>
                prev.includes(stepId) ? prev.filter((id) => id !== stepId) : [...prev, stepId]
              );
              setIsSaved(false);
            }}
            onResetOrder={() => {
              setArrangedStepIds([]);
              setIsSaved(false);
            }}
            onFinish={handleCompleteChildStage}
          />
        ) : isRealWorldGuide ? (
          <RealWorldGuideChildStage
            childMode={isChildOnlyMode}
            prompt={activity.childPrompt}
            steps={activity.guideSteps ?? []}
            completionStep={activity.guideCompletion}
            stepIndex={guideStepIndex}
            prevLabel={activity.prevLabel}
            nextLabel={activity.nextLabel}
            onChangeStep={handleGuideStepChange}
            onContinueToParent={handleCompleteChildStage}
          />
        ) : isMatchPair && targetOption ? (
          <MatchPairChildStage
            childMode={isChildOnlyMode}
            prompt={activity.childPrompt}
            options={activity.options}
            targetOption={targetOption}
            isSwapped={isSwapped}
            isMatched={isMatched}
            retryCount={retryCount}
            lastWrongOptionId={lastWrongOptionId}
            onSelectOption={handleSelectMatchOption}
            onSwapPositions={() => setIsSwapped((prev) => !prev)}
            onSwitchTarget={handleSwitchTarget}
            onSwitchToRealObjects={handleStartRealObjects}
            onContinueToParent={handleCompleteChildStage}
          />
        ) : (
          <>
            <div className="activity-child-stage">
              <h2 className="activity-child-prompt">{activity.childPrompt}</h2>

              <div className="activity-choice-grid" role="group" aria-label="Lựa chọn của con">
                {activity.options.map((opt) => {
                  const isSelected = selectedOptionId === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      aria-pressed={isSelected}
                      className={`activity-card activity-card--interactive ${isSelected ? 'activity-card--selected' : ''}`}
                      onClick={() => handleSelectChildChoice(opt.id, opt.label)}
                    >
                      <img src={opt.image} alt={opt.alt} className="activity-card__img" />
                      <span className="activity-card__label">{opt.label}</span>
                      {isSelected ? (
                        <span className="activity-card__picked">
                          <Check size={14} aria-hidden="true" />
                          Con chọn
                        </span>
                      ) : null}
                    </button>
                  );
                })}
              </div>

              {selectedOption || isChildOnlyMode ? (
                <div className="activity-child-confirm">
                  {selectedOption && (
                    <p style={{ fontWeight: 800, fontSize: '0.96rem' }}>
                      Con đã chọn: <span>{selectedOption.label}</span>
                    </p>
                  )}
                  <Button className="activity-start-btn" onClick={handleCompleteChildStage}>
                    {isChildOnlyMode ? 'Xong lượt chơi' : 'Chuyển sang bước phụ huynh'}
                    <ArrowRight size={17} aria-hidden="true" />
                  </Button>
                </div>
              ) : null}
            </div>

            {!isChildOnlyMode && (
              <aside
                className="activity-parent-escape"
                aria-label="Ghi nhận ngoài màn hình dành cho phụ huynh"
              >
                <span
                  style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', fontWeight: 700 }}
                >
                  Dành cho bố mẹ (khi con làm ngoài màn hình):
                </span>
                <Button
                  variant="secondary"
                  onClick={() => handleOffScreenChoice(isGreeting ? 'gesture' : 'point-real')}
                >
                  {isGreeting ? 'Con chào bằng cử chỉ' : 'Con chỉ vào đồ thật'} → Ghi nhận
                </Button>
                <Button variant="secondary" onClick={() => handleOffScreenChoice('spoken')}>
                  Con nói ngoài màn hình → Ghi nhận
                </Button>
              </aside>
            )}
          </>
        )}
      </section>
    );
  }

  return (
    <section aria-label="Phụ huynh xác nhận và ghi nhận buổi chơi" className="activity-session">
      <div className="activity-session__topbar">
        <Button variant="secondary" onClick={() => setPhase('child')}>
          <ArrowLeft size={16} aria-hidden="true" />
          Quay lại màn hình trẻ
        </Button>
        <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
          {activity.badgeLabel ? <Badge tone="warning">{activity.badgeLabel}</Badge> : null}
          <Badge tone="info">{activity.title}</Badge>
        </div>
      </div>

      <Card>
        <div className="activity-instruction-box">
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.55rem' }}>
            <HandHeart
              size={20}
              color="#0284c7"
              style={{ flexShrink: 0, marginTop: 2 }}
              aria-hidden="true"
            />
            <div>
              <strong>Bước của bố mẹ:</strong> {activity.parentActionReminder}
            </div>
          </div>
        </div>

        {activity.supportsRealObjects ? (
          <div className="activity-log-field">
            <span className="activity-log-field__label">Hình thức chơi</span>
            <div className="pill-group" role="group" aria-label="Chọn hình thức chơi">
              <button
                type="button"
                aria-pressed={playMode === 'screen'}
                className={`pill-btn ${playMode === 'screen' ? 'pill-btn--active' : ''}`}
                onClick={() => {
                  setPlayMode('screen');
                  setIsSaved(false);
                }}
              >
                Ghép thẻ trên màn hình
              </button>
              <button
                type="button"
                aria-pressed={playMode === 'real-objects'}
                className={`pill-btn ${playMode === 'real-objects' ? 'pill-btn--active' : ''}`}
                onClick={() => {
                  setPlayMode('real-objects');
                  setIsSaved(false);
                }}
              >
                Chơi bằng tất thật
              </button>
            </div>
          </div>
        ) : null}

        <div>
          <Button
            variant={parentConfirmed ? 'primary' : 'secondary'}
            aria-pressed={parentConfirmed}
            onClick={() => {
              setParentConfirmed((prev) => !prev);
              setIsSaved(false);
            }}
          >
            <CheckCircle2 size={16} aria-hidden="true" />
            {parentConfirmed ? 'Đã' : 'Xác nhận đã'} {confirmation}
          </Button>
        </div>

        {activity.supportsBallOutcome ? (
          <div className="activity-log-field">
            <span className="activity-log-field__label">
              1. Kết quả {ballAction} bóng quan sát được
            </span>
            <div
              className="pill-group"
              role="group"
              aria-label={`Kết quả ${ballAction} bóng quan sát được`}
            >
              {ballOutcomeOptions.map((opt) => {
                const active = ballOutcome === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    aria-pressed={active}
                    className={`pill-btn ${active ? 'pill-btn--active' : ''}`}
                    onClick={() => {
                      setBallOutcome(opt.value);
                      setIsSaved(false);
                    }}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>
        ) : null}

        {isVisualSequence ? (
          <div className="activity-log-field">
            <span className="activity-log-field__label">
              Kết quả xếp hình trên màn hình (tập làm quen ban ngày)
            </span>
            <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
              {screenSequenceCompleted
                ? `Con đã xếp đủ ${sequenceSteps.length}/${sequenceSteps.length} bước trên màn hình.`
                : `Con mới xếp ${arrangedStepIds.length}/${sequenceSteps.length} bước trên màn hình.`}
            </p>
            <span className="activity-log-field__label" style={{ marginTop: '0.35rem' }}>
              Thực hành ngoài đời buổi tối (bố mẹ xác nhận riêng từng bước)
            </span>
          </div>
        ) : null}

        {activity.options.length > 0 && !isTurnTaking ? (
          <div className="activity-log-field">
            <span className="activity-log-field__label">
              {isMatchPair
                ? '1. Đôi tất đã ghép'
                : isGreeting
                  ? '1. Cách chào đã chọn'
                  : isNeedChoice
                    ? '1. Nhu cầu con đã bày tỏ'
                    : '1. Món con đã chọn'}
            </span>
            <div className="pill-group" role="group" aria-label="Chọn nội dung thực hành">
              {activity.options.map((opt) => {
                const active = selectedOptionId === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    aria-pressed={active}
                    className={`pill-btn ${active ? 'pill-btn--active' : ''}`}
                    onClick={() => {
                      setSelectedOptionId(opt.id);
                      setIsSaved(false);
                    }}
                  >
                    {opt.parentLabel}
                  </button>
                );
              })}
            </div>
          </div>
        ) : null}

        {activity.kind === 'choice' ? (
          <div className="activity-log-field">
            <span className="activity-log-field__label">2. Cách con bày tỏ</span>
            <div className="pill-group" role="group" aria-label="Cách con bày tỏ">
              {modalityOptions.map((opt) => {
                const active = modality === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    aria-pressed={active}
                    className={`pill-btn ${active ? 'pill-btn--active' : ''}`}
                    onClick={() => {
                      setModality(opt.value);
                      setIsSaved(false);
                    }}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>
        ) : null}

        {hasSubSteps && activity.subSteps ? (
          <>
            {activity.subSteps.map((sub, idx) => {
              const currentVal =
                stepSupportLevels[sub.id] ?? activity.defaultStepSupport ?? 'independent';
              return (
                <div key={sub.id} className="activity-log-field">
                  <span className="activity-log-field__label">
                    {idx + 1}. Mức hỗ trợ: {sub.label.toLowerCase()}
                  </span>
                  <div
                    className="pill-group"
                    role="group"
                    aria-label={`Mức hỗ trợ ${sub.label.toLowerCase()}`}
                  >
                    {SUPPORT_LEVEL_OPTIONS.map((opt) => {
                      const active = currentVal === opt.value;
                      return (
                        <button
                          key={opt.value}
                          type="button"
                          aria-pressed={active}
                          className={`pill-btn ${active ? 'pill-btn--active' : ''}`}
                          onClick={() => {
                            setStepSupportLevels((prev) => ({ ...prev, [sub.id]: opt.value }));
                            setIsSaved(false);
                          }}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}

            <div>
              <Button variant="secondary" onClick={handleMarkWholeSessionNotDone}>
                Đánh dấu cả buổi: Chưa thực hiện
              </Button>
            </div>
          </>
        ) : (
          <div className="activity-log-field">
            <span className="activity-log-field__label">
              {activity.kind === 'choice' ? '3. Mức hỗ trợ' : '2. Mức hỗ trợ'}
            </span>
            <div className="pill-group" role="group" aria-label="Chọn mức hỗ trợ">
              {SUPPORT_LEVEL_OPTIONS.map((opt) => {
                const active = supportLevel === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    aria-pressed={active}
                    className={`pill-btn ${active ? 'pill-btn--active' : ''}`}
                    onClick={() => {
                      setSupportLevel(opt.value);
                      setIsSaved(false);
                    }}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        <div className="activity-log-field">
          <Button
            variant="secondary"
            onClick={() => {
              setShowMeasurementCapture((prev) => !prev);
              setMeasurementSaveError('');
              setIsSaved(false);
            }}
          >
            {showMeasurementCapture
              ? 'Ẩn đo lường mục tiêu'
              : 'Ghi đo lường kết quả mục tiêu (tùy chọn)'}
          </Button>
          {showMeasurementCapture ? (
            <SessionReviewForm
              mode={activity.measurementMode ?? (hasSubSteps ? 'steps' : 'counts')}
              unitLabel={
                activity.measurementUnit ??
                ((activity.measurementMode ?? (hasSubSteps ? 'steps' : 'counts')) === 'steps'
                  ? 'bước'
                  : 'lượt')
              }
              initialSteps={(activity.subSteps ?? []).map((sub) => ({
                id: sub.id,
                label: sub.label,
                status: 'unobserved' as const,
              }))}
              initialStoppedEarly={childOutcomeStatus === 'stopped-early'}
              hideActions
              onChange={(next, hasInvalid) => {
                setDraftMeasurement(next);
                setMeasurementInputError(hasInvalid);
                if (!hasInvalid) {
                  setMeasurementSaveError('');
                }
                setIsSaved(false);
              }}
              onSubmit={() => {}}
            />
          ) : null}
          {measurementSaveError ? (
            <p className="error-text" role="alert">
              {measurementSaveError}
            </p>
          ) : null}
        </div>

        <div className="activity-log-preview">
          <span style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-secondary)' }}>
            Xem trước nhật ký:
          </span>
          <strong style={{ fontSize: '0.98rem' }}>{summaryPreview}</strong>
        </div>

        <div className="activity-log-field">
          <label htmlFor="activity-note-input" className="activity-log-field__label">
            {isTurnTaking ? 'Quan sát của bố mẹ' : 'Ghi chú thêm (không bắt buộc)'}
          </label>
          {isTurnTaking ? (
            <div className="pill-group" role="group" aria-label="Gợi ý câu quan sát">
              {turn?.observations.map((suggestion) => (
                <button
                  key={suggestion}
                  type="button"
                  className={`pill-btn ${note === suggestion ? 'pill-btn--active' : ''}`}
                  onClick={() => {
                    setNote(suggestion);
                    setIsSaved(false);
                  }}
                >
                  {suggestion}
                </button>
              ))}
            </div>
          ) : null}
          <input
            id="activity-note-input"
            type="text"
            className="activity-note-input"
            placeholder={
              turn ? `Ví dụ: ${turn.observations[0]}` : 'Ví dụ: Con hào hứng tham gia cùng bố mẹ'
            }
            value={note}
            onChange={(e) => {
              setNote(e.target.value);
              setIsSaved(false);
            }}
          />
        </div>

        <div className="step-footer" style={{ flexWrap: 'wrap' }}>
          <Button onClick={handleSave} className="activity-start-btn">
            <Check size={17} aria-hidden="true" />
            {isSaved ? 'Đã lưu kết quả' : 'Lưu kết quả'}
          </Button>
          <Button variant="secondary" onClick={onExit}>
            Quay lại
          </Button>
        </div>

        {isSaved ? (
          <div className="activity-saved-banner" role="status">
            <img
              src={APP_ILLUSTRATIONS.mascot}
              alt="Cầu Vồng chúc mừng buổi chơi"
              className="activity-mascot-banner__img"
            />
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem', flex: 1 }}>
              <strong style={{ fontSize: '0.96rem', color: '#047857' }}>
                Đã lưu vào Nhật ký Tiến bộ: “{summaryPreview}”
                {effectiveSupportLevel !== 'not-done' ? ' (+1 sao khích lệ cho bé!)' : ''}
              </strong>
              <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                Cầu Vồng khen con và bố mẹ đã dành thời gian chơi cùng nhau hôm nay!
              </p>
              <div
                style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginTop: '0.25rem' }}
              >
                <Button onClick={onOpenProgress}>Xem Tiến bộ</Button>
                <Button variant="secondary" onClick={onExit}>
                  Quay lại
                </Button>
              </div>
            </div>
          </div>
        ) : null}
      </Card>
    </section>
  );
}
