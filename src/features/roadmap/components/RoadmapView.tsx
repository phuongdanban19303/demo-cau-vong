import { useState, type DragEvent } from 'react';
import {
  BookOpen,
  CalendarDays,
  Check,
  Clock,
  Database,
  GripVertical,
  Pencil,
  Play,
  Plus,
  Repeat,
  Sparkles,
  Trash2,
  Utensils,
} from 'lucide-react';
import { ACTIVITIES, getActivityForTask } from '@/features/activities';
import { PROBLEM_DOMAINS, type ProblemId } from '@/features/assessment';
import { LEARNING_MATERIALS, LearningMaterialDetail } from '@/features/solutions';
import {
  Badge,
  Button,
  Card,
  CategoryIcon,
  Modal,
  PlayfulSticker,
  ProgressBar,
} from '@/components/ui';
import {
  DAILY_FIXED_ROUTINES,
  DURATION_WEEKS_COUNT,
  FEEDING_METHOD_LABELS,
  FEEDING_PLAN_PRESETS,
  getRoadmapStartDate,
  getTodayDayIndex,
  resolveTaskCalendarDate,
  TIME_SLOTS,
  WEEKDAY_SHORT_LABELS,
  WEEKDAYS,
} from '../data/roadmaps.data';
import type {
  ChildResponse,
  DailyOutcomeRating,
  DailyOutcomeRecord,
  FeedingPlanPresetId,
  RoadmapDuration,
  TimeSlot,
  TimetableTask,
} from '../types/roadmap.types';
import { FeedingOutcomeModal, type FeedingOutcomePayload } from './FeedingOutcomeModal';
import { TaskEditorModal } from './TaskEditorModal';

