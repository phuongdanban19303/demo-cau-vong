import { useState } from 'react';
import { MotionConfig, motion } from 'framer-motion';
import {
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  HelpCircle,
  Lightbulb,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import { Badge, Button } from '@/components/ui';
import type { VideoQuizQuestion } from '../types/solution.types';

const OPTION_LETTERS = ['A', 'B', 'C', 'D'] as const;

export interface MaterialQuizPanelProps {
  questions: readonly VideoQuizQuestion[];
  answers: Record<number, number>;
  submitted: boolean;
  isPassed: boolean;
  onSelectOption: (questionIdx: number, optionIdx: number) => void;
  onSubmit: () => void;
  onRetry: () => void;
}

/**
 * Interactive step-by-step 5-question parent quiz card with progress pills,
 * tactile option badges, calm animations, and per-question explanations.
 */
export function MaterialQuizPanel({
  questions,
  answers,
  submitted,
  isPassed,
  onSelectOption,
  onSubmit,
  onRetry,
}: MaterialQuizPanelProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [slideDirection, setSlideDirection] = useState<1 | -1>(1);

  if (questions.length === 0) {
    return null;
  }

  const safeIndex = Math.min(activeIndex, questions.length - 1);
  const currentQuestion = questions[safeIndex]!;
  const totalCount = questions.length;
  const answeredCount = questions.reduce(
    (sum, _, idx) => (typeof answers[idx] === 'number' ? sum + 1 : sum),
    0
  );
  const allAnswered = answeredCount === totalCount;
  const correctCount = questions.reduce(
    (sum, q, idx) => (answers[idx] === q.correctIndex ? sum + 1 : sum),
    0
  );
  const progressPercent = Math.round((answeredCount / totalCount) * 100);
  const selectedOptIdx = answers[safeIndex];
  const isCurrentCorrect = submitted && selectedOptIdx === currentQuestion.correctIndex;

  const goToQuestion = (nextIdx: number) => {
    const clamped = Math.max(0, Math.min(totalCount - 1, nextIdx));
    if (clamped === safeIndex) {
      return;
    }
    setSlideDirection(clamped > safeIndex ? 1 : -1);
    setActiveIndex(clamped);
  };

  const handleRetryClick = () => {
    setSlideDirection(-1);
    setActiveIndex(0);
    onRetry();
  };

  return (
    <MotionConfig reducedMotion="user">
      <section className="solution-quick-quiz" aria-label="Câu hỏi củng cố kiến thức">
        <div className="solution-quick-quiz__head">
          <div className="solution-quick-quiz__title">
            <span className="quiz-head-orb" aria-hidden="true">
              <HelpCircle size={16} />
            </span>
            <div>
              <strong>Quiz củng cố kiến thức ({totalCount} câu)</strong>
              <span className="quiz-head-sub">
                {isPassed && !submitted && answeredCount === 0
                  ? 'Đã hoàn thành · Có thể chọn đáp án hoặc bấm Làm lại quiz'
                  : `Đã chọn ${answeredCount}/${totalCount} câu • Tùy chọn ôn tập`}
              </span>
            </div>
          </div>
          {isPassed ? (
            <Badge tone="success">
              Đã qua ({totalCount}/{totalCount})
            </Badge>
          ) : (
            <span className="quiz-counter-badge">
              Câu {safeIndex + 1}/{totalCount}
            </span>
          )}
        </div>

        {/* Smooth animated progress bar */}
        <div className="quiz-progress-track" aria-hidden="true">
          <motion.div
            className="quiz-progress-fill"
            initial={false}
            animate={{ width: `${progressPercent}%` }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          />
        </div>

        {/* Interactive step selector pills */}
        <div
          className="quiz-step-pills"
          role="tablist"
          aria-label="Danh sách câu hỏi"
          style={{ gridTemplateColumns: `repeat(${totalCount}, minmax(0, 1fr))` }}
        >
          {questions.map((q, idx) => {
            const picked = answers[idx];
            const isAnswered = typeof picked === 'number';
            const isCurrent = idx === safeIndex;
            const isRight = submitted && picked === q.correctIndex;
            const isWrong = submitted && isAnswered && picked !== q.correctIndex;

            return (
              <button
                key={q.question}
                type="button"
                role="tab"
                aria-selected={isCurrent}
                aria-label={`Đến câu ${idx + 1}`}
                className={`quiz-step-pill ${isCurrent ? 'is-current' : ''} ${
                  isRight ? 'is-correct' : isWrong ? 'is-wrong' : isAnswered ? 'is-answered' : ''
                }`.trim()}
                onClick={() => goToQuestion(idx)}
              >
                {isRight && !isCurrent ? <Check size={12} aria-hidden="true" /> : idx + 1}
              </button>
            );
          })}
        </div>

        {submitted ? (
          <motion.div
            className={`solution-quiz-score ${
              correctCount === totalCount ? 'is-perfect' : 'is-review'
            }`}
            role="status"
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
          >
            <span className="quiz-score-icon" aria-hidden="true">
              {correctCount === totalCount ? <Sparkles size={17} /> : <Lightbulb size={17} />}
            </span>
            <span>
              {correctCount === totalCount
                ? `Hoàn thành (${correctCount}/${totalCount}) — Bạn đã nắm trọng tâm bài học.`
                : `Đúng ${correctCount}/${totalCount} câu — Chạm vào các số câu bên trên để xem gợi ý & thử lại.`}
            </span>
          </motion.div>
        ) : null}

        {/* Active question card with smooth horizontal slide */}
        <motion.div
          key={safeIndex}
          role="group"
          aria-label={`Câu ${safeIndex + 1}`}
          className="solution-quiz-question quiz-deck-card"
          initial={{ opacity: 0, x: slideDirection > 0 ? 18 : -18 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
        >
          <p className="solution-quick-quiz__q">
            <span className="quiz-q-tag">Câu {safeIndex + 1}</span>
            <span>{currentQuestion.question}</span>
          </p>

          <div className="solution-quick-quiz__options">
            {currentQuestion.options.map((opt, optIdx) => {
              const isPicked = selectedOptIdx === optIdx;
              const isCorrectOption = optIdx === currentQuestion.correctIndex;
              const feedbackClass =
                submitted && isPicked
                  ? isCorrectOption
                    ? 'solution-quick-quiz__opt--correct'
                    : 'solution-quick-quiz__opt--wrong'
                  : submitted && isCorrectOption
                    ? 'solution-quick-quiz__opt--hint'
                    : isPicked
                      ? 'pill-btn--active'
                      : '';

              return (
                <motion.button
                  key={opt}
                  type="button"
                  aria-pressed={isPicked}
                  className={`solution-quick-quiz__opt quiz-option-card ${feedbackClass}`.trim()}
                  whileTap={{ scale: 0.985 }}
                  onClick={() => onSelectOption(safeIndex, optIdx)}
                >
                  <span className="quiz-option-card__letter" aria-hidden="true">
                    {OPTION_LETTERS[optIdx] ?? optIdx + 1}
                  </span>
                  <span className="quiz-option-card__text">{opt}</span>
                  <span className="quiz-option-card__status" aria-hidden="true">
                    {submitted && isPicked && isCorrectOption ? (
                      <CheckCircle2 size={16} />
                    ) : isPicked ? (
                      <Check size={14} />
                    ) : null}
                  </span>
                </motion.button>
              );
            })}
          </div>

          {submitted ? (
            <motion.p
              className={`solution-quick-quiz__explain ${isCurrentCorrect ? 'is-correct' : 'is-hint'}`}
              role="status"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.22 }}
            >
              {isCurrentCorrect
                ? `Chính xác! ${currentQuestion.explanation}`
                : `Gợi ý: ${currentQuestion.explanation}`}
            </motion.p>
          ) : null}
        </motion.div>

        <div className="quiz-footer-stack">
          <div className="quiz-nav-row">
            <Button
              variant="secondary"
              disabled={safeIndex === 0}
              onClick={() => goToQuestion(safeIndex - 1)}
              className="quiz-nav-btn"
            >
              <ChevronLeft size={15} aria-hidden="true" />
              Câu trước
            </Button>

            <Button
              variant={
                safeIndex < totalCount - 1 && !submitted && typeof selectedOptIdx === 'number'
                  ? 'primary'
                  : 'secondary'
              }
              disabled={safeIndex >= totalCount - 1}
              onClick={() => goToQuestion(safeIndex + 1)}
              className="quiz-nav-btn"
            >
              Câu tiếp
              <ChevronRight size={15} aria-hidden="true" />
            </Button>
          </div>

          {!submitted && (safeIndex === totalCount - 1 || allAnswered) ? (
            <Button disabled={!allAnswered} onClick={onSubmit} className="quiz-submit-btn">
              <CheckCircle2 size={16} aria-hidden="true" />
              Kiểm tra kết quả
            </Button>
          ) : null}

          {submitted || isPassed ? (
            <Button variant="secondary" onClick={handleRetryClick} className="quiz-retry-btn">
              <RotateCcw size={14} aria-hidden="true" />
              Làm lại quiz
            </Button>
          ) : null}
        </div>
      </section>
    </MotionConfig>
  );
}
