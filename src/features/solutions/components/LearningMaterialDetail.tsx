import { Bookmark, BookmarkCheck, Lightbulb, Sparkles, ThumbsUp, XCircle } from 'lucide-react';
import { isReferenceOnlyMaterial } from '@/features/assessment';
import { Badge, Button, PlayfulSticker } from '@/components/ui';
import type { MaterialFeedbackValue } from '@/types/parentJourney';
import type { LearningMaterial } from '../types/solution.types';
import { DemoVideoStage } from './DemoVideoStage';

export interface LearningMaterialDetailProps {
  material: LearningMaterial;
  isSaved?: boolean;
  feedback?: MaterialFeedbackValue;
  onToggleSaved?: () => void;
  onMaterialFeedback?: (value: MaterialFeedbackValue) => void;
  onRequestPersonalization?: () => void;
  onVideoComplete?: () => void;
}

const FEEDBACK_OPTIONS: Array<{ value: MaterialFeedbackValue; label: string }> = [
  { value: 'relevant', label: 'Có' },
  { value: 'not-relevant', label: 'Chưa phù hợp' },
  { value: 'unsure', label: 'Chưa rõ' },
];

const FEEDBACK_NOTES: Record<
  MaterialFeedbackValue,
  { tone: 'success' | 'warning' | 'info'; message: string }
> = {
  relevant: {
    tone: 'success',
    message: 'Đã ghi nhận gần nhu cầu — bài này sẽ được ưu tiên hiển thị lên đầu danh sách.',
  },
  'not-relevant': {
    tone: 'warning',
    message:
      'Đã đánh dấu chưa phù hợp — bài này sẽ được đẩy xuống cuối danh sách để không làm rối gợi ý.',
  },
  unsure: {
    tone: 'info',
    message:
      'Không sao cả — bài này vẫn giữ nguyên vị trí để bạn xem lại sau hoặc lọc thêm ở mục Hiểu con.',
  },
};

export function LearningMaterialDetail({
  material,
  isSaved = false,
  feedback,
  onToggleSaved,
  onMaterialFeedback,
  onRequestPersonalization,
  onVideoComplete,
}: LearningMaterialDetailProps) {
  const referenceOnly = isReferenceOnlyMaterial(material.id);

  return (
    <div className="material-detail-sections">
      <div className="material-detail-meta-bar">
        <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap', alignItems: 'center' }}>
          <Badge tone="info">{material.methodTag}</Badge>
          <Badge tone="neutral">{material.durationLabel}</Badge>
          {referenceOnly ? <Badge tone="warning">Tài liệu tham khảo cho cha mẹ</Badge> : null}
        </div>
        {onToggleSaved ? (
          <Button variant="secondary" onClick={onToggleSaved} aria-pressed={isSaved}>
            {isSaved ? (
              <BookmarkCheck size={15} aria-hidden="true" />
            ) : (
              <Bookmark size={15} aria-hidden="true" />
            )}
            {isSaved ? 'Đã lưu bài' : 'Lưu bài'}
          </Button>
        ) : null}
      </div>

      <p style={{ fontSize: '0.92rem', color: 'var(--text-secondary)', margin: 0 }}>
        {material.summary}
      </p>

      <DemoVideoStage material={material} onComplete={onVideoComplete} />

      <div className="material-takeaway-box">
        <Lightbulb
          size={18}
          color="#d97706"
          style={{ flexShrink: 0, marginTop: 2 }}
          aria-hidden="true"
        />
        <div>
          <strong style={{ fontSize: '0.88rem' }}>Trọng tâm bố mẹ cần nhớ:</strong>{' '}
          <span style={{ fontSize: '0.88rem', color: 'var(--text-primary)' }}>
            {material.video.keyTakeaway}
          </span>
        </div>
      </div>

      <section aria-label="Các bước thực hành" className="material-section-block">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
          <Badge tone="info">Phần 1</Badge>
          <h4 style={{ margin: 0 }}>Các bước thực hành cùng con</h4>
        </div>
        <ol className="material-steps-grid">
          {material.steps.map((step, index) => (
            <li key={step} className="material-step-card">
              <span className="material-step-num">{index + 1}</span>
              <span>{step}</span>
            </li>
          ))}
        </ol>
      </section>

      <section aria-label="Nên làm và Cần tránh" className="material-section-block">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
          <Badge tone="success">Phần 2</Badge>
          <h4 style={{ margin: 0 }}>Nguyên tắc thực hành</h4>
        </div>
        <div className="do-dont-grid">
          <div className="do-box">
            <h4
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.35rem',
                color: '#047857',
                marginBottom: '0.4rem',
              }}
            >
              <ThumbsUp size={16} aria-hidden="true" />
              Nên làm
            </h4>
            <ul className="symptom-list" style={{ color: '#065f46' }}>
              {material.doList.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>

          <div className="dont-box">
            <h4
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.35rem',
                color: '#b91c1c',
                marginBottom: '0.4rem',
              }}
            >
              <XCircle size={16} aria-hidden="true" />
              Cần tránh
            </h4>
            <ul className="symptom-list" style={{ color: '#991b1b' }}>
              {material.dontList.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section aria-label="Bộ thẻ trực quan cho trẻ" className="material-section-block">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
          <Badge tone="warning">Phần 3</Badge>
          <h4 style={{ margin: 0 }}>Bộ thẻ trực quan dùng cùng con</h4>
        </div>
        <div className="visual-cards-grid">
          {material.visualCards.map((cardItem) => (
            <div key={cardItem.title} className="visual-card">
              <PlayfulSticker name={material.problemId} size={46} />
              <span>{cardItem.title}</span>
              <span style={{ fontSize: '0.75rem', fontWeight: 600 }}>{cardItem.cue}</span>
            </div>
          ))}
        </div>
      </section>

      {onMaterialFeedback ? (
        <section className="material-feedback-box" aria-label="Đánh giá mức độ gần nhu cầu">
          <strong style={{ fontSize: '0.9rem' }}>Nội dung có gần nhu cầu? (Tùy chọn)</strong>
          <div
            className="pill-group"
            role="group"
            aria-label="Nội dung có gần nhu cầu?"
            style={{ marginTop: '0.45rem' }}
          >
            {FEEDBACK_OPTIONS.map((opt) => {
              const active = feedback === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  aria-pressed={active}
                  className={`pill-btn pill-btn--sm ${active ? 'pill-btn--active' : ''}`}
                  onClick={() => onMaterialFeedback(opt.value)}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
          {feedback ? (
            <p
              className={`material-feedback-note material-feedback-note--${FEEDBACK_NOTES[feedback].tone}`}
              role="status"
            >
              {FEEDBACK_NOTES[feedback].message}
            </p>
          ) : null}
        </section>
      ) : null}

      {onRequestPersonalization ? (
        <div className="material-personalize-row">
          <Button variant="secondary" onClick={onRequestPersonalization}>
            <Sparkles size={15} aria-hidden="true" />
            Tìm gợi ý cho con
          </Button>
        </div>
      ) : null}
    </div>
  );
}
