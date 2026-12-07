import { useState, type ReactNode } from 'react';
import {
  ArrowRight,
  Bookmark,
  BookmarkCheck,
  BookOpen,
  CheckCircle2,
  Film,
  HeartHandshake,
  Lightbulb,
  ListChecks,
  Lock,
  MessageCircle,
  Smile,
  Sparkles,
  Sun,
  ThumbsUp,
  XCircle,
} from 'lucide-react';
import { DOMAIN_ILLUSTRATIONS } from '@/assets/illustrations';
import { isReferenceOnlyMaterial } from '@/features/assessment';
import { Badge, Button, PlayfulSticker } from '@/components/ui';
import type { MaterialFeedbackValue } from '@/types/parentJourney';
import type { LearningMaterial } from '../types/solution.types';
import { DemoVideoStage } from './DemoVideoStage';

const STORY_STEP_ICONS = [Sun, MessageCircle, Sparkles, HeartHandshake, Smile] as const;

function stripBookSource(text: string): string {
  return text
    .replace(/\s*\(đánh thức[^)]*\)/gi, '')
    .replace(/\s*·?\s*đánh thức[^\n]*/gi, '')
    .trim();
}

export interface LearningMaterialDetailProps {
  material: LearningMaterial;
  isSaved?: boolean;
  feedback?: MaterialFeedbackValue;
  isVideoCompleted?: boolean;
  isReadingCompleted?: boolean;
  isQuizPassed?: boolean;
  quizPanel?: ReactNode;
  onToggleSaved?: () => void;
  onMaterialFeedback?: (value: MaterialFeedbackValue) => void;
  onRequestPersonalization?: () => void;
  onVideoComplete?: () => void;
  onReadingComplete?: () => void;
}

type MaterialTab = 'video' | 'reading' | 'quiz';

