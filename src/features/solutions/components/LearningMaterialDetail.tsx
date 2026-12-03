import { Bookmark, BookmarkCheck, Lightbulb, Sparkles, ThumbsUp, XCircle } from 'lucide-react';
import { isReferenceOnlyMaterial } from '@/features/assessment';
import { Badge, Button, PlayfulSticker } from '@/components/ui';
import type { MaterialFeedbackValue } from '@/types/parentJourney';
import type { LearningMaterial } from '../types/solution.types';
import { DemoVideoStage } from './DemoVideoStage';

export interface LearningMaterialDetailProps {
  material: LearningMaterial;
  childName?: string;
  suitabilityReason?: string;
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
  childName,
  suitabilityReason,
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
        <div className="material-detail-badges">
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

      {suitabilityReason ? (
        <div className="material-suitability-banner" role="note">
          <Sparkles size={16} aria-hidden="true" />
          <div>
            <strong>Vì sao phù hợp với {childName || 'con'}:</strong>{' '}
            <span>{suitabilityReason}</span>
          </div>
        </div>
      ) : null}

      <p className="material-detail-summary">{material.summary}</p>

      <DemoVideoStage material={material} onComplete={onVideoComplete} />

      <div className="material-takeaway-box">
        <Lightbulb
          size={18}
          color="#d97706"
          className="material-takeaway-icon"
          aria-hidden="true"
        />
        <div className="material-takeaway-copy">
          <strong>Trọng tâm bố mẹ cần nhớ:</strong> <span>{material.video.keyTakeaway}</span>
        </div>
      </div>

      <section aria-label="Các bước thực hành" className="material-section-block">
        <div className="material-section-head">
          <Badge tone="info">Phần 1</Badge>
          <h4>Các bước thực hành cùng con</h4>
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
        <div className="material-section-head">
          <Badge tone="success">Phần 2</Badge>
          <h4>Nguyên tắc thực hành</h4>
        </div>
        <div className="do-dont-grid">
          <div className="do-box">
            <h4 className="material-box-title material-box-title--do">
              <ThumbsUp size={16} aria-hidden="true" />
              Nên làm
            </h4>
            <ul className="symptom-list material-list--do">
              {material.doList.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>

          <div className="dont-box">
            <h4 className="material-box-title material-box-title--dont">
              <XCircle size={16} aria-hidden="true" />
              Cần tránh
            </h4>
            <ul className="symptom-list material-list--dont">
              {material.dontList.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section aria-label="Bộ thẻ trực quan cho trẻ" className="material-section-block">
        <div className="material-section-head">
          <Badge tone="warning">Phần 3</Badge>
          <h4>Bộ thẻ trực quan dùng cùng con</h4>
        </div>
        <div className="visual-cards-grid">
          {material.visualCards.map((cardItem) => (
            <div key={cardItem.title} className="visual-card">
              <PlayfulSticker name={material.problemId} size={46} />
              <span>{cardItem.title}</span>
              <span className="visual-card__cue">{cardItem.cue}</span>
            </div>
          ))}
        </div>
      </section>

      {onMaterialFeedback ? (
        <section className="material-feedback-box" aria-label="Đánh giá mức độ gần nhu cầu">
          <strong className="material-feedback-title">Nội dung có gần nhu cầu? (Tùy chọn)</strong>
          <div
            className="pill-group material-feedback-pills"
            role="group"
            aria-label="Nội dung có gần nhu cầu?"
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