export interface RoadmapViewProps {
  selectedProblemIds: ProblemId[];
  duration: RoadmapDuration;
  currentWeek?: number;
  tasks: TimetableTask[];
  stars: number;
  roadmapStartDate?: string;
  feedingOutcomes?: DailyOutcomeRecord[];
  onChangeDuration: (duration: RoadmapDuration) => void;
  onToggleTask: (taskId: string) => void;
  onCompleteWeekSample: (weekNumber: number) => void;
  onRecordFeedingOutcome?: (payload: FeedingOutcomePayload) => void;
  onUpdateTask?: (task: TimetableTask) => void;
  onAddCustomTask?: (task: Omit<TimetableTask, 'id' | 'completed'>) => void;
  onApplyFeedingPreset?: (presetId: FeedingPlanPresetId) => void;
  onSeedFeedingSample14Days?: () => void;
  onStartActivity?: (activityId: string, taskId: string) => void;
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

const OUTCOME_BADGE_MAP: Record<DailyOutcomeRating, { label: string; className: string }> = {
  'not-eaten': { label: 'Chưa ăn', className: 'outcome-rating-pill--not-eaten' },
  eaten: { label: 'Đã ăn', className: 'outcome-rating-pill--eaten' },
  liked: { label: 'Thích ăn', className: 'outcome-rating-pill--liked' },
};

export function RoadmapView({
  selectedProblemIds,
  duration,
  currentWeek = 1,
  tasks,
  stars,
  roadmapStartDate,
  feedingOutcomes = [],
  onChangeDuration,
  onToggleTask,
  onCompleteWeekSample,
  onRecordFeedingOutcome,
  onUpdateTask,
  onAddCustomTask,
  onApplyFeedingPreset,
  onSeedFeedingSample14Days,
  onStartActivity,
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
  const [outcomeTargetTaskId, setOutcomeTargetTaskId] = useState<string | null>(null);
  const [editorState, setEditorState] = useState<{
    mode: 'create' | 'edit';
    task: TimetableTask | null;
  } | null>(null);
  const [activePresetId, setActivePresetId] = useState<FeedingPlanPresetId | null>(null);
  const [dailyResponse, setDailyResponse] = useState<ChildResponse>('neutral');
  const [paceMessage, setPaceMessage] = useState<string | null>(null);
  const [scheduleActivityId, setScheduleActivityId] = useState<string>(ACTIVITIES[0]?.id ?? '');
  const [scheduleDayIdx, setScheduleDayIdx] = useState<number>(todayDayIndex);
  const [scheduleSlot, setScheduleSlot] = useState<TimeSlot>('morning');
  const [draggingTaskId, setDraggingTaskId] = useState<string | null>(null);
  const [dropTarget, setDropTarget] = useState<{ dayIndex: number; slot: TimeSlot } | null>(null);

  const hasFeedingFocus = selectedProblemIds.includes('feeding-gi');
  const effectiveStartDate = roadmapStartDate ?? getRoadmapStartDate();
  const outcomeTargetTask = tasks.find((t) => t.id === outcomeTargetTaskId) ?? null;
  const defaultOutcomeDate = outcomeTargetTask
    ? resolveTaskCalendarDate(
        effectiveStartDate,
        outcomeTargetTask.weekNumber,
        outcomeTargetTask.dayIndex
      )
    : effectiveStartDate;

  const latestOutcomeByTaskId = new Map<string, DailyOutcomeRecord>();
  for (const record of feedingOutcomes) {
    latestOutcomeByTaskId.set(record.taskId, record);
  }

  const handleRequestComplete = (task: TimetableTask) => {
    if (!task.completed && task.problemId === 'feeding-gi' && onRecordFeedingOutcome) {
      setSelectedTaskId(null);
      setOutcomeTargetTaskId(task.id);
      return;
    }
    onToggleTask(task.id);
  };

  const totalWeeks = DURATION_WEEKS_COUNT[duration];
  const safeWeek = activeWeek > totalWeeks ? 1 : activeWeek;

  const weekTasks = tasks.filter(
    (t) =>
      t.weekNumber === safeWeek &&
      (selectedProblemIds.includes(t.problemId) || Boolean(t.activityId))
  );
  const allActiveTasks = tasks.filter(
    (t) => selectedProblemIds.includes(t.problemId) || Boolean(t.activityId)
  );
  const completedCount = allActiveTasks.filter((t) => t.completed).length;

  const selectedTask = tasks.find((t) => t.id === selectedTaskId) ?? null;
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
    <section
      aria-label="Lộ trình đồng hành tập luyện"
      style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}
    >
      <div className="section-header">
        <div>
          <h2>
            <CalendarDays size={22} aria-hidden="true" />
            Bước 3: Thời khóa biểu Đồng hành
          </h2>
          <p>
            Kéo &amp; thả thẻ giữa các ngày/buổi để đổi lịch, bấm vào thẻ xem hướng dẫn hoặc điều
            chỉnh nhịp độ theo sức của con.
          </p>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', flexWrap: 'wrap' }}>
          <Badge tone="warning">
            <PlayfulSticker name="star" size={18} />
            {stars} sao khích lệ
          </Badge>
        </div>
      </div>

      <Card>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '0.75rem',
            alignItems: 'center',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
            <span style={{ fontSize: '0.85rem', fontWeight: 700 }}>Gói lộ trình:</span>
            <div className="pill-group" role="group" aria-label="Chọn thời lượng lộ trình">
              {DURATION_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  className={`pill-btn ${duration === opt.value ? 'pill-btn--active' : ''}`}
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

          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            {onOpenNowNext ? (
              <Button variant="secondary" onClick={onOpenNowNext}>
                <Clock size={15} aria-hidden="true" />
                Chuyển việc Bây giờ → Tiếp theo
              </Button>
            ) : null}
            <Button variant="secondary" onClick={() => onCompleteWeekSample(safeWeek)}>
              <Sparkles size={15} aria-hidden="true" />
              Hoàn thành mẫu tuần {safeWeek}
            </Button>
          </div>
        </div>

        <ProgressBar
          value={completedCount}
          max={allActiveTasks.length || 1}
          label={`Tiến độ toàn lộ trình (${completedCount}/${allActiveTasks.length} buổi)`}
        />

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '0.75rem',
            alignItems: 'center',
          }}
        >
          <div className="pill-group" role="group" aria-label="Chọn tuần hiển thị">
            {Array.from({ length: totalWeeks }, (_, idx) => idx + 1).map((weekNum) => (
              <button
                key={weekNum}
                type="button"
                className={`pill-btn ${safeWeek === weekNum ? 'pill-btn--active' : ''}`}
                onClick={() => setActiveWeek(weekNum)}
              >
                Tuần {weekNum}
              </button>
            ))}
          </div>

