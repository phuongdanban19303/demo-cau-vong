import { useState } from 'react';
import { BookOpen, CalendarDays, Check, Clock, ShieldAlert, Sparkles } from 'lucide-react';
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
  DURATION_WEEKS_COUNT,
  MELTDOWN_SOS_STEPS,
  TIME_SLOTS,
  WEEKDAY_SHORT_LABELS,
  WEEKDAYS,
} from '../data/roadmaps.data';
import type { ChildResponse, RoadmapDuration, TimetableTask } from '../types/roadmap.types';

export interface RoadmapViewProps {
  selectedProblemIds: ProblemId[];
  duration: RoadmapDuration;
  tasks: TimetableTask[];
  stars: number;
  onChangeDuration: (duration: RoadmapDuration) => void;
  onToggleTask: (taskId: string) => void;
  onCompleteWeekSample: (weekNumber: number) => void;
  onBack: () => void;
  onNext: () => void;
}

const DURATION_OPTIONS: Array<{ value: RoadmapDuration; label: string }> = [
  { value: '1w', label: '1 tuần' },
  { value: '1m', label: '1 tháng' },
  { value: '2m', label: '2 tháng' },
];

const RESPONSE_OPTIONS: Array<{ value: ChildResponse; label: string }> = [
  { value: 'challenging', label: 'Còn khó khăn' },
  { value: 'neutral', label: 'Bình thường' },
  { value: 'positive', label: 'Hợp tác tốt' },
];

export function RoadmapView({
  selectedProblemIds,
  duration,
  tasks,
  stars,
  onChangeDuration,
  onToggleTask,
  onCompleteWeekSample,
  onBack,
  onNext,
}: RoadmapViewProps) {
  const [activeWeek, setActiveWeek] = useState(1);
  const [sosOpen, setSosOpen] = useState(false);
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  const [dailyResponse, setDailyResponse] = useState<ChildResponse>('positive');

  const totalWeeks = DURATION_WEEKS_COUNT[duration];
  const safeWeek = activeWeek > totalWeeks ? 1 : activeWeek;

  const weekTasks = tasks.filter(
    (t) => t.weekNumber === safeWeek && selectedProblemIds.includes(t.problemId)
  );
  const allActiveTasks = tasks.filter((t) => selectedProblemIds.includes(t.problemId));
  const completedCount = allActiveTasks.filter((t) => t.completed).length;

  const selectedTask = tasks.find((t) => t.id === selectedTaskId) ?? null;
  const linkedMaterial = selectedTask
    ? (LEARNING_MATERIALS.find((m) => m.id === selectedTask.materialId) ?? null)
    : null;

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
            Nhấn vào từng nhiệm vụ để xem chi tiết cách làm &amp; học liệu hướng dẫn, sau đó tick
            hoàn thành.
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

          <div className="pill-group">
            {RESPONSE_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                type="button"
                className={`pill-btn ${dailyResponse === opt.value ? 'pill-btn--active' : ''}`}
                onClick={() => setDailyResponse(opt.value)}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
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
          Chạm vào biểu tượng tròn trên lịch để xem hướng dẫn &amp; đánh dấu hoàn thành.
        </span>
      </div>

      <div className="timetable-wrap">
        <table className="timetable" aria-label="Thời khóa biểu đồng hành">
          <thead>
            <tr>
              <th className="slot-header">Buổi</th>
              {WEEKDAYS.map((day, idx) => (
                <th key={day}>
                  {day === WEEKDAY_SHORT_LABELS[idx] ? (
                    day
                  ) : (
                    <>
                      <span className="day-full">{day}</span>
                      <span className="day-short">{WEEKDAY_SHORT_LABELS[idx]}</span>
                    </>
                  )}
                </th>
              ))}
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
                  return (
                    <td key={`${slot.key}-${dayLabel}`}>
                      <div className="timetable-cell-list">
                        {cellTasks.map((task) => {
                          const problem = PROBLEM_DOMAINS.find((p) => p.id === task.problemId);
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
                                className={`timetable-card domain-${task.problemId} ${task.completed ? 'timetable-card--done' : ''}`}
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
