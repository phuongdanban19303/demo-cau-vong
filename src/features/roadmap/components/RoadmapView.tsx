import { useState, type DragEvent } from 'react';
import {
  BookOpen,
  CalendarDays,
  Check,
  Clock,
  GripVertical,
  Play,
  Plus,
  Repeat,
  ShieldAlert,
  Sparkles,
  Trash2,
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
  getTodayDayIndex,
  MELTDOWN_SOS_STEPS,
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

export interface RoadmapViewProps {
  selectedProblemIds: ProblemId[];
  duration: RoadmapDuration;
  currentWeek?: number;
  tasks: TimetableTask[];
  stars: number;
  onChangeDuration: (duration: RoadmapDuration) => void;
  onToggleTask: (taskId: string) => void;
  onCompleteWeekSample: (weekNumber: number) => void;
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
  stars,
  onChangeDuration,
  onToggleTask,
  onCompleteWeekSample,
  onStartActivity,
  onScheduleToday,
  onMoveTask,
  onDeleteTask,
  onAdjustWeekPace,
  onBack,
  onNext,
}: RoadmapViewProps) {
  const todayDayIndex = getTodayDayIndex();
  const [activeWeek, setActiveWeek] = useState(
    Math.max(1, Math.min(currentWeek, DURATION_WEEKS_COUNT[duration]))
  );
  const [sosOpen, setSosOpen] = useState(false);
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  const [dailyResponse, setDailyResponse] = useState<ChildResponse>('neutral');
  const [paceMessage, setPaceMessage] = useState<string | null>(null);
  const [scheduleActivityId, setScheduleActivityId] = useState<string>(ACTIVITIES[0]?.id ?? '');
  const [scheduleDayIdx, setScheduleDayIdx] = useState<number>(todayDayIndex);
  const [scheduleSlot, setScheduleSlot] = useState<TimeSlot>('morning');
  const [draggingTaskId, setDraggingTaskId] = useState<string | null>(null);
  const [dropTarget, setDropTarget] = useState<{ dayIndex: number; slot: TimeSlot } | null>(null);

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
          <Button variant="danger" onClick={() => setSosOpen(true)}>
            <ShieldAlert size={16} aria-hidden="true" />
            SOS Meltdown
          </Button>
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

          <Button variant="secondary" onClick={() => onCompleteWeekSample(safeWeek)}>
            <Sparkles size={15} aria-hidden="true" />
            Hoàn thành mẫu tuần {safeWeek}
          </Button>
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
                                  <span className="timetable-card__guide-hint">
                                    <BookOpen size={11} aria-hidden="true" />
                                    Xem cách làm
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

            {linkedMaterial ? (
              <LearningMaterialDetail key={linkedMaterial.id} material={linkedMaterial} />
            ) : null}
          </>
        ) : null}
      </Modal>

      <Modal
        isOpen={sosOpen}
        title="Quy trình SOS Hạ nhiệt Meltdown (4 bước)"
        onClose={() => setSosOpen(false)}
      >
        <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
          Ưu tiên an toàn và giảm kích thích khi trẻ bị quá tải giác quan/cảm xúc:
        </p>
        <ol className="symptom-list" style={{ fontSize: '0.925rem', color: 'var(--text-primary)' }}>
          {MELTDOWN_SOS_STEPS.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
      </Modal>
    </section>
  );
}