const MATERIAL_TABS: Array<{ id: MaterialTab; label: string; icon: typeof Film }> = [
  { id: 'video', label: 'Video', icon: Film },
  { id: 'reading', label: 'Bài đọc', icon: BookOpen },
  { id: 'quiz', label: 'Trắc nghiệm', icon: ListChecks },
];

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
  isVideoCompleted = false,
  isReadingCompleted = false,
  isQuizPassed = false,
  quizPanel,
  onToggleSaved,
  onMaterialFeedback,
  onRequestPersonalization,
  onVideoComplete,
  onReadingComplete,
}: LearningMaterialDetailProps) {
  const [activeTab, setActiveTab] = useState<MaterialTab>('video');
  const referenceOnly = isReferenceOnlyMaterial(material.id);
  const quizUnlocked = isVideoCompleted && isReadingCompleted;
  const cleanTakeaway = stripBookSource(material.video.keyTakeaway);
  const cleanSourceRef =
    material.sourceRef && !/đánh thức/i.test(material.sourceRef) ? material.sourceRef : undefined;

  return (
    <div className="material-detail-sections">
      <div className="material-detail-meta-bar">
        <div className="material-detail-badges">
          <Badge tone="info">{material.methodTag}</Badge>
          <Badge tone="neutral">{material.durationLabel}</Badge>
          {referenceOnly ? <Badge tone="warning">Tài liệu tham khảo</Badge> : null}
        </div>
        {onToggleSaved ? (
          <Button
            variant="secondary"
            className="material-detail-save-btn"
            onClick={onToggleSaved}
            aria-pressed={isSaved}
          >
            {isSaved ? (
              <BookmarkCheck size={15} aria-hidden="true" />
            ) : (
              <Bookmark size={15} aria-hidden="true" />
            )}
            {isSaved ? 'Đã lưu bài' : 'Lưu bài'}
          </Button>
        ) : null}
      </div>

      <div className="material-tabs-bar" role="tablist" aria-label="Nội dung học liệu">
        {MATERIAL_TABS.map(({ id: tabId, label, icon: Icon }) => {
          const done =
            (tabId === 'video' && isVideoCompleted) ||
            (tabId === 'reading' && isReadingCompleted) ||
            (tabId === 'quiz' && isQuizPassed);
          const locked = tabId === 'quiz' && !quizUnlocked;
          return (
            <button
              key={tabId}
              type="button"
              role="tab"
              aria-label={done ? `${label} (Đã hoàn thành)` : label}
              aria-selected={activeTab === tabId}
              className={`material-tab-btn ${activeTab === tabId ? 'is-active' : ''}`}
              onClick={() => setActiveTab(tabId)}
            >
              <Icon size={16} aria-hidden="true" />
              <span>{label}</span>
              {done ? (
                <CheckCircle2 size={14} className="material-tab-done-icon" aria-hidden="true" />
              ) : locked ? (
                <Lock size={13} className="material-tab-lock-icon" aria-hidden="true" />
              ) : null}
            </button>
          );
        })}
      </div>

      {activeTab === 'video' ? (
        <div role="tabpanel" aria-label="Video" className="material-tab-panel">
          <DemoVideoStage material={material} onComplete={onVideoComplete} />
          <div className="material-step-complete-bar">
            {isVideoCompleted ? (
              <>
                <span className="material-step-done-pill">
                  <CheckCircle2 size={15} aria-hidden="true" />
                  Đã hoàn thành Video
                </span>
                <Button onClick={() => setActiveTab('reading')}>
                  Sang tab Bài đọc
                  <ArrowRight size={15} aria-hidden="true" />
                </Button>
              </>
            ) : (
              <Button onClick={() => onVideoComplete?.()}>
                <CheckCircle2 size={15} aria-hidden="true" />
                Đã xem xong Video
              </Button>
            )}
          </div>
        </div>
      ) : null}

      {activeTab === 'reading' ? (
        <div role="tabpanel" aria-label="Bài đọc" className="material-tab-panel">
          <div className="material-story-hero">
            <div className="material-story-hero__art-wrap">
              <img
                src={DOMAIN_ILLUSTRATIONS[material.problemId]}
                alt=""
                className="material-story-hero__art"
              />
              <span className="material-story-hero__sticker" aria-hidden="true">
                <PlayfulSticker name={material.topicId ?? material.problemId} size={28} />
              </span>
            </div>
            <div className="material-story-hero__copy">
              <span className="material-story-hero__eyebrow">
                <BookOpen size={13} aria-hidden="true" />
                Câu chuyện thực hành
              </span>
              <p>{cleanTakeaway}</p>
            </div>
          </div>

          <div className="material-takeaway-box">
            <Lightbulb
              size={18}
              color="#d97706"
              className="material-takeaway-icon"
              aria-hidden="true"
            />
            <div className="material-takeaway-copy">
              <strong>Trọng tâm bố mẹ cần nhớ:</strong> <span>{cleanTakeaway}</span>
            </div>
          </div>

          <section aria-label="Các bước thực hành" className="material-section-block">
            <div className="material-section-head">
              <Badge tone="info">Nhịp chuyện</Badge>
              <h4>Các bước thực hành cùng con</h4>
            </div>
            <ol className="material-steps-grid">
              {material.steps.map((step, index) => {
                const StepIcon = STORY_STEP_ICONS[index % STORY_STEP_ICONS.length]!;
                return (
                  <li key={step} className="material-step-card material-step-card--story">
                    <span className="material-step-num" aria-hidden="true">
                      <StepIcon size={14} />
                    </span>
                    <div className="material-step-story-body">
                      <span className="material-step-story-tag">Bước {index + 1}</span>
                      <span>{step}</span>
                    </div>
                  </li>
                );
              })}
            </ol>
          </section>

          <section aria-label="Nên làm và Cần tránh" className="material-section-block">
            <div className="material-section-head">
              <Badge tone="success">Gợi ý nhanh</Badge>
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
              <Badge tone="warning">Thẻ minh họa</Badge>
              <h4>Bộ thẻ trực quan dùng cùng con</h4>
            </div>
            <div className="visual-cards-grid">
              {material.visualCards.map((cardItem) => {
                const cleanCue =
                  stripBookSource(cardItem.cue) || material.targetSkillLabel || material.methodTag;
                return (
                  <div key={cardItem.title} className="visual-card">
                    <PlayfulSticker name={material.topicId ?? material.problemId} size={46} />
                    <span>{cardItem.title}</span>
                    <span className="visual-card__cue">{cleanCue}</span>
                  </div>
                );
              })}
            </div>
          </section>

          {cleanSourceRef ? <p className="material-source-note">{cleanSourceRef}</p> : null}

          {onMaterialFeedback ? (
            <section className="material-feedback-box" aria-label="Đánh giá mức độ gần nhu cầu">
              <strong className="material-feedback-title">
                Nội dung có gần nhu cầu? (Tùy chọn)
              </strong>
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

          <div className="material-step-complete-bar">
            {isReadingCompleted ? (
              <>
                <span className="material-step-done-pill">
                  <CheckCircle2 size={15} aria-hidden="true" />
                  Đã hoàn thành Bài đọc
                </span>
                <Button onClick={() => setActiveTab('quiz')}>
                  Sang tab Trắc nghiệm
                  <ArrowRight size={15} aria-hidden="true" />
                </Button>
              </>
            ) : (
              <Button onClick={() => onReadingComplete?.()}>
                <CheckCircle2 size={15} aria-hidden="true" />
                Đã đọc xong bài
              </Button>
            )}
          </div>
        </div>
      ) : null}

      {activeTab === 'quiz' ? (
        <div role="tabpanel" aria-label="Trắc nghiệm" className="material-tab-panel">
          {!quizUnlocked ? (
            <div className="solution-quiz-lock solution-quiz-lock--double">
              <div className="solution-quiz-lock__head">
                <Lock size={18} color="#b45309" aria-hidden="true" />
                <strong>Hoàn thành Video và Bài đọc để mở Trắc nghiệm</strong>
              </div>
              <div className="solution-quiz-lock__steps">
                <div className="solution-quiz-lock__row">
                  <span>
                    1. Video minh họa: <strong>{isVideoCompleted ? 'Đã xong' : 'Chưa xong'}</strong>
                  </span>
                  {!isVideoCompleted ? (
                    <Button variant="secondary" onClick={() => setActiveTab('video')}>
                      Mở tab Video
                    </Button>
                  ) : null}
                </div>
                <div className="solution-quiz-lock__row">
                  <span>
                    2. Bài đọc hướng dẫn:{' '}
                    <strong>{isReadingCompleted ? 'Đã xong' : 'Chưa xong'}</strong>
                  </span>
                  {!isReadingCompleted ? (
                    <Button variant="secondary" onClick={() => setActiveTab('reading')}>
                      Mở tab Bài đọc
                    </Button>
                  ) : null}
                </div>
              </div>
            </div>
          ) : (
            quizPanel
          )}
        </div>
      ) : null}
    </div>
  );
}
