import { useState, type FormEvent } from 'react';
import { Calendar, Heart, Meh, Smile, Star } from 'lucide-react';
import { Badge, Button, Modal } from '@/components/ui';
import type { DailyOutcomeRating, TimetableTask } from '../types/roadmap.types';

export interface FeedingOutcomePayload {
  taskId: string;
  date: string;
  rating: DailyOutcomeRating;
  note: string;
}

export interface FeedingOutcomeModalProps {
  isOpen: boolean;
  task: TimetableTask | null;
  defaultDate: string;
  onClose: () => void;
  onSave: (payload: FeedingOutcomePayload) => void;
}

const RATING_OPTIONS: Array<{
  value: DailyOutcomeRating;
  label: string;
  description: string;
  icon: typeof Meh;
}> = [
  {
    value: 'not-eaten',
    label: 'Con chưa ăn',
    description:
      'Con mới nhìn, ngửi, chạm hoặc bỏ vào bát không cảm ơn (vẫn tính 1 lượt tiếp xúc tích cực).',
    icon: Meh,
  },
  {
    value: 'eaten',
    label: 'Con đã ăn',
    description: 'Con đã chịu nếm thử, liếm hoặc ăn được 1–2 miếng nhỏ.',
    icon: Smile,
  },
  {
    value: 'liked',
    label: 'Con thích ăn',
    description: 'Con hợp tác vui vẻ, ăn hết phần làm quen hoặc xin thêm.',
    icon: Heart,
  },
];

export function FeedingOutcomeModal({
  isOpen,
  task,
  defaultDate,
  onClose,
  onSave,
}: FeedingOutcomeModalProps) {
  const [selectedRating, setSelectedRating] = useState<DailyOutcomeRating | null>(null);
  const [date, setDate] = useState(defaultDate);
  const [note, setNote] = useState('');
  const [error, setError] = useState('');

  const handleClose = () => {
    setSelectedRating(null);
    setNote('');
    setError('');
    onClose();
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!task) {
      return;
    }
    if (!selectedRating) {
      setError('Vui lòng chọn 1 mức độ đánh giá cho bữa ăn này.');
      return;
    }
    onSave({
      taskId: task.id,
      date: date || defaultDate,
      rating: selectedRating,
      note: note.trim(),
    });
    setSelectedRating(null);
    setNote('');
    setError('');
  };

  return (
    <Modal
      isOpen={isOpen && Boolean(task)}
      title="Đánh giá mức độ hiệu quả sau hoạt động"
      onClose={handleClose}
    >
      {task ? (
        <form className="feeding-outcome-form" onSubmit={handleSubmit}>
          <div className="feeding-outcome-summary">
            <strong>{task.title}</strong>
            <div
              style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap', marginTop: '0.35rem' }}
            >
              {task.methodTag ? <Badge tone="info">{task.methodTag}</Badge> : null}
              {task.targetFood ? <Badge tone="neutral">Món: {task.targetFood}</Badge> : null}
            </div>
          </div>

          <div className="feeding-outcome-date-row">
            <label htmlFor="feeding-outcome-date" className="auth-label">
              <Calendar
                size={14}
                style={{ verticalAlign: 'middle', marginRight: 5 }}
                aria-hidden="true"
              />
              Ngày thực hiện
            </label>
            <input
              id="feeding-outcome-date"
              type="date"
              className="schedule-today-select"
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
          </div>

          <div>
            <span className="auth-label" style={{ display: 'block', marginBottom: '0.5rem' }}>
              Hôm nay con phản ứng thế nào với món này?
            </span>
            <div
              className="outcome-rating-grid"
              role="group"
              aria-label="Đánh giá 3 cấp độ ăn uống"
            >
              {RATING_OPTIONS.map((opt) => {
                const Icon = opt.icon;
                const active = selectedRating === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    aria-pressed={active}
                    className={`outcome-rating-btn outcome-rating-btn--${opt.value} ${
                      active ? 'outcome-rating-btn--active' : ''
                    }`}
                    onClick={() => {
                      setSelectedRating(opt.value);
                      if (error) {
                        setError('');
                      }
                    }}
                  >
                    <div className="outcome-rating-btn__head">
                      <Icon size={18} aria-hidden="true" />
                      <strong>{opt.label}</strong>
                    </div>
                    <span className="outcome-rating-btn__desc">{opt.description}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label
              htmlFor="feeding-outcome-note"
              className="auth-label"
              style={{ display: 'block', marginBottom: '0.35rem' }}
            >
              Ghi chú sau hoạt động (tùy chọn)
            </label>
            <textarea
              id="feeding-outcome-note"
              rows={2}
              className="activity-note-input"
              placeholder="Ví dụ: Con chịu cầm miếng cà rốt ngửi thử, chưa cắn"
              value={note}
              onChange={(e) => setNote(e.target.value)}
            />
          </div>

          {error ? (
            <p className="error-text" role="alert">
              {error}
            </p>
          ) : null}

          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '0.75rem',
            }}
          >
            <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', fontWeight: 700 }}>
              <Star
                size={13}
                color="#d97706"
                style={{ verticalAlign: 'middle', marginRight: 4 }}
                aria-hidden="true"
              />
              Luôn cộng +1 sao khích lệ khi ghi nhận (không trừ sao).
            </span>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <Button variant="secondary" onClick={handleClose}>
                Hủy
              </Button>
              <Button type="submit">Lưu đánh giá (+1 ⭐)</Button>
            </div>
          </div>
        </form>
      ) : null}
    </Modal>
  );
}