          <div className="pill-group" role="group" aria-label="Phản hồi nhịp độ của con">
            {RESPONSE_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                type="button"
                aria-pressed={dailyResponse === opt.value}
                className={`pill-btn ${dailyResponse === opt.value ? 'pill-btn--active' : ''}`}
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

        <div className="daily-routines-strip">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', flexWrap: 'wrap' }}>
            <Repeat size={15} color="#0284c7" aria-hidden="true" />
            <strong style={{ fontSize: '0.84rem' }}>
              Nếp sinh hoạt lặp đều mỗi ngày (TEACCH):
            </strong>
            <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
              Giữ ổn định mỗi ngày để con yên tâm, kết hợp các bài kỹ năng rải nhẹ bên dưới.
            </span>
          </div>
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
        </div>

        {onScheduleToday ? (
          <div className="schedule-today-bar">
            <label htmlFor="schedule-today-activity" className="schedule-today-bar__label">
              Chọn bài thực hành cho tuần {safeWeek}
            </label>
            <div className="schedule-today-bar__controls">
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
              <select
                aria-label="Chọn ngày trong tuần"
                className="schedule-today-select"
                value={scheduleDayIdx}
                onChange={(e) => setScheduleDayIdx(Number(e.target.value))}
              >
                {WEEKDAYS.map((day, idx) => (
                  <option key={day} value={idx}>
                    {safeWeek === currentWeek && idx === todayDayIndex
                      ? `Ngày hôm nay (${day})`
                      : `Ngày ${day}`}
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
              <Button
                variant="secondary"
                onClick={() =>
                  onScheduleToday(scheduleActivityId, scheduleSlot, scheduleDayIdx, safeWeek)
                }
              >
                <Plus size={15} aria-hidden="true" />
                {safeWeek === currentWeek && scheduleDayIdx === todayDayIndex
                  ? 'Thêm vào hôm nay'
                  : 'Thêm vào lịch'}
              </Button>
            </div>
          </div>
        ) : null}

        {hasFeedingFocus &&
        (onApplyFeedingPreset || onAddCustomTask || onSeedFeedingSample14Days) ? (
          <div className="feeding-plan-bar" aria-label="Tùy chọn kế hoạch ăn uống cho con">
            <div className="feeding-plan-bar__head">
              <Utensils size={16} color="#0284c7" aria-hidden="true" />
              <strong>Kế hoạch can thiệp ăn uống cho con:</strong>
              <span>
                Chọn 1 lộ trình mẫu gợi ý, tự thêm món con thích hoặc chỉnh sửa từng buổi theo giờ
                ăn gia đình.
              </span>
            </div>
            <div className="feeding-plan-bar__actions">
              {onApplyFeedingPreset
                ? FEEDING_PLAN_PRESETS.map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
                      className={`pill-btn ${activePresetId === preset.id ? 'pill-btn--active' : ''}`}
                      onClick={() => {
                        setActivePresetId(preset.id);
                        setActiveWeek(1);
                        onApplyFeedingPreset(preset.id);
                      }}
                      title={preset.description}
                    >
                      Mẫu: {preset.label}
                    </button>
                  ))
                : null}
              {onAddCustomTask ? (
                <Button
                  variant="secondary"
                  onClick={() => setEditorState({ mode: 'create', task: null })}
                >
                  <Plus size={15} aria-hidden="true" />
                  Tự lên kế hoạch cá nhân
                </Button>
              ) : null}
              {onSeedFeedingSample14Days ? (
                <Button variant="secondary" onClick={onSeedFeedingSample14Days}>
                  <Database size={15} aria-hidden="true" />
                  Tạo dữ liệu mẫu 14 ngày
                </Button>
              ) : null}
            </div>
          </div>
        ) : null}
      </Card>

      <div className="timetable-mobile-legend">
        {selectedProblemIds.map((problemId) => {
          const problem = PROBLEM_DOMAINS.find((p) => p.id === problemId);
          return (
            <span key={problemId} className={`selected-tag domain-${problemId}`}>
              <CategoryIcon name={problemId} size={12} />
              {problem?.shortTitle}
            </span>
          );
        })}
        <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', width: '100%' }}>
          Kéo &amp; thả thẻ để đổi ngày/buổi hoặc chạm để xem hướng dẫn &amp; đánh dấu hoàn thành.
        </span>
      </div>

      <div className="timetable-wrap">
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
                          const isDragging = draggingTaskId === task.id;
                          const latestOutcome = latestOutcomeByTaskId.get(task.id);
                          const outcomeMeta = latestOutcome
                            ? OUTCOME_BADGE_MAP[latestOutcome.rating]
                            : null;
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
                                <button
                                  type="button"
                                  className="timetable-card__trigger"
                                  onClick={() => setSelectedTaskId(task.id)}
                                  aria-label={`Xem cách làm: ${task.title}`}
                                >
                                  <div className="timetable-card__top">
                                    <span
                                      style={{
                                        display: 'inline-flex',
                                        alignItems: 'center',
                                        gap: 3,
                                      }}
                                    >
                                      <GripVertical
                                        size={12}
                                        color="var(--text-secondary)"
                                        aria-hidden="true"
                                      />
                                      <CategoryIcon name={task.problemId} size={13} />
                                      {problem?.shortTitle}
                                    </span>
                                    <span
                                      style={{
                                        display: 'inline-flex',
                                        alignItems: 'center',
                                        gap: 2,
                                        color: 'var(--text-secondary)',
                                      }}
                                    >
                                      <Clock size={11} aria-hidden="true" />
                                      {task.durationMinutes}p
                                    </span>
                                  </div>
                                  <div
                                    style={{
                                      fontWeight: 700,
                                      color: 'var(--text-primary)',
                                      textAlign: 'left',
                                    }}
                                  >
                                    {task.title}
                                  </div>
                                  {task.methodId ? (
                                    <span className="timetable-card__method-tag">
                                      {FEEDING_METHOD_LABELS[task.methodId]}
                                    </span>
                                  ) : null}
                                  {outcomeMeta ? (
                                    <span
                                      className={`outcome-rating-pill ${outcomeMeta.className}`}
                                    >
                                      Đánh giá: {outcomeMeta.label}
                                    </span>
                                  ) : null}
                                  <span className="timetable-card__guide-hint">
                                    <BookOpen size={11} aria-hidden="true" />
                                    Xem cách làm
                                  </span>
                                </button>

                                <div className="timetable-card__actions-row">
                                  <button
                                    type="button"
                                    className="timetable-card__btn"
                                    onClick={() => handleRequestComplete(task)}
                                  >
                                    <Check size={12} aria-hidden="true" />
                                    {task.completed ? 'Đã xong (+1⭐)' : 'Hoàn thành'}
                                  </button>
                                  {onUpdateTask ? (
                                    <button
                                      type="button"
                                      className="timetable-card__btn timetable-card__btn--edit"
                                      onClick={() => setEditorState({ mode: 'edit', task })}
                                      aria-label={`Sửa hoạt động: ${task.title}`}
                                    >
                                      <Pencil size={11} aria-hidden="true" />
                                      Sửa
                                    </button>
                                  ) : null}
                                </div>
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

      <div className="step-footer">
        <Button variant="secondary" onClick={onBack}>
          Quay lại Bước 2
        </Button>
        <Button onClick={onNext}>Xem Biểu đồ &amp; Đánh giá</Button>
      </div>

      <Modal
        isOpen={Boolean(selectedTask)}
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
                  onClick={() => handleRequestComplete(selectedTask)}
                >
                  <Check size={16} aria-hidden="true" />
                  {selectedTask.completed
                    ? 'Đã hoàn thành (+1⭐)'
                    : 'Đánh dấu hoàn thành buổi này (+1⭐)'}
                </Button>
              </div>
            </div>

            {onMoveTask || onDeleteTask || onUpdateTask ? (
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
                {onUpdateTask ? (
                  <Button
                    variant="secondary"
                    onClick={() => {
                      const taskToEdit = selectedTask;
                      setSelectedTaskId(null);
                      setEditorState({ mode: 'edit', task: taskToEdit });
                    }}
                  >
                    <Pencil size={15} aria-hidden="true" />
                    Sửa nội dung / lịch
                  </Button>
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

            {linkedMaterial ? (
              <LearningMaterialDetail key={linkedMaterial.id} material={linkedMaterial} />
            ) : null}
          </>
        ) : null}
      </Modal>

      <FeedingOutcomeModal
        key={
          outcomeTargetTask
            ? `${outcomeTargetTask.id}-${defaultOutcomeDate}`
            : 'feeding-outcome-closed'
        }
        isOpen={Boolean(outcomeTargetTask && onRecordFeedingOutcome)}
        task={outcomeTargetTask}
        defaultDate={defaultOutcomeDate}
        onClose={() => setOutcomeTargetTaskId(null)}
        onSave={(payload) => {
          onRecordFeedingOutcome?.(payload);
          setOutcomeTargetTaskId(null);
        }}
      />

      <TaskEditorModal
        key={
          editorState
            ? `${editorState.mode}-${editorState.task?.id ?? `week-${safeWeek}`}`
            : 'task-editor-closed'
        }
        isOpen={Boolean(editorState)}
        mode={editorState?.mode ?? 'create'}
        weekNumber={safeWeek}
        initialTask={editorState?.task ?? null}
        defaultDayIndex={todayDayIndex}
        onClose={() => setEditorState(null)}
        onSaveCreate={(newTask) => {
          onAddCustomTask?.(newTask);
          setEditorState(null);
        }}
        onSaveEdit={(updated) => {
          onUpdateTask?.(updated);
          setEditorState(null);
        }}
      />
    </section>
  );
}
