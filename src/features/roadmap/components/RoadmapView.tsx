import {
  useEffect,
  useRef,
  useState,
  type DragEvent,
  type PointerEvent as ReactPointerEvent,
} from 'react';
import {
  ArrowUp,
  BookOpen,
  CalendarDays,
  Check,
  ChevronDown,
  ChevronUp,
  ClipboardCheck,
  Clock,
  Edit3,
  GripVertical,
  Heart,
  Play,
  Plus,
  Repeat,
  Sparkles,
  Trash2,
} from 'lucide-react';
import {
  ACTIVITIES,
  calculateMeasurement,
  getActivityForTask,
  type ActivitySessionLog,
} from '@/features/activities';
import {
  getGoalDefinitionById,
  GOAL_DEFINITIONS,
  PROBLEM_DOMAINS,
  type ProblemId,
} from '@/features/assessment';
import { LEARNING_MATERIALS, LearningMaterialDetail } from '@/features/solutions';
import type { ChildProfile, GoalSelection } from '@/types/care';
import {
  Badge,
  Button,
  Card,
  CategoryIcon,
  ImeInput,
  Modal,
  PlayfulSticker,
  ProgressBar,
} from '@/components/ui';
import {
  DAILY_FIXED_ROUTINES,
  DURATION_WEEKS_COUNT,
  getTodayDayIndex,
  TIME_SLOTS,
  WEEKDAY_SHORT_LABELS,
  WEEKDAYS,
} from '../data/roadmaps.data';
import type {
  ChildResponse,
  RoadmapDuration,
  TimeSlot,
  TimetableTask,
} from '../types/roadmap.types';
import { findLatestTaskLog } from '../services/taskEvaluation';
import { TaskEvaluationPanel, TaskEvaluationSummary } from './TaskEvaluationPanel';

export interface RoadmapViewProps {
  selectedProblemIds: ProblemId[];
  duration: RoadmapDuration;
  currentWeek?: number;
  tasks: TimetableTask[];
  activityLogs?: ActivitySessionLog[];
  stars: number;
  childProfile?: ChildProfile;
  selectedGoals?: GoalSelection[];
  onChangeDuration: (duration: RoadmapDuration) => void;
  onToggleTask: (taskId: string) => void;
  onCompleteWeekSample: (weekNumber: number) => void;
  onStartActivity?: (activityId: string, taskId: string) => void;
  onSaveTaskEvaluation?: (log: ActivitySessionLog) => void;
  onAddCustomTask?: (task: TimetableTask) => void;
  onUpdateTask?: (task: TimetableTask) => void;
  onUpdateChildInterests?: (favoriteNote: string) => void;
  onTogglePreferredSlot?: (slot: TimeSlot) => void;
  onChangeSelectedGoals?: (nextGoals: GoalSelection[]) => void;
  onRegeneratePersonalizedSchedule?: () => void;
  onReassess?: () => void;
  onScheduleToday?: (
    activityId: string,
    slot: TimeSlot,
    dayIndex: number,
    weekNumber: number
  ) => void;
  onMoveTask?: (taskId: string, targetDayIndex: number, targetSlot: TimeSlot) => void;
  onDeleteTask?: (taskId: string) => void;
  onAdjustWeekPace?: (weekNumber: number, response: ChildResponse) => void;
  onOpenNowNext?: () => void;
  onBack: () => void;
  onNext: () => void;
}

const DURATION_OPTIONS: Array<{ value: RoadmapDuration; label: string }> = [
  { value: '1w', label: '1 tuần' },
  { value: '1m', label: '1 tháng' },
  { value: '2m', label: '2 tháng' },
];

const RESPONSE_OPTIONS: Array<{ value: ChildResponse; label: string; hint: string }> = [
  {
    value: 'challenging',
    label: 'Còn khó khăn',
    hint: 'Đã giảm thời lượng còn 5–10p/buổi và thêm 1 buổi thư giãn Góc yên tĩnh để con không quá tải.',
  },
  {
    value: 'neutral',
    label: 'Bình thường',
    hint: 'Giữ nhịp độ ổn định 3–4 buổi/tuần xen kẽ nghỉ ngơi.',
  },
  {
    value: 'positive',
    label: 'Hợp tác tốt',
    hint: 'Con hợp tác tốt! Duy trì nhịp chuẩn 10–15p/buổi và sẵn sàng thử các bài tương tác mới.',
  },
];

