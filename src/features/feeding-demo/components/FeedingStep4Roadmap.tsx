import { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Check,
  Edit3,
  Plus,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { Badge, Button, Card, Modal } from '@/components/ui';
import {
  FEEDING_MEAL_SLOTS,
  FEEDING_METHOD_LABELS,
  FEEDING_WEEKDAYS,
  formatLocalDateKey,
} from '../data/feedingDemo.data';
import type {
  DailyFeedingOutcomeRecord,
  FeedingMealSlot,
  FeedingMethodTag,
  FeedingOutcomeRating,
  FeedingPlanDuration,
  FeedingPlanTask,
} from '../types/feedingDemo.types';

export interface FeedingStep4RoadmapProps {
  duration: FeedingPlanDuration;
  tasks: FeedingPlanTask[];
  records: DailyFeedingOutcomeRecord[];
  onChangeDuration: (duration: FeedingPlanDuration) => void;
  onAddCustomTask: (task: FeedingPlanTask) => void;
  onUpdateTask: (task: FeedingPlanTask) => void;
  onDeleteTask: (taskId: string) => void;
  onRecordOutcome: (record: DailyFeedingOutcomeRecord) => void;
  onSeedSample14Days: () => void;
  onBack: () => void;
  onNext: () => void;
}

const DURATION_OPTIONS: Array<{ value: FeedingPlanDuration; label: string }> = [
  { value: '1w', label: '1 tuần' },
  { value: '1m', label: '1 tháng' },
  { value: '2m', label: '2 tháng' },
];

const OUTCOME_OPTIONS: Array<{
  value: FeedingOutcomeRating;
  title: string;
  desc: string;
  emoji: string;
}> = [
  {
    value: 'not-eaten',
    emoji: '🥣',
    title: 'Con chưa ăn',
    desc: 'Con mới nhìn, ngửi, chạm muỗng hoặc đặt vào bát không cảm ơn (vẫn tính 1 lượt tiếp xúc tích cực +1⭐).',
  },
  {
    value: 'eaten',
    emoji: '🥄',
    title: 'Con đã ăn',
    desc: 'Con chịu liếm, nếm đầu lưỡi hoặc ăn được 1–2 miếng nhỏ không căng thẳng (+1⭐).',
  },
  {
    value: 'liked',
    emoji: '😋',
    title: 'Con thích ăn',
    desc: 'Con hợp tác vui vẻ, ăn hết phần làm quen 20% hoặc chủ động xin thêm (+1⭐).',
  },
];

const RATING_BADGE: Record<
  FeedingOutcomeRating,
  { label: string; tone: 'warning' | 'info' | 'success' }
> = {
  'not-eaten': { label: 'Con chưa ăn (tiếp xúc)', tone: 'warning' },
  eaten: { label: 'Con đã ăn', tone: 'info' },
  liked: { label: 'Con thích ăn', tone: 'success' },
};

export function FeedingStep4Roadmap({
  duration,
  tasks,
  records,
  onChangeDuration,
  onAddCustomTask,
  onUpdateTask,
  onDeleteTask,
  onRecordOutcome,
  onSeedSample14Days,
  onBack,
  onNext,
}: FeedingStep4RoadmapProps) {
  const [showAddForm, setShowAddForm] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newMethod, setNewMethod] = useState<FeedingMethodTag>('food-chaining');
  const [newDayIdx, setNewDayIdx] = useState(0);
  const [newSlot, setNewSlot] = useState<FeedingMealSlot>('noon');
  const [newMinutes, setNewMinutes] = useState(15);
  const [addError, setAddError] = useState('');

  const [editingTaskId, setEditingTaskId] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState<FeedingPlanTask | null>(null);

  const [evaluatingTask, setEvaluatingTask] = useState<FeedingPlanTask | null>(null);
  const [evalDate, setEvalDate] = useState(() => formatLocalDateKey(new Date()));
  const [evalRating, setEvalRating] = useState<FeedingOutcomeRating>('eaten');
  const [evalNote, setEvalNote] = useState('');

  const handleSaveNewTask = () => {
    if (!newTitle.trim()) {
      setAddError('Vui lòng nhập tên món hoặc hoạt động mục tiêu cho bé.');
      return;
    }
    onAddCustomTask({
      id: `custom-feed-${Date.now()}`,
      title: newTitle.trim(),
      methodTag: newMethod,
      dayIndex: newDayIdx,
      mealSlot: newSlot,
      durationMinutes: newMinutes,
      isCustom: true,
    });
    setNewTitle('');
    setAddError('');
    setShowAddForm(false);
  };

  const handleOpenEvalModal = (task: FeedingPlanTask) => {
    setEvaluatingTask(task);
    setEvalDate(formatLocalDateKey(new Date()));
    setEvalRating('eaten');
    setEvalNote('');
  };

  const handleSaveOutcome = () => {
    if (!evaluatingTask) return;
    onRecordOutcome({
      id: `feed-rec-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      taskId: evaluatingTask.id,
      activityTitle: evaluatingTask.title,
      methodTag: evaluatingTask.methodTag,
      date: evalDate,
      mealSlot: evaluatingTask.mealSlot,
      rating: evalRating,
      note: evalNote.trim() || undefined,
      createdAt: new Date().toISOString(),
    });
    setEvaluatingTask(null);
  };

  return (
    <div className="mobile-stack">
      <Card>
        <div className="progress-card-head">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <CalendarDays size={20} color="#16a34a" aria-hidden="true" />
            <h2 style={{ fontSize: '1.15rem', fontWeight: 800 }}>
              Bước 4: Lộ trình thực hành &amp; Đánh giá bữa ăn
            </h2>
          </div>
          <Badge tone="success">Đã ghi {records.length} bữa</Badge>
        </div>

        <p style={{ fontSize: '0.92rem', color: 'var(--text-secondary)' }}>
          Chọn gói lộ trình mẫu, chỉnh sửa món ăn theo khẩu vị gia đình hoặc tự thêm hoạt động
          riêng. Sau mỗi bữa, bấm <strong>Hoàn thành &amp; đánh giá</strong> theo 3 mức đơn giản
          (+1⭐ khích lệ con).
        </p>

        <div className="mobile-card-actions" style={{ justifyContent: 'space-between' }}>
          <div className="pill-group" role="group" aria-label="Chọn gói thời lượng lộ trình">
            {DURATION_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                type="button"
                aria-pressed={duration === opt.value}
                className={`pill-btn ${duration === opt.value ? 'pill-btn--active' : ''}`}
                onClick={() => onChangeDuration(opt.value)}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <div className="mobile-card-actions">
            <Button variant="secondary" onClick={() => setShowAddForm((prev) => !prev)}>
              <Plus size={15} aria-hidden="true" />+ Thêm hoạt động riêng
            </Button>
            <Button variant="secondary" className="btn-eval" onClick={onSeedSample14Days}>
              <Sparkles size={15} aria-hidden="true" />
              Tạo dữ liệu mẫu 14 ngày
            </Button>
          </div>
        </div>

        {showAddForm ? (
          <div className="task-eval-panel">
            <strong style={{ fontSize: '0.96rem' }}>
              Tự tạo hoạt động ăn uống cá nhân cho con
            </strong>
            <label className="activity-log-field">
              <span className="activity-log-field__label">Tên món hoặc hoạt động mục tiêu</span>
              <input
                type="text"
                className="activity-note-input"
                placeholder="Ví dụ: Bí đỏ hấp cắt que nhỏ cạnh cơm trắng"
                value={newTitle}
                onChange={(e) => {
                  setNewTitle(e.target.value);
                  setAddError('');
                }}
              />
            </label>

            <div className="grid-2">
              <label className="activity-log-field">
                <span className="activity-log-field__label">Chọn phương pháp áp dụng</span>
                <select
                  className="activity-note-input"
                  value={newMethod}
                  onChange={(e) => setNewMethod(e.target.value as FeedingMethodTag)}
                >
                  {Object.entries(FEEDING_METHOD_LABELS).map(([k, label]) => (
                    <option key={k} value={k}>
                      {label}
                    </option>
                  ))}
                </select>
              </label>

              <label className="activity-log-field">
                <span className="activity-log-field__label">Chọn ngày trong tuần</span>
                <select
                  className="activity-note-input"
                  value={newDayIdx}
                  onChange={(e) => setNewDayIdx(Number(e.target.value))}
                >
                  {FEEDING_WEEKDAYS.map((day, idx) => (
                    <option key={day} value={idx}>
                      {day}
                    </option>
                  ))}
                </select>
              </label>

              <label className="activity-log-field">
                <span className="activity-log-field__label">Chọn buổi ăn</span>
                <select
                  className="activity-note-input"
                  value={newSlot}
                  onChange={(e) => setNewSlot(e.target.value as FeedingMealSlot)}
                >
                  {FEEDING_MEAL_SLOTS.map((slot) => (
                    <option key={slot.key} value={slot.key}>
                      {slot.label}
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
                  value={newMinutes}
                  onChange={(e) => setNewMinutes(Math.max(5, Number(e.target.value) || 15))}
                />
              </label>
            </div>

            {addError ? (
              <p className="error-text" role="alert">
                {addError}
              </p>
            ) : null}

            <div className="mobile-card-actions">
              <Button variant="secondary" onClick={() => setShowAddForm(false)}>
                Hủy
              </Button>
              <Button onClick={handleSaveNewTask}>Lưu vào lộ trình</Button>
            </div>
          </div>
        ) : null}
      </Card>

      <div className="mobile-stack">
        {FEEDING_WEEKDAYS.map((dayName, dayIdx) => {
          const dayTasks = tasks.filter((t) => t.dayIndex === dayIdx);
          if (dayTasks.length === 0) {
            return null;
          }
          return (
            <Card key={dayName}>
              <div className="progress-card-head">
                <strong style={{ fontSize: '1.02rem' }}>{dayName}</strong>
                <Badge tone="neutral">{dayTasks.length} hoạt động</Badge>
              </div>

              <div className="mobile-stack" style={{ gap: '0.7rem' }}>
                {dayTasks.map((task) => {
                  const latestRecord = [...records]
                    .filter((r) => r.taskId === task.id)
                    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))[0];
                  const slotLabel =
                    FEEDING_MEAL_SLOTS.find((s) => s.key === task.mealSlot)?.label ?? task.mealSlot;
                  const isEditing = editingTaskId === task.id && editDraft;

                  return (
                    <div key={task.id} className="mobile-task-card">
                      <div className="mobile-task-header">
                        <div style={{ minWidth: 0 }}>
                          <strong className="mobile-task-title">{task.title}</strong>
                          <div className="mobile-task-meta">
                            {slotLabel} · {task.durationMinutes} phút ·{' '}
                            {FEEDING_METHOD_LABELS[task.methodTag]}
                          </div>
                        </div>
                        {latestRecord ? (
                          <Badge tone={RATING_BADGE[latestRecord.rating].tone}>
                            {RATING_BADGE[latestRecord.rating].label}
                          </Badge>
                        ) : (
                          <Badge tone="neutral">{slotLabel}</Badge>
                        )}
                      </div>

                      {latestRecord?.note ? (
                        <div className="task-eval-summary">
                          <span style={{ fontSize: '0.84rem' }}>
                            <strong>Ghi nhận gần nhất ({latestRecord.date}):</strong>{' '}
                            {latestRecord.note}
                          </span>
                        </div>
                      ) : null}

                      {isEditing && editDraft ? (
                        <div className="task-eval-panel">
                          <label className="activity-log-field">
                            <span className="activity-log-field__label">
                              Sửa tên món / hoạt động
                            </span>
                            <input
                              type="text"
                              className="activity-note-input"
                              value={editDraft.title}
                              onChange={(e) =>
                                setEditDraft({ ...editDraft, title: e.target.value })
                              }
                            />
                          </label>
                          <div className="grid-2">
                            <label className="activity-log-field">
                              <span className="activity-log-field__label">Đổi ngày</span>
                              <select
                                className="activity-note-input"
                                value={editDraft.dayIndex}
                                onChange={(e) =>
                                  setEditDraft({
                                    ...editDraft,
                                    dayIndex: Number(e.target.value),
                                  })
                                }
                              >
                                {FEEDING_WEEKDAYS.map((d, i) => (
                                  <option key={d} value={i}>
                                    {d}
                                  </option>
                                ))}
                              </select>
                            </label>
                            <label className="activity-log-field">
                              <span className="activity-log-field__label">Đổi buổi ăn</span>
                              <select
                                className="activity-note-input"
                                value={editDraft.mealSlot}
                                onChange={(e) =>
                                  setEditDraft({
                                    ...editDraft,
                                    mealSlot: e.target.value as FeedingMealSlot,
                                  })
                                }
                              >
                                {FEEDING_MEAL_SLOTS.map((s) => (
                                  <option key={s.key} value={s.key}>
                                    {s.label}
                                  </option>
                                ))}
                              </select>
                            </label>
                          </div>
                          <div className="mobile-card-actions">
                            <Button
                              variant="secondary"
                              onClick={() => {
                                setEditingTaskId(null);
                                setEditDraft(null);
                              }}
                            >
                              Hủy
                            </Button>
                            <Button
                              onClick={() => {
                                if (editDraft.title.trim()) {
                                  onUpdateTask({ ...editDraft, title: editDraft.title.trim() });
                                }
                                setEditingTaskId(null);
                                setEditDraft(null);
                              }}
                            >
                              Lưu chỉnh sửa
                            </Button>
                          </div>
                        </div>
                      ) : (
                        <div className="mobile-task-actions">
                          <Button
                            className="mobile-task-primary-btn"
                            onClick={() => handleOpenEvalModal(task)}
                          >
                            <Check size={15} aria-hidden="true" />
                            Hoàn thành &amp; đánh giá (+1⭐)
                          </Button>
                          <Button
                            variant="secondary"
                            onClick={() => {
                              setEditingTaskId(task.id);
                              setEditDraft({ ...task });
                            }}
                          >
                            <Edit3 size={14} aria-hidden="true" />
                            Sửa món / đổi buổi
                          </Button>
                          <Button variant="secondary" onClick={() => onDeleteTask(task.id)}>
                            <Trash2 size={14} aria-hidden="true" />
                            Xóa
                          </Button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </Card>
          );
        })}
      </div>

      <div className="mobile-card-actions" style={{ justifyContent: 'space-between' }}>
        <Button variant="secondary" onClick={onBack}>
          <ArrowLeft size={16} aria-hidden="true" />
          Quay lại Bước 3
        </Button>
        <Button onClick={onNext}>
          Xem Bước 5: Phân tích hiệu quả
          <ArrowRight size={16} aria-hidden="true" />
        </Button>
      </div>

      <Modal
        isOpen={Boolean(evaluatingTask)}
        variant="sheet"
        title={
          evaluatingTask
            ? `Đánh giá sau bữa ăn: ${evaluatingTask.title}`
            : 'Đánh giá hiệu quả bữa ăn'
        }
        onClose={() => setEvaluatingTask(null)}
      >
        {evaluatingTask ? (
          <div className="mobile-stack">
            <label className="activity-log-field">
              <span className="activity-log-field__label">Ngày đánh giá</span>
              <input
                type="date"
                className="activity-note-input"
                value={evalDate}
                onChange={(e) => setEvalDate(e.target.value)}
              />
            </label>

            <div className="mobile-stack" style={{ gap: '0.55rem' }}>
              <span className="activity-log-field__label">
                Chọn mức độ phản hồi của con trong bữa này:
              </span>
              {OUTCOME_OPTIONS.map((opt) => {
                const active = evalRating === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setEvalRating(opt.value)}
                    className={`feeding-symptom-card ${
                      active ? 'feeding-symptom-card--active' : ''
                    }`}
                  >
                    <span style={{ fontSize: '1.5rem' }} aria-hidden="true">
                      {opt.emoji}
                    </span>
                    <div style={{ textAlign: 'left', flex: 1 }}>
                      <strong style={{ display: 'block', fontSize: '0.96rem' }}>{opt.title}</strong>
                      <span style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                        {opt.desc}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>

            <label className="activity-log-field">
              <span className="activity-log-field__label">Ghi chú nhanh (tùy chọn)</span>
              <input
                type="text"
                className="activity-note-input"
                placeholder="Ví dụ: Con chịu cầm miếng cà rốt ngửi thử, chưa cắn"
                value={evalNote}
                onChange={(e) => setEvalNote(e.target.value)}
              />
            </label>

            <div className="mobile-card-actions" style={{ justifyContent: 'flex-end' }}>
              <Button variant="secondary" onClick={() => setEvaluatingTask(null)}>
                Đóng
              </Button>
              <Button onClick={handleSaveOutcome}>
                <Check size={16} aria-hidden="true" />
                Lưu đánh giá bữa ăn (+1⭐)
              </Button>
            </div>
          </div>
        ) : null}
      </Modal>
    </div>
  );
}