export function RoadmapView({
  selectedProblemIds,
  duration,
  currentWeek = 1,
  tasks,
  activityLogs = [],
  stars,
  childProfile,
  selectedGoals = [],
  onChangeDuration,
  onToggleTask,
  onCompleteWeekSample,
  onStartActivity,
  onSaveTaskEvaluation,
  onAddCustomTask,
  onUpdateTask,
  onUpdateChildInterests,
  onTogglePreferredSlot,
  onChangeSelectedGoals,
  onRegeneratePersonalizedSchedule,
  onReassess,
  onScheduleToday,
  onMoveTask,
  onDeleteTask,
  onAdjustWeekPace,
  onOpenNowNext,
  onBack,
  onNext,
}: RoadmapViewProps) {
  const todayDayIndex = getTodayDayIndex();
  const [activeWeek, setActiveWeek] = useState(
    Math.max(1, Math.min(currentWeek, DURATION_WEEKS_COUNT[duration]))
  );
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  const [dailyResponse, setDailyResponse] = useState<ChildResponse>('neutral');
  const [paceMessage, setPaceMessage] = useState<string | null>(null);
  const [scheduleActivityId, setScheduleActivityId] = useState<string>(ACTIVITIES[0]?.id ?? '');
  const [scheduleDayIdx, setScheduleDayIdx] = useState<number>(todayDayIndex);
  const [scheduleSlot, setScheduleSlot] = useState<TimeSlot>('morning');
  const [draggingTaskId, setDraggingTaskId] = useState<string | null>(null);
  const [dropTarget, setDropTarget] = useState<{ dayIndex: number; slot: TimeSlot } | null>(null);
  const [layoutMode, setLayoutMode] = useState<'day' | 'week'>(() =>
    typeof window !== 'undefined' && window.innerWidth <= 760 ? 'day' : 'week'
  );
  const [selectedDayIndex, setSelectedDayIndex] = useState<number>(todayDayIndex);
  const [evaluatingTaskId, setEvaluatingTaskId] = useState<string | null>(null);
  const [editingTaskId, setEditingTaskId] = useState<string | null>(null);
  const [editTaskDraft, setEditTaskDraft] = useState<TimetableTask | null>(null);
  const [showCustomForm, setShowCustomForm] = useState(false);
  const [customTitle, setCustomTitle] = useState('');
  const [customGoal, setCustomGoal] = useState('');
  const [customNote, setCustomNote] = useState('');
  const [customProblemId, setCustomProblemId] = useState<ProblemId>(
    selectedProblemIds[0] ?? 'communication'
  );
  const [customDayIdx, setCustomDayIdx] = useState<number>(todayDayIndex);
  const [customSlot, setCustomSlot] = useState<TimeSlot>(
    childProfile?.preferredSlots?.[0] ?? 'morning'
  );
  const [customMinutes, setCustomMinutes] = useState(10);
  const [customError, setCustomError] = useState('');
  const [favoriteDraft, setFavoriteDraft] = useState(childProfile?.favoriteNote ?? '');
  const [showProfileDetails, setShowProfileDetails] = useState(false);
  const [showDailyRoutines, setShowDailyRoutines] = useState(false);
  const [showGoalPicker, setShowGoalPicker] = useState(false);
  const [pendingPromoteGoalId, setPendingPromoteGoalId] = useState<string | null>(null);

  const skillGoalCatalog = GOAL_DEFINITIONS.filter((g) => g.category === 'skill');
  const buildNormalizedGoalSelections = (orderedGoalIds: string[]): GoalSelection[] => {
    const existingById = new Map(selectedGoals.map((g) => [g.goalId, g]));
    const nowIso = new Date().toISOString();
    const list: GoalSelection[] = [];
    orderedGoalIds.forEach((goalId, index) => {
      const existing = existingById.get(goalId);
      if (existing) {
        list.push({ ...existing, isPriority: index < 2 });
        return;
      }
      const def = getGoalDefinitionById(goalId);
      if (!def) return;
      list.push({
        goalId: def.id,
        version: def.version,
        problemId: def.problemId,
        selectedAt: nowIso,
        sourceSnapshotId: 'manual-schedule-switch',
        sourceSymptoms: def.sourceSymptoms,
        usualSupportCondition: def.usualSupportCondition,
        difficultyLabel: def.difficultyLabel,
        isPriority: index < 2,
      });
    });
    return list;
  };

  const handlePromoteGoalQuick = (goalId: string) => {
    if (!onChangeSelectedGoals) return;
    const currentPriorityIds = selectedGoals
      .filter((g) => g.isPriority !== false)
      .map((g) => g.goalId);
    if (currentPriorityIds.length >= 2 && !currentPriorityIds.includes(goalId)) {
      setPendingPromoteGoalId(goalId);
      return;
    }
    const currentIds = selectedGoals.map((g) => g.goalId);
    const nextIds = [goalId, ...currentIds.filter((id) => id !== goalId)];
    onChangeSelectedGoals(buildNormalizedGoalSelections(nextIds));
  };

  const handleReplacePrioritySlot = (slotIndex: 0 | 1) => {
    if (!onChangeSelectedGoals || !pendingPromoteGoalId) return;
    const priorityIds = selectedGoals
      .filter((g) => g.isPriority !== false)
      .map((g) => g.goalId)
      .slice(0, 2);
    const replacedId = priorityIds[slotIndex];
    const nextPriorityIds = [...priorityIds];
    nextPriorityIds[slotIndex] = pendingPromoteGoalId;
    const secondaryIds = selectedGoals
      .map((g) => g.goalId)
      .filter((id) => !nextPriorityIds.includes(id) && id !== replacedId);
    const orderedIds = replacedId
      ? [...nextPriorityIds, replacedId, ...secondaryIds]
      : [...nextPriorityIds, ...secondaryIds];
    onChangeSelectedGoals(buildNormalizedGoalSelections(orderedIds));
    setPendingPromoteGoalId(null);
  };

  const handleToggleGoalQuick = (goalId: string) => {
    if (!onChangeSelectedGoals) return;
    const currentIds = selectedGoals.map((g) => g.goalId);
    const exists = currentIds.includes(goalId);
    const nextIds = exists ? currentIds.filter((id) => id !== goalId) : [...currentIds, goalId];
    onChangeSelectedGoals(buildNormalizedGoalSelections(nextIds));
  };

  const childDisplayName = childProfile?.name?.trim() || 'bé';
  const priorityGoalDefs = selectedGoals
    .filter((g) => g.isPriority !== false)
    .map((g) => getGoalDefinitionById(g.goalId))
    .filter((item): item is NonNullable<typeof item> => Boolean(item));
  const secondaryGoalDefs = selectedGoals
    .filter((g) => g.isPriority === false)
    .map((g) => getGoalDefinitionById(g.goalId))
    .filter((item): item is NonNullable<typeof item> => Boolean(item));
  const activeGoalDefs = [...priorityGoalDefs, ...secondaryGoalDefs];
  const selectedGoalIdSet = new Set(
    selectedGoals.filter((g) => g.isPriority !== false).map((g) => g.goalId)
  );
  const [pointerDrag, setPointerDrag] = useState<{
    taskId: string;
    title: string;
    originDayIndex: number;
    originSlot: TimeSlot;
    x: number;
    y: number;
  } | null>(null);
  const [moveFeedback, setMoveFeedback] = useState<string | null>(null);
  const timetableWrapRef = useRef<HTMLDivElement | null>(null);
  const dropTargetRef = useRef<{ dayIndex: number; slot: TimeSlot } | null>(null);
  dropTargetRef.current = dropTarget;

  const resolveDropTargetAtPoint = (
    clientX: number,
    clientY: number
  ): { dayIndex: number; slot: TimeSlot } | null => {
    if (typeof document.elementsFromPoint !== 'function') {
      return null;
    }
    const elements = document.elementsFromPoint(clientX, clientY);
    for (const el of elements) {
      const zone = (el as HTMLElement).closest?.(
        '[data-drop-day][data-drop-slot]'
      ) as HTMLElement | null;
      if (zone) {
        const dayRaw = zone.getAttribute('data-drop-day');
        const slotRaw = zone.getAttribute('data-drop-slot') as TimeSlot | null;
        const dayIndex = dayRaw !== null ? Number(dayRaw) : NaN;
        if (
          Number.isInteger(dayIndex) &&
          dayIndex >= 0 &&
          dayIndex <= 6 &&
          (slotRaw === 'morning' || slotRaw === 'afternoon' || slotRaw === 'evening')
        ) {
          return { dayIndex, slot: slotRaw };
        }
      }
    }
    return null;
  };

  useEffect(() => {
    if (!pointerDrag) {
      return;
    }

    const handlePointerMove = (e: PointerEvent) => {
      setPointerDrag((prev) => (prev ? { ...prev, x: e.clientX, y: e.clientY } : null));

      const wrap = timetableWrapRef.current;
      if (wrap) {
        const rect = wrap.getBoundingClientRect();
        if (e.clientX < rect.left + 44) {
          wrap.scrollLeft -= 14;
        } else if (e.clientX > rect.right - 44) {
          wrap.scrollLeft += 14;
        }
      }

      const found = resolveDropTargetAtPoint(e.clientX, e.clientY);
      setDropTarget(found);
    };

    const handlePointerEnd = (e: PointerEvent) => {
      const resolved = resolveDropTargetAtPoint(e.clientX, e.clientY) ?? dropTargetRef.current;
      if (
        resolved &&
        (resolved.dayIndex !== pointerDrag.originDayIndex ||
          resolved.slot !== pointerDrag.originSlot)
      ) {
        onMoveTask?.(pointerDrag.taskId, resolved.dayIndex, resolved.slot);
        const slotLabel = TIME_SLOTS.find((s) => s.key === resolved.slot)?.label ?? resolved.slot;
        setMoveFeedback(
          `Đã chuyển “${pointerDrag.title}” sang ${WEEKDAYS[resolved.dayIndex]} · Buổi ${slotLabel}.`
        );
      }
      setPointerDrag(null);
      setDraggingTaskId(null);
      setDropTarget(null);
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('pointerup', handlePointerEnd);
    window.addEventListener('pointercancel', handlePointerEnd);
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerEnd);
      window.removeEventListener('pointercancel', handlePointerEnd);
    };
  }, [onMoveTask, pointerDrag]);

  const handleStartPointerDrag = (e: ReactPointerEvent<HTMLButtonElement>, task: TimetableTask) => {
    if (!onMoveTask) {
      return;
    }
    e.preventDefault();
    e.stopPropagation();
    setMoveFeedback(null);
    setDraggingTaskId(task.id);
    setPointerDrag({
      taskId: task.id,
      title: task.title,
      originDayIndex: task.dayIndex,
      originSlot: task.slot,
      x: e.clientX,
      y: e.clientY,
    });
  };

  const totalWeeks = DURATION_WEEKS_COUNT[duration];
  const safeWeek = activeWeek > totalWeeks ? 1 : activeWeek;

  const weekTasks = tasks.filter(
    (t) =>
      t.weekNumber === safeWeek &&
      (selectedProblemIds.includes(t.problemId) || Boolean(t.activityId) || Boolean(t.isCustom))
  );
  const allActiveTasks = tasks.filter(
    (t) => selectedProblemIds.includes(t.problemId) || Boolean(t.activityId) || Boolean(t.isCustom)
  );
  const completedCount = allActiveTasks.filter((t) => t.completed).length;

  const selectedTask = tasks.find((t) => t.id === selectedTaskId) ?? null;
  const evaluatingTask = tasks.find((t) => t.id === evaluatingTaskId) ?? null;
  const evaluatingTaskLog = evaluatingTask
    ? findLatestTaskLog(activityLogs, evaluatingTask.id)
    : undefined;
  const linkedMaterial = selectedTask
    ? (LEARNING_MATERIALS.find((m) => m.id === selectedTask.materialId) ?? null)
    : null;

  const handleSelectResponse = (opt: (typeof RESPONSE_OPTIONS)[number]) => {
    setDailyResponse(opt.value);
    setPaceMessage(opt.hint);
    onAdjustWeekPace?.(safeWeek, opt.value);
  };

  const handleDragStart = (e: DragEvent<HTMLElement>, taskId: string) => {
    setDraggingTaskId(taskId);
    try {
      e.dataTransfer.effectAllowed = 'move';
      e.dataTransfer.setData('text/plain', taskId);
    } catch {
      // Ignore synthetic JSDOM events without full DataTransfer support.
    }
  };

  const handleDragOver = (e: DragEvent<HTMLTableCellElement>, dayIndex: number, slot: TimeSlot) => {
    e.preventDefault();
    if (!dropTarget || dropTarget.dayIndex !== dayIndex || dropTarget.slot !== slot) {
      setDropTarget({ dayIndex, slot });
    }
  };

  const handleDropOnCell = (
    e: DragEvent<HTMLTableCellElement>,
    dayIndex: number,
    slot: TimeSlot
  ) => {
    e.preventDefault();
    let droppedId = draggingTaskId;
    try {
      const transferId = e.dataTransfer?.getData('text/plain');
      if (transferId) {
        droppedId = transferId;
      }
    } catch {
      // Fall back to component draggingTaskId state.
    }
    setDropTarget(null);
    setDraggingTaskId(null);
    if (droppedId) {
      onMoveTask?.(droppedId, dayIndex, slot);
    }
  };

  return (
    <section aria-label="Lộ trình đồng hành tập luyện" className="roadmap-view">
      <div className="roadmap-header">
        <div className="roadmap-header__title-wrap">
          <h2>
            <CalendarDays size={20} aria-hidden="true" />
            {childProfile?.name?.trim()
              ? `Lịch tập riêng cho ${childProfile.name.trim()}`
              : 'Lịch tập cá nhân hóa cho bé'}
          </h2>
          <p>Điều chỉnh bài theo mục tiêu và khung giờ thuận tiện của {childDisplayName}.</p>
        </div>
        <Badge tone="warning" className="roadmap-star-badge">
          <PlayfulSticker name="star" size={16} />
          <span>{stars} sao khích lệ</span>
        </Badge>
      </div>

      {childProfile || activeGoalDefs.length > 0 || onUpdateChildInterests ? (
        <Card className="feeding-hero-header roadmap-profile-card">
          <div className="roadmap-profile-head">
            <div className="roadmap-profile-head__title">
              <Heart size={16} color="#059669" aria-hidden="true" />
              <strong>Hồ sơ: {childDisplayName}</strong>
            </div>
            {childProfile?.companionName?.trim() ? (
              <Badge tone="info" className="roadmap-nowrap-badge">
                Đồng hành cùng {childProfile.companionName.trim()}
              </Badge>
            ) : null}
          </div>

          {childProfile ? (
            <div className="roadmap-slots-section">
              <span className="roadmap-field-caption">Khung giờ thuận tiện:</span>
              <div className="roadmap-3col-grid" role="group" aria-label="Khung giờ thuận tiện">
                {TIME_SLOTS.map((slot) => {
                  const active = childProfile.preferredSlots.includes(slot.key);
                  return onTogglePreferredSlot ? (
                    <button
                      key={slot.key}
                      type="button"
                      aria-pressed={active}
                      className={`pill-btn pill-btn--sm roadmap-grid-pill ${active ? 'pill-btn--active' : ''}`}
                      onClick={() => onTogglePreferredSlot(slot.key)}
                    >
                      Buổi {slot.label}
                    </button>
                  ) : (
                    <span
                      key={slot.key}
                      className={`pill-btn pill-btn--sm roadmap-grid-pill ${active ? 'pill-btn--active' : ''}`}
                    >
                      Buổi {slot.label}
                    </span>
                  );
                })}
              </div>
            </div>
          ) : null}

          <div className="roadmap-profile-actions">
            {onRegeneratePersonalizedSchedule ? (
              <Button className="roadmap-compact-action" onClick={onRegeneratePersonalizedSchedule}>
                <Sparkles size={14} aria-hidden="true" />
                Gợi ý lại lịch theo hồ sơ của bé
              </Button>
            ) : null}
            {onChangeSelectedGoals ? (
              <Button
                variant="secondary"
                className="btn-eval roadmap-compact-action"
                onClick={() => setShowGoalPicker((prev) => !prev)}
              >
                <Edit3 size={14} aria-hidden="true" />
                {showGoalPicker ? 'Đóng chọn mục tiêu' : 'Đổi mục tiêu ưu tiên'}
              </Button>
            ) : null}
            <Button
              variant="secondary"
              className="roadmap-compact-action"
              aria-expanded={showProfileDetails}
              onClick={() => setShowProfileDetails((prev) => !prev)}
            >
              <span>Mục tiêu &amp; sở thích ({activeGoalDefs.length})</span>
              {showProfileDetails ? (
                <ChevronUp size={14} aria-hidden="true" />
              ) : (
                <ChevronDown size={14} aria-hidden="true" />
              )}
            </Button>
          </div>

          {showProfileDetails ? (
            <div className="roadmap-profile-details">
              {priorityGoalDefs.length > 0 ? (
                <div className="roadmap-goals-block">
                  <span className="roadmap-field-caption">Mục tiêu ưu tiên tuần này:</span>
                  <div className="roadmap-goals-list">
                    {priorityGoalDefs.map((goal) => (
                      <div key={goal.id} className="roadmap-goal-row roadmap-goal-row--priority">
                        <span>{goal.title}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ) : null}

              {secondaryGoalDefs.length > 0 ? (
                <div className="roadmap-goals-block">
                  <span className="roadmap-field-caption">Theo dõi thêm:</span>
                  <div className="roadmap-goals-list">
                    {secondaryGoalDefs.map((goal) => (
                      <div key={goal.id} className="roadmap-goal-row">
                        <span>{goal.title}</span>
                        {onChangeSelectedGoals ? (
                          <button
                            type="button"
                            className="pill-btn pill-btn--sm roadmap-nowrap-btn"
                            title="Chạm để đưa lên ưu tiên tuần này"
                            onClick={() => handlePromoteGoalQuick(goal.id)}
                          >
                            <ArrowUp size={12} aria-hidden="true" />
                            Ưu tiên
                          </button>
                        ) : null}
                      </div>
                    ))}
                  </div>
                </div>
              ) : null}

              {onUpdateChildInterests ? (
                <label className="activity-log-field">
                  <span className="activity-log-field__label">
                    Sở thích / đồ vật quen để khích lệ {childDisplayName}
                  </span>
                  <ImeInput
                    type="text"
                    className="activity-note-input"
                    placeholder="Ví dụ: Xe buýt vàng, bong bóng, nho xanh, sticker ngôi sao..."
                    value={favoriteDraft}
                    onValueChange={(nextValue) => {
                      setFavoriteDraft(nextValue);
                      onUpdateChildInterests(nextValue);
                    }}
                  />
                </label>
              ) : null}

              {onReassess ? (
                <div>
                  <Button
                    variant="secondary"
                    className="roadmap-compact-action"
                    onClick={onReassess}
                  >
                    Đánh giá lại dấu hiệu &amp; mục tiêu
                  </Button>
                </div>
              ) : null}
            </div>
          ) : null}

          {showGoalPicker && onChangeSelectedGoals ? (
            <div className="task-eval-panel">
              <strong style={{ fontSize: '0.94rem' }}>
                Chọn nhanh mục tiêu ưu tiên cho {childDisplayName} (không cần đánh giá lại)
              </strong>
              <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                2 mục tiêu đầu tiên là <strong>Ưu tiên tuần này</strong> để gợi ý lịch tập; các mục
                tiêu còn lại thuộc nhóm <strong>Theo dõi thêm</strong>.
              </p>
              <div className="mobile-stack" style={{ gap: '0.5rem' }}>
                {skillGoalCatalog.map((goal) => {
                  const idx = selectedGoals.findIndex((g) => g.goalId === goal.id);
                  const isPriority = idx >= 0 && idx < 2;
                  const isSecondary = idx >= 2;
                  return (
                    <div
                      key={goal.id}
                      className="task-eval-summary"
                      style={{
                        display: 'flex',
                        flexDirection: 'row',
                        flexWrap: 'wrap',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: '0.5rem',
                      }}
                    >
                      <div style={{ flex: '1 1 200px', minWidth: 0 }}>
                        <div
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.35rem',
                            flexWrap: 'wrap',
                          }}
                        >
                          <strong style={{ fontSize: '0.88rem' }}>{goal.title}</strong>
                          {isPriority ? (
                            <Badge tone="success">Ưu tiên #{idx + 1}</Badge>
                          ) : isSecondary ? (
                            <Badge tone="info">Theo dõi thêm</Badge>
                          ) : null}
                        </div>
                      </div>
                      <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap' }}>
                        {!isPriority ? (
                          <Button
                            variant="secondary"
                            className="btn-eval"
                            onClick={() => handlePromoteGoalQuick(goal.id)}
                          >
                            <ArrowUp size={13} aria-hidden="true" />
                            Đưa lên ưu tiên
                          </Button>
                        ) : null}
                        <Button variant="secondary" onClick={() => handleToggleGoalQuick(goal.id)}>
                          {idx >= 0 ? 'Bỏ chọn' : 'Thêm theo dõi'}
                        </Button>
                      </div>
                    </div>
                  );
                })}
              </div>
              {onRegeneratePersonalizedSchedule ? (
                <div className="mobile-card-actions">
                  <Button
                    onClick={() => {
                      onRegeneratePersonalizedSchedule();
                      setShowGoalPicker(false);
                    }}
                  >
                    <Sparkles size={15} aria-hidden="true" />
                    Áp dụng &amp; gợi ý lại lịch tuần này
                  </Button>
                </div>
              ) : null}
            </div>
          ) : null}
        </Card>
      ) : null}

      <Card className="roadmap-controls-card">
        <div className="roadmap-duration-row">
          <span className="roadmap-field-caption">Gói lộ trình:</span>
          <div className="roadmap-3col-grid" role="group" aria-label="Chọn thời lượng lộ trình">
            {DURATION_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                type="button"
                className={`pill-btn pill-btn--sm roadmap-grid-pill ${duration === opt.value ? 'pill-btn--active' : ''}`}
                onClick={() => {
                  setActiveWeek(1);
                  onChangeDuration(opt.value);
                }}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <ProgressBar
          value={completedCount}
          max={allActiveTasks.length || 1}
          label={`Tiến độ toàn lộ trình (${completedCount}/${allActiveTasks.length} buổi)`}
        />

        <div className="roadmap-week-pace-stack">
          <div className="roadmap-weeks-row" role="group" aria-label="Chọn tuần hiển thị">
            {Array.from({ length: totalWeeks }, (_, idx) => idx + 1).map((weekNum) => (
              <button
                key={weekNum}
                type="button"
                className={`pill-btn pill-btn--sm roadmap-nowrap-btn ${safeWeek === weekNum ? 'pill-btn--active' : ''}`}
                onClick={() => setActiveWeek(weekNum)}
              >
                Tuần {weekNum}
              </button>
            ))}
          </div>

          <div className="roadmap-3col-grid" role="group" aria-label="Phản hồi nhịp độ của con">
            {RESPONSE_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                type="button"
                aria-pressed={dailyResponse === opt.value}
                className={`pill-btn pill-btn--sm roadmap-grid-pill ${dailyResponse === opt.value ? 'pill-btn--active' : ''}`}
                onClick={() => handleSelectResponse(opt)}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {paceMessage ? (
          <div className="pace-feedback-banner" role="status">
            <strong>Tự điều chỉnh nhịp tuần {safeWeek}:</strong> {paceMessage}
          </div>
        ) : null}

        <div className="roadmap-quick-actions">
          <Button
            variant="secondary"
            className="roadmap-compact-action"
            onClick={() => onCompleteWeekSample(safeWeek)}
          >
            <Sparkles size={14} aria-hidden="true" />
            Hoàn thành mẫu tuần {safeWeek}
          </Button>
          {onOpenNowNext ? (
            <Button variant="secondary" className="roadmap-compact-action" onClick={onOpenNowNext}>
              <Clock size={14} aria-hidden="true" />
              Chuyển việc Bây giờ → Tiếp theo
            </Button>
          ) : null}
        </div>

        <div className="daily-routines-strip">
          <div className="roadmap-routines-head">
            <div className="roadmap-routines-head__title">
              <Repeat size={14} color="#0284c7" aria-hidden="true" />
              <strong>Nếp sinh hoạt lặp đều mỗi ngày (TEACCH)</strong>
            </div>
            <Button
              variant="secondary"
              className="roadmap-mini-btn"
              aria-expanded={showDailyRoutines}
              onClick={() => setShowDailyRoutines((prev) => !prev)}
            >
              {showDailyRoutines ? 'Thu gọn' : 'Xem 3 nếp'}
            </Button>
          </div>
          {showDailyRoutines ? (
            <div className="daily-routines-chips">
              {DAILY_FIXED_ROUTINES.map((routine) => {
                const slotLabel =
                  TIME_SLOTS.find((s) => s.key === routine.slot)?.label ?? routine.slot;
                return (
                  <div key={routine.id} className="daily-routine-chip">
                    <PlayfulSticker name={routine.slot} size={18} />
                    <span>
                      <strong>Buổi {slotLabel}:</strong> {routine.title}
                    </span>
                  </div>
                );
              })}
            </div>
          ) : null}
        </div>

        {onScheduleToday ? (
          <div className="schedule-today-bar">
            <label htmlFor="schedule-today-activity" className="schedule-today-bar__label">
              Chọn bài thực hành cho tuần {safeWeek}
            </label>
            <div className="roadmap-schedule-controls">
              <select
                id="schedule-today-activity"
                className="schedule-today-select"
                value={scheduleActivityId}
                onChange={(e) => setScheduleActivityId(e.target.value)}
              >
                {ACTIVITIES.map((act) => (
                  <option key={act.id} value={act.id}>
                    {act.title}
                  </option>
                ))}
              </select>
              <div className="roadmap-2col-grid">
                <select
                  aria-label="Chọn ngày trong tuần"
                  className="schedule-today-select"
                  value={scheduleDayIdx}
                  onChange={(e) => setScheduleDayIdx(Number(e.target.value))}
                >
                  {WEEKDAYS.map((day, idx) => (
                    <option key={day} value={idx}>
                      {safeWeek === currentWeek && idx === todayDayIndex ? `Hôm nay (${day})` : day}
                    </option>
                  ))}
                </select>
                <select
                  aria-label="Chọn buổi trong ngày"
                  className="schedule-today-select"
                  value={scheduleSlot}
                  onChange={(e) => setScheduleSlot(e.target.value as TimeSlot)}
                >
                  {TIME_SLOTS.map((slot) => (
                    <option key={slot.key} value={slot.key}>
                      Buổi {slot.label}
                    </option>
                  ))}
                </select>
              </div>
              <div className="roadmap-schedule-actions">
                <Button
                  variant="secondary"
                  className="roadmap-compact-action"
                  onClick={() =>
                    onScheduleToday(scheduleActivityId, scheduleSlot, scheduleDayIdx, safeWeek)
                  }
                >
                  <Plus size={14} aria-hidden="true" />
                  {safeWeek === currentWeek && scheduleDayIdx === todayDayIndex
                    ? 'Thêm vào hôm nay'
                    : 'Thêm vào lịch'}
                </Button>
                {onAddCustomTask ? (
                  <Button
                    variant="secondary"
                    className="btn-eval roadmap-compact-action"
                    onClick={() => setShowCustomForm((prev) => !prev)}
                  >
                    <Plus size={14} aria-hidden="true" />+ Tự tạo bài riêng cho bé
                  </Button>
                ) : null}
              </div>
            </div>
          </div>
        ) : null}

        {onAddCustomTask && !onScheduleToday ? (
          <div>
            <Button
              variant="secondary"
              className="btn-eval"
              onClick={() => setShowCustomForm((prev) => !prev)}
            >
              <Plus size={15} aria-hidden="true" />+ Tự tạo bài riêng cho bé
            </Button>
          </div>
        ) : null}

        {onAddCustomTask && showCustomForm ? (
          <div className="task-eval-panel">
            <strong style={{ fontSize: '0.94rem' }}>
              Tự thiết kế bài tập riêng cho {childDisplayName}
            </strong>
            <label className="activity-log-field">
              <span className="activity-log-field__label">Tên bài tập riêng của con</span>
              <input
                type="text"
                className="activity-note-input"
                placeholder={`Ví dụ: ${childDisplayName} tự xin mở hộp nho xanh`}
                value={customTitle}
                onChange={(e) => {
                  setCustomTitle(e.target.value);
                  setCustomError('');
                }}
              />
            </label>
            <label className="activity-log-field">
              <span className="activity-log-field__label">Mục tiêu cụ thể của buổi này</span>
              <input
                type="text"
                className="activity-note-input"
                placeholder="Ví dụ: Con chạm thẻ hoặc nói 2 từ khi muốn mở hộp"
                value={customGoal}
                onChange={(e) => setCustomGoal(e.target.value)}
              />
            </label>
            <label className="activity-log-field">
              <span className="activity-log-field__label">Gợi ý / đồ vật quen dùng (tùy chọn)</span>
              <input
                type="text"
                className="activity-note-input"
                placeholder="Ví dụ: Dùng hộp nho xanh hoặc xe buýt con thích"
                value={customNote}
                onChange={(e) => setCustomNote(e.target.value)}
              />
            </label>
            <div className="grid-2">
              <label className="activity-log-field">
                <span className="activity-log-field__label">Nhóm kỹ năng</span>
                <select
                  className="activity-note-input"
                  value={customProblemId}
                  onChange={(e) => setCustomProblemId(e.target.value as ProblemId)}
                >
                  {PROBLEM_DOMAINS.map((domain) => (
                    <option key={domain.id} value={domain.id}>
                      {domain.shortTitle}
                    </option>
                  ))}
                </select>
              </label>
              <label className="activity-log-field">
                <span className="activity-log-field__label">Ngày thực hành</span>
                <select
                  className="activity-note-input"
                  value={customDayIdx}
                  onChange={(e) => setCustomDayIdx(Number(e.target.value))}
                >
                  {WEEKDAYS.map((day, idx) => (
                    <option key={day} value={idx}>
                      {day}
                    </option>
                  ))}
                </select>
              </label>
              <label className="activity-log-field">
                <span className="activity-log-field__label">Buổi tập</span>
                <select
                  className="activity-note-input"
                  value={customSlot}
                  onChange={(e) => setCustomSlot(e.target.value as TimeSlot)}
                >
                  {TIME_SLOTS.map((slot) => (
                    <option key={slot.key} value={slot.key}>
                      Buổi {slot.label}
                    </option>
                  ))}
                </select>
              </label>
              <label className="activity-log-field">
                <span className="activity-log-field__label">Thời lượng (phút)</span>
                <input
                  type="number"
                  min={5}
                  max={30}
                  className="activity-note-input"
                  value={customMinutes}
                  onChange={(e) => setCustomMinutes(Math.max(5, Number(e.target.value) || 10))}
                />
              </label>
            </div>
            {customError ? (
              <p className="error-text" role="alert">
                {customError}
              </p>
            ) : null}
            <div className="mobile-card-actions">
              <Button variant="secondary" onClick={() => setShowCustomForm(false)}>
                Hủy
              </Button>
              <Button
                onClick={() => {
                  if (!customTitle.trim()) {
                    setCustomError('Vui lòng nhập tên bài tập riêng cho con.');
                    return;
                  }
                  onAddCustomTask({
                    id: `custom-task-${Date.now()}`,
                    problemId: customProblemId,
                    materialId: `custom-mat-${customProblemId}`,
                    goalId: selectedGoals[0]?.goalId,
                    goalVersion: selectedGoals[0]?.version,
                    isPriorityGoal: true,
                    isCustom: true,
                    weekNumber: safeWeek,
                    dayIndex: customDayIdx,
                    slot: customSlot,
                    title: customTitle.trim(),
                    goal: customGoal.trim() || `Thực hành riêng cùng ${childDisplayName}`,
                    personalNote: customNote.trim() || undefined,
                    durationMinutes: customMinutes,
                    completed: false,
                  });
                  setCustomTitle('');
                  setCustomGoal('');
                  setCustomNote('');
                  setCustomError('');
                  setShowCustomForm(false);
                }}
              >
                Thêm bài riêng vào lịch
              </Button>
            </div>
          </div>
        ) : null}
      </Card>

      <div className="schedule-view-switch-bar">
        <div className="schedule-segmented-toggle" role="group" aria-label="Chế độ xem lịch">
          <button
            type="button"
            aria-pressed={layoutMode === 'day'}
            className={`schedule-segmented-btn ${
              layoutMode === 'day' ? 'schedule-segmented-btn--active' : ''
            }`}
            onClick={() => setLayoutMode('day')}
          >
            Theo ngày
          </button>
          <button
            type="button"
            aria-pressed={layoutMode === 'week'}
            className={`schedule-segmented-btn ${
              layoutMode === 'week' ? 'schedule-segmented-btn--active' : ''
            }`}
            onClick={() => setLayoutMode('week')}
          >
            Bảng tuần
          </button>
        </div>
        <span className="schedule-view-hint">
          {layoutMode === 'day'
            ? 'Chọn ngày để xem chi tiết. Giữ nút ⋮⋮ trên thẻ bài để kéo thả đổi buổi Sáng / Chiều / Tối.'
            : 'Vuốt ngang để xem Thứ 2 → CN. Giữ nút ⋮⋮ trên thẻ để kéo thả sang ngày hoặc buổi khác.'}
        </span>
        {moveFeedback ? (
          <div className="schedule-move-feedback" role="status">
            {moveFeedback}
          </div>
        ) : null}
      </div>

      {selectedProblemIds.length > 0 ? (
        <div
          className="timetable-mobile-legend roadmap-legend-scroll"
          aria-label="Chú thích màu nhóm kỹ năng"
        >
          {selectedProblemIds.map((problemId) => {
            const problem = PROBLEM_DOMAINS.find((p) => p.id === problemId);
            return (
              <span
                key={problemId}
                className={`selected-tag roadmap-nowrap-tag domain-${problemId}`}
              >
                <CategoryIcon name={problemId} size={12} />
                {problem?.shortTitle}
              </span>
            );
          })}
        </div>
      ) : null}

      {layoutMode === 'day' ? (
        <section aria-label="Lịch theo ngày" className="mobile-stack">
          <div className="roadmap-day-strip" role="group" aria-label="Chọn ngày trong tuần">
            {WEEKDAYS.map((day, idx) => {
              const isSelected = selectedDayIndex === idx;
              const isToday = safeWeek === currentWeek && idx === todayDayIndex;
              return (
                <button
                  key={day}
                  type="button"
                  aria-pressed={isSelected}
                  aria-label={`${WEEKDAY_SHORT_LABELS[idx]}${isToday ? ' • Hôm nay' : ''}`}
                  className={`roadmap-day-pill ${isSelected ? 'roadmap-day-pill--active' : ''}`}
                  onClick={() => setSelectedDayIndex(idx)}
                >
                  <span>{WEEKDAY_SHORT_LABELS[idx]}</span>
                  {isToday ? <small className="roadmap-day-pill__today">Nay</small> : null}
                </button>
              );
            })}
          </div>

          {TIME_SLOTS.map((slot) => {
            const slotTasks = weekTasks.filter(
              (t) => t.dayIndex === selectedDayIndex && t.slot === slot.key
            );
            const isSlotDropActive =
              dropTarget?.dayIndex === selectedDayIndex && dropTarget?.slot === slot.key;
            return (
              <div
                key={slot.key}
                data-drop-day={selectedDayIndex}
                data-drop-slot={slot.key}
                className={isSlotDropActive ? 'day-slot-drop-wrap--active' : undefined}
              >
                <Card
                  className={
                    slotTasks.length === 0 && !pointerDrag ? 'roadmap-empty-slot-card' : undefined
                  }
                >
                  <div className="progress-card-head">
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                      <PlayfulSticker name={slot.key} size={22} />
                      <strong style={{ fontSize: '0.96rem' }}>Buổi {slot.label}</strong>
                    </div>
                    <Badge tone="neutral">
                      {slotTasks.length === 0 ? 'Chưa có bài' : `${slotTasks.length} bài`}
                    </Badge>
                  </div>

                  {slotTasks.length === 0 ? (
                    pointerDrag ? (
                      <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                        Thả thẻ vào đây để chuyển sang buổi {slot.label.toLowerCase()}.
                      </p>
                    ) : null
                  ) : (
                    <div className="parent-today-list">
                      {slotTasks.map((task) => {
                        const linked = getActivityForTask(task);
                        const taskLog = findLatestTaskLog(activityLogs, task.id);
                        const isDragging = draggingTaskId === task.id;
                        return (
                          <div
                            key={task.id}
                            className={`parent-today-item mobile-task-card ${
                              isDragging ? 'timetable-card--dragging' : ''
                            }`}
                          >
                            <div className="mobile-task-header">
                              <div
                                style={{
                                  display: 'flex',
                                  alignItems: 'flex-start',
                                  gap: '0.5rem',
                                  minWidth: 0,
                                  flex: 1,
                                }}
                              >
                                {onMoveTask ? (
                                  <button
                                    type="button"
                                    className="drag-handle-btn"
                                    aria-label={`Kéo thả để đổi lịch: ${task.title}`}
                                    onPointerDown={(e) => handleStartPointerDrag(e, task)}
                                  >
                                    <GripVertical size={16} aria-hidden="true" />
                                  </button>
                                ) : null}
                                <div style={{ minWidth: 0 }}>
                                  <div
                                    style={{
                                      display: 'flex',
                                      alignItems: 'center',
                                      gap: '0.35rem',
                                      flexWrap: 'wrap',
                                    }}
                                  >
                                    <strong className="mobile-task-title">{task.title}</strong>
                                    {task.isCustom ? (
                                      <Badge tone="info">Bài riêng</Badge>
                                    ) : task.isPriorityGoal ||
                                      (task.goalId && selectedGoalIdSet.has(task.goalId)) ? (
                                      <Badge tone="success">Mục tiêu ưu tiên</Badge>
                                    ) : null}
                                  </div>
                                  <div className="mobile-task-meta">
                                    {task.durationMinutes} phút ·{' '}
                                    {task.completed ? 'Đã hoàn thành' : 'Chưa thực hiện'}
                                  </div>
                                  {task.goal ? (
                                    <div
                                      style={{
                                        fontSize: '0.82rem',
                                        color: 'var(--text-secondary)',
                                        marginTop: '0.2rem',
                                      }}
                                    >
                                      <strong>Mục tiêu:</strong> {task.goal}
                                    </div>
                                  ) : null}
                                  {task.personalNote ? (
                                    <div
                                      style={{
                                        fontSize: '0.82rem',
                                        color: '#0f766e',
                                        fontWeight: 700,
                                        marginTop: '0.2rem',
                                      }}
                                    >
                                      Gợi ý riêng cho {childDisplayName}: {task.personalNote}
                                    </div>
                                  ) : null}
                                </div>
                              </div>
                              <Badge tone={task.completed ? 'success' : 'neutral'}>
                                {task.completed ? 'Đã xong' : `${task.durationMinutes} phút`}
                              </Badge>
                            </div>

                            {taskLog ? <TaskEvaluationSummary log={taskLog} /> : null}

                            <div className="mobile-task-actions">
                              {onStartActivity && linked ? (
                                <Button
                                  className="mobile-task-primary-btn"
                                  onClick={() => onStartActivity(linked.id, task.id)}
                                >
                                  <Play size={15} aria-hidden="true" />
                                  Bắt đầu cùng con
                                </Button>
                              ) : null}
                              {onSaveTaskEvaluation ? (
                                <Button
                                  variant="secondary"
                                  className="btn-eval"
                                  onClick={() => setEvaluatingTaskId(task.id)}
                                >
                                  <ClipboardCheck size={15} aria-hidden="true" />
                                  {taskLog ? 'Sửa đánh giá' : 'Đánh giá buổi tập'}
                                </Button>
                              ) : null}
                              {onUpdateTask ? (
                                <Button
                                  variant="secondary"
                                  onClick={() => {
                                    if (editingTaskId === task.id) {
                                      setEditingTaskId(null);
                                      setEditTaskDraft(null);
                                    } else {
                                      setEditingTaskId(task.id);
                                      setEditTaskDraft({ ...task });
                                    }
                                  }}
                                >
                                  <Edit3 size={15} aria-hidden="true" />
                                  Tùy chỉnh cho bé
                                </Button>
                              ) : null}
                              <Button
                                variant="secondary"
                                onClick={() => setSelectedTaskId(task.id)}
                              >
                                <BookOpen size={15} aria-hidden="true" />
                                Xem cách làm
                              </Button>
                              <Button
                                variant="secondary"
                                className={task.completed ? 'btn-done' : undefined}
                                onClick={() => onToggleTask(task.id)}
                              >
                                <Check size={15} aria-hidden="true" />
                                {task.completed ? 'Đã xong' : 'Hoàn thành'}
                              </Button>
                            </div>

                            {editingTaskId === task.id && editTaskDraft && onUpdateTask ? (
                              <div className="task-eval-panel">
                                <strong style={{ fontSize: '0.92rem' }}>
                                  Tùy chỉnh bài tập cho {childDisplayName}
                                </strong>
                                <label className="activity-log-field">
                                  <span className="activity-log-field__label">
                                    Tên bài tập cho con
                                  </span>
                                  <input
                                    type="text"
                                    className="activity-note-input"
                                    value={editTaskDraft.title}
                                    onChange={(e) =>
                                      setEditTaskDraft({ ...editTaskDraft, title: e.target.value })
                                    }
                                  />
                                </label>
                                <label className="activity-log-field">
                                  <span className="activity-log-field__label">
                                    Mục tiêu của buổi này
                                  </span>
                                  <input
                                    type="text"
                                    className="activity-note-input"
                                    value={editTaskDraft.goal}
                                    onChange={(e) =>
                                      setEditTaskDraft({ ...editTaskDraft, goal: e.target.value })
                                    }
                                  />
                                </label>
                                <label className="activity-log-field">
                                  <span className="activity-log-field__label">
                                    Gợi ý riêng cho {childDisplayName}
                                  </span>
                                  <input
                                    type="text"
                                    className="activity-note-input"
                                    placeholder="Ví dụ: Dùng đồ chơi/món quen con thích để bắt đầu"
                                    value={editTaskDraft.personalNote ?? ''}
                                    onChange={(e) =>
                                      setEditTaskDraft({
                                        ...editTaskDraft,
                                        personalNote: e.target.value,
                                      })
                                    }
                                  />
                                </label>
                                <div className="mobile-card-actions">
                                  <Button
                                    variant="secondary"
                                    onClick={() => {
                                      setEditingTaskId(null);
                                      setEditTaskDraft(null);
                                    }}
                                  >
                                    Hủy
                                  </Button>
                                  <Button
                                    onClick={() => {
                                      onUpdateTask({
                                        ...editTaskDraft,
                                        title: editTaskDraft.title.trim() || task.title,
                                        goal: editTaskDraft.goal.trim() || task.goal,
                                        personalNote:
                                          editTaskDraft.personalNote?.trim() || undefined,
                                      });
                                      setEditingTaskId(null);
                                      setEditTaskDraft(null);
                                    }}
                                  >
                                    Lưu tùy chỉnh
                                  </Button>
                                </div>
                              </div>
                            ) : null}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </Card>
              </div>
            );
          })}
        </section>
      ) : (
        <div className="timetable-wrap" ref={timetableWrapRef}>
          <table className="timetable" aria-label="Thời khóa biểu đồng hành">
            <thead>
              <tr>
                <th className="slot-header">Buổi</th>
                {WEEKDAYS.map((day, idx) => {
                  const isToday = safeWeek === currentWeek && idx === todayDayIndex;
                  return (
                    <th key={day} className={isToday ? 'timetable-col--today' : undefined}>
                      <div
                        style={{
                          display: 'flex',
                          flexDirection: 'column',
                          alignItems: 'center',
                          gap: '0.2rem',
                        }}
                      >
                        {day === WEEKDAY_SHORT_LABELS[idx] ? (
                          <span>{day}</span>
                        ) : (
                          <>
                            <span className="day-full">{day}</span>
                            <span className="day-short">{WEEKDAY_SHORT_LABELS[idx]}</span>
                          </>
                        )}
                        {isToday ? <span className="timetable-today-pill">Hôm nay</span> : null}
                      </div>
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody>
              {TIME_SLOTS.map((slot) => (
                <tr key={slot.key}>
                  <td className="slot-header">
                    <div className="slot-header__inner">
                      <PlayfulSticker name={slot.key} size={26} />
                      <span>{slot.label}</span>
                    </div>
                  </td>
                  {WEEKDAYS.map((dayLabel, dayIdx) => {
                    const cellTasks = weekTasks.filter(
                      (t) => t.slot === slot.key && t.dayIndex === dayIdx
                    );
                    const isTodayCol = safeWeek === currentWeek && dayIdx === todayDayIndex;
                    const isDropActive =
                      dropTarget?.dayIndex === dayIdx && dropTarget?.slot === slot.key;

                    return (
                      <td
                        key={`${slot.key}-${dayLabel}`}
                        data-day-index={dayIdx}
                        data-slot={slot.key}
                        data-drop-day={dayIdx}
                        data-drop-slot={slot.key}
                        className={`${isTodayCol ? 'timetable-col--today' : ''} ${
                          isDropActive ? 'timetable-cell--drop-active' : ''
                        }`}
                        onDragOver={(e) => handleDragOver(e, dayIdx, slot.key)}
                        onDragLeave={() => {
                          if (isDropActive) {
                            setDropTarget(null);
                          }
                        }}
                        onDrop={(e) => handleDropOnCell(e, dayIdx, slot.key)}
                      >
                        <div className="timetable-cell-list">
                          {cellTasks.map((task) => {
                            const problem = PROBLEM_DOMAINS.find((p) => p.id === task.problemId);
                            const taskLog = findLatestTaskLog(activityLogs, task.id);
                            let evalRate: number | null = null;
                            if (taskLog?.measurement) {
                              try {
                                const calc = calculateMeasurement(taskLog.measurement);
                                evalRate = calc.hasEnoughData ? calc.independentRate : null;
                              } catch {
                                evalRate = null;
                              }
                            }
                            const isDragging = draggingTaskId === task.id;
                            return (
                              <div key={task.id}>
                                <button
                                  type="button"
                                  className={`timetable-dot domain-${task.problemId} ${task.completed ? 'timetable-dot--done' : ''}`}
                                  onClick={() => setSelectedTaskId(task.id)}
                                  aria-label={`Mở chi tiết: ${task.title}`}
                                >
                                  {task.completed ? (
                                    <Check size={14} strokeWidth={3} aria-hidden="true" />
                                  ) : (
                                    <CategoryIcon name={task.problemId} size={15} />
                                  )}
                                </button>

                                <div
                                  draggable
                                  data-task-id={task.id}
                                  onDragStart={(e) => handleDragStart(e, task.id)}
                                  onDragEnd={() => {
                                    setDraggingTaskId(null);
                                    setDropTarget(null);
                                  }}
                                  className={`timetable-card domain-${task.problemId} ${task.completed ? 'timetable-card--done' : ''} ${
                                    isDragging ? 'timetable-card--dragging' : ''
                                  }`}
                                >
                                  <div className="timetable-card__bar">
                                    <button
                                      type="button"
                                      className="drag-handle-btn drag-handle-btn--sm"
                                      aria-label={`Kéo thả để đổi lịch: ${task.title}`}
                                      onPointerDown={(e) => handleStartPointerDrag(e, task)}
                                    >
                                      <GripVertical size={13} aria-hidden="true" />
                                    </button>
                                    <span className="timetable-card__domain">
                                      <CategoryIcon name={task.problemId} size={12} />
                                      {problem?.shortTitle}
                                    </span>
                                    <span className="timetable-card__dur">
                                      <Clock size={11} aria-hidden="true" />
                                      {task.durationMinutes}p
                                    </span>
                                  </div>

                                  <button
                                    type="button"
                                    className="timetable-card__trigger"
                                    onClick={() => setSelectedTaskId(task.id)}
                                    aria-label={`Xem cách làm: ${task.title}`}
                                  >
                                    <div className="timetable-card__title">{task.title}</div>
                                    {evalRate !== null ? (
                                      <span className="timetable-card__rate">
                                        Tự làm: {evalRate}%
                                      </span>
                                    ) : null}
                                    <span className="timetable-card__guide-hint">
                                      <BookOpen size={11} aria-hidden="true" />
                                      Xem &amp; đánh giá
                                    </span>
                                  </button>

                                  <button
                                    type="button"
                                    className="timetable-card__btn"
                                    onClick={() => onToggleTask(task.id)}
                                  >
                                    <Check size={12} aria-hidden="true" />
                                    {task.completed ? 'Đã xong (+1⭐)' : 'Hoàn thành'}
                                  </button>
                                  {onStartActivity && getActivityForTask(task) ? (
                                    <button
                                      type="button"
                                      className="timetable-card__btn timetable-card__btn--play"
                                      onClick={() =>
                                        onStartActivity(getActivityForTask(task)!.id, task.id)
                                      }
                                    >
                                      <Play size={12} aria-hidden="true" />
                                      Bắt đầu cùng con
                                    </button>
                                  ) : null}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="step-footer">
        <Button variant="secondary" onClick={onBack}>
          Quay lại Bước 2
        </Button>
        <Button onClick={onNext}>Xem Biểu đồ &amp; Đánh giá</Button>
      </div>

      <Modal
        isOpen={Boolean(evaluatingTask && onSaveTaskEvaluation)}
        variant="sheet"
        title={evaluatingTask ? `Đánh giá buổi tập: ${evaluatingTask.title}` : 'Đánh giá buổi tập'}
        onClose={() => setEvaluatingTaskId(null)}
      >
        {evaluatingTask && onSaveTaskEvaluation ? (
          <TaskEvaluationPanel
            key={evaluatingTask.id}
            embedded
            task={evaluatingTask}
            existingLog={evaluatingTaskLog}
            onSave={(log) => {
              onSaveTaskEvaluation(log);
              setEvaluatingTaskId(null);
            }}
            onCancel={() => setEvaluatingTaskId(null)}
          />
        ) : null}
      </Modal>

      <Modal
        isOpen={Boolean(selectedTask)}
        variant="sheet"
        title={selectedTask?.title ?? ''}
        onClose={() => setSelectedTaskId(null)}
      >
        {selectedTask ? (
          <>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: '0.75rem',
                padding: '0.75rem',
                borderRadius: '0.75rem',
                background: 'var(--bg-subtle)',
              }}
            >
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap' }}>
                  <Badge tone="info">
                    <CategoryIcon name={selectedTask.problemId} size={13} />
                    {PROBLEM_DOMAINS.find((p) => p.id === selectedTask.problemId)?.shortTitle}
                  </Badge>
                  <Badge tone="neutral">
                    {WEEKDAYS[selectedTask.dayIndex]} •{' '}
                    {TIME_SLOTS.find((s) => s.key === selectedTask.slot)?.label} •{' '}
                    {selectedTask.durationMinutes} phút
                  </Badge>
                </div>
                <p style={{ fontSize: '0.875rem', color: 'var(--text-primary)' }}>
                  <strong>Mục tiêu buổi tập:</strong> {selectedTask.goal}
                </p>
              </div>

              <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                {onStartActivity && getActivityForTask(selectedTask) ? (
                  <Button
                    onClick={() => {
                      const activity = getActivityForTask(selectedTask)!;
                      const taskId = selectedTask.id;
                      setSelectedTaskId(null);
                      onStartActivity(activity.id, taskId);
                    }}
                  >
                    <Play size={16} aria-hidden="true" />
                    Bắt đầu cùng con
                  </Button>
                ) : null}
                <Button
                  variant={selectedTask.completed ? 'secondary' : 'primary'}
                  onClick={() => onToggleTask(selectedTask.id)}
                >
                  <Check size={16} aria-hidden="true" />
                  {selectedTask.completed
                    ? 'Đã hoàn thành (+1⭐)'
                    : 'Đánh dấu hoàn thành buổi này (+1⭐)'}
                </Button>
              </div>
            </div>

            {onMoveTask || onDeleteTask ? (
              <div className="task-modal-manage-row">
                {onMoveTask ? (
                  <div
                    style={{
                      display: 'flex',
                      gap: '0.45rem',
                      flexWrap: 'wrap',
                      alignItems: 'center',
                    }}
                  >
                    <span style={{ fontSize: '0.8rem', fontWeight: 700 }}>Dời lịch:</span>
                    <select
                      aria-label="Đổi ngày buổi tập"
                      className="schedule-today-select"
                      value={selectedTask.dayIndex}
                      onChange={(e) =>
                        onMoveTask(selectedTask.id, Number(e.target.value), selectedTask.slot)
                      }
                    >
                      {WEEKDAYS.map((day, idx) => (
                        <option key={day} value={idx}>
                          Ngày {day}
                        </option>
                      ))}
                    </select>
                    <select
                      aria-label="Đổi buổi tập"
                      className="schedule-today-select"
                      value={selectedTask.slot}
                      onChange={(e) =>
                        onMoveTask(
                          selectedTask.id,
                          selectedTask.dayIndex,
                          e.target.value as TimeSlot
                        )
                      }
                    >
                      {TIME_SLOTS.map((s) => (
                        <option key={s.key} value={s.key}>
                          Buổi {s.label}
                        </option>
                      ))}
                    </select>
                  </div>
                ) : null}
                {onDeleteTask ? (
                  <Button
                    variant="secondary"
                    onClick={() => {
                      const idToRemove = selectedTask.id;
                      setSelectedTaskId(null);
                      onDeleteTask(idToRemove);
                    }}
                  >
                    <Trash2 size={15} aria-hidden="true" />
                    Xóa khỏi lịch
                  </Button>
                ) : null}
              </div>
            ) : null}

            {onSaveTaskEvaluation ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                {findLatestTaskLog(activityLogs, selectedTask.id) ? (
                  <TaskEvaluationSummary log={findLatestTaskLog(activityLogs, selectedTask.id)!} />
                ) : null}
                <TaskEvaluationPanel
                  key={selectedTask.id}
                  task={selectedTask}
                  existingLog={findLatestTaskLog(activityLogs, selectedTask.id)}
                  onSave={(log) => onSaveTaskEvaluation(log)}
                />
              </div>
            ) : null}

            {linkedMaterial ? (
              <LearningMaterialDetail key={linkedMaterial.id} material={linkedMaterial} />
            ) : null}
          </>
        ) : null}
      </Modal>

      <Modal
        isOpen={Boolean(pendingPromoteGoalId)}
        title="Chọn mục tiêu ưu tiên cần thay thế"
        onClose={() => setPendingPromoteGoalId(null)}
      >
        {pendingPromoteGoalId ? (
          <div className="mobile-stack">
            <p style={{ fontSize: '0.92rem', color: 'var(--text-secondary)' }}>
              Bạn muốn đưa{' '}
              <strong>
                “{getGoalDefinitionById(pendingPromoteGoalId)?.title ?? pendingPromoteGoalId}”
              </strong>{' '}
              lên nhóm <strong>Ưu tiên tuần này</strong> thay cho mục tiêu nào? (Mục tiêu được thay
              sẽ chuyển xuống <em>Theo dõi thêm</em>, không bị mất.)
            </p>
            <div className="mobile-stack" style={{ gap: '0.55rem' }}>
              {priorityGoalDefs.slice(0, 2).map((goal, idx) => (
                <Button
                  key={goal.id}
                  variant="secondary"
                  className="btn-eval"
                  onClick={() => handleReplacePrioritySlot(idx === 0 ? 0 : 1)}
                >
                  Thay cho Ưu tiên #{idx + 1}: {goal.title}
                </Button>
              ))}
            </div>
            <div className="mobile-card-actions" style={{ justifyContent: 'flex-end' }}>
              <Button variant="secondary" onClick={() => setPendingPromoteGoalId(null)}>
                Hủy
              </Button>
            </div>
          </div>
        ) : null}
      </Modal>

      {pointerDrag ? (
        <div
          className="touch-drag-ghost"
          style={{ left: `${pointerDrag.x}px`, top: `${pointerDrag.y}px` }}
          aria-hidden="true"
        >
          <GripVertical size={15} />
          <span>{pointerDrag.title}</span>
        </div>
      ) : null}
    </section>
  );
}
