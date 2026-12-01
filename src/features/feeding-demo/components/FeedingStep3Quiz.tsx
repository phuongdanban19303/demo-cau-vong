import { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  LockOpen,
  RotateCcw,
} from 'lucide-react';
import { Badge, Button, Card } from '@/components/ui';
import { FEEDING_LESSONS, FEEDING_QUIZ_QUESTIONS } from '../data/feedingDemo.data';

export interface FeedingStep3QuizProps {
  answers: Record<string, number>;
  submitted: boolean;
  score: number;
  passed: boolean;
  usedQuickDemoUnlock: boolean;
  onSelectAnswer: (questionId: string, optionIndex: number) => void;
  onSubmitQuiz: (score: number, passed: boolean) => void;
  onRetryQuiz: () => void;
  onQuickDemoUnlock: () => void;
  onOpenLessonFromQuiz: (lessonId: string) => void;
  onBack: () => void;
  onNext: () => void;
}

export function FeedingStep3Quiz({
  answers,
  submitted,
  score,
  passed,
  usedQuickDemoUnlock,
  onSelectAnswer,
  onSubmitQuiz,
  onRetryQuiz,
  onQuickDemoUnlock,
  onOpenLessonFromQuiz,
  onBack,
  onNext,
}: FeedingStep3QuizProps) {
  const [validationMsg, setValidationMsg] = useState('');

  const handleCheckSubmit = () => {
    const answeredCount = FEEDING_QUIZ_QUESTIONS.filter(
      (q) => typeof answers[q.id] === 'number'
    ).length;
    if (answeredCount < FEEDING_QUIZ_QUESTIONS.length) {
      setValidationMsg(
        `Vui lòng trả lời đủ ${FEEDING_QUIZ_QUESTIONS.length}/${FEEDING_QUIZ_QUESTIONS.length} câu hỏi trước khi nộp bài.`
      );
      return;
    }
    setValidationMsg('');
    const correctCount = FEEDING_QUIZ_QUESTIONS.filter(
      (q) => answers[q.id] === q.correctIndex
    ).length;
    onSubmitQuiz(correctCount, correctCount >= 4);
  };

  return (
    <div className="mobile-stack">
      <Card>
        <div className="progress-card-head">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Award size={20} color="#0284c7" aria-hidden="true" />
            <h2 style={{ fontSize: '1.15rem', fontWeight: 800 }}>
              Bước 3: Bài kiểm tra hiểu biết trước khi lên lộ trình
            </h2>
          </div>
          <Badge tone={passed ? 'success' : 'warning'}>
            {passed ? `Đã đạt (${score}/5)` : 'Cần đạt tối thiểu 4/5 câu'}
          </Badge>
        </div>

        <p style={{ fontSize: '0.92rem', color: 'var(--text-secondary)' }}>
          5 câu hỏi tình huống ngắn giúp đảm bảo bố mẹ nắm vững nguyên tắc không ép ăn, khay 80/20
          và nối chuỗi thực phẩm trước khi áp dụng cho bé.
        </p>

        <div className="feeding-demo-shortcut">
          <span style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
            Dành riêng cho người trình diễn / kiểm thử nhanh (bỏ qua bước làm bài):
          </span>
          <Button variant="secondary" onClick={onQuickDemoUnlock}>
            <LockOpen size={14} aria-hidden="true" />
            Mở khóa nhanh (Chế độ Demo)
          </Button>
        </div>
      </Card>

      {submitted ? (
        <Card className={passed ? 'feeding-pass-banner' : 'feeding-retry-banner'}>
          {passed ? (
            <div className="mobile-stack" style={{ gap: '0.5rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <CheckCircle2 size={22} color="#047857" />
                <strong style={{ fontSize: '1.05rem', color: '#065f46' }}>
                  Đã vượt qua bài kiểm tra! ({score}/5 câu đúng)
                </strong>
              </div>
              <p style={{ fontSize: '0.9rem', color: '#065f46' }}>
                Tuyệt vời! Bố mẹ đã nắm chắc phương pháp đồng hành. Lộ trình thực hành ở Bước 4 đã
                được mở khóa.
              </p>
              <div className="mobile-card-actions">
                <Button onClick={onNext}>
                  Lên lộ trình can thiệp cùng con
                  <ArrowRight size={16} aria-hidden="true" />
                </Button>
              </div>
            </div>
          ) : (
            <div className="mobile-stack" style={{ gap: '0.5rem' }}>
              <strong style={{ fontSize: '1.02rem', color: '#9a3412' }}>
                Chưa đạt ngưỡng mở khóa ({score}/5 câu đúng — cần ≥ 4/5)
              </strong>
              <p style={{ fontSize: '0.88rem', color: '#9a3412' }}>
                Xem giải thích ngắn ở từng câu bên dưới hoặc mở lại bài học tương ứng, sau đó bấm
                Làm lại bài kiểm tra nhé.
              </p>
              <div className="mobile-card-actions">
                <Button onClick={onRetryQuiz}>
                  <RotateCcw size={15} aria-hidden="true" />
                  Làm lại bài kiểm tra
                </Button>
              </div>
            </div>
          )}
        </Card>
      ) : null}

      <div className="mobile-stack">
        {FEEDING_QUIZ_QUESTIONS.map((q) => {
          const picked = answers[q.id];
          const isWrongSubmitted = submitted && picked !== q.correctIndex;
          const linkedLesson = FEEDING_LESSONS.find((l) => l.id === q.linkedLessonId);

          return (
            <Card key={q.id}>
              <strong style={{ fontSize: '0.96rem', lineHeight: 1.45 }}>{q.question}</strong>
              <div className="mobile-stack" style={{ gap: '0.5rem' }}>
                {q.options.map((optText, idx) => {
                  const selected = picked === idx;
                  const showCorrect = submitted && idx === q.correctIndex;
                  const showWrong = submitted && selected && idx !== q.correctIndex;
                  return (
                    <label
                      key={optText}
                      className={`feeding-quiz-opt ${selected ? 'feeding-quiz-opt--selected' : ''} ${
                        showCorrect ? 'feeding-quiz-opt--correct' : ''
                      } ${showWrong ? 'feeding-quiz-opt--wrong' : ''}`}
                    >
                      <input
                        type="radio"
                        name={q.id}
                        aria-label={`${q.id}-opt-${idx}`}
                        checked={selected}
                        disabled={submitted}
                        onChange={() => {
                          onSelectAnswer(q.id, idx);
                          setValidationMsg('');
                        }}
                      />
                      <span>{optText}</span>
                    </label>
                  );
                })}
              </div>

              {submitted ? (
                <div className="task-eval-summary">
                  <p style={{ fontSize: '0.86rem' }}>
                    <strong>{isWrongSubmitted ? 'Giải thích câu cần lưu ý:' : 'Chính xác:'}</strong>{' '}
                    {q.explanation}
                  </p>
                  {isWrongSubmitted && linkedLesson ? (
                    <div>
                      <Button
                        variant="secondary"
                        onClick={() => onOpenLessonFromQuiz(linkedLesson.id)}
                      >
                        <BookOpen size={14} aria-hidden="true" />
                        Xem lại {linkedLesson.badge}
                      </Button>
                    </div>
                  ) : null}
                </div>
              ) : null}
            </Card>
          );
        })}
      </div>

      {validationMsg ? (
        <p className="error-text" role="alert">
          {validationMsg}
        </p>
      ) : null}

      <div className="mobile-card-actions" style={{ justifyContent: 'space-between' }}>
        <Button variant="secondary" onClick={onBack}>
          <ArrowLeft size={16} aria-hidden="true" />
          Quay lại Bước 2
        </Button>
        {!submitted ? (
          <Button onClick={handleCheckSubmit}>Nộp bài kiểm tra</Button>
        ) : passed || usedQuickDemoUnlock ? (
          <Button onClick={onNext}>
            Sang Bước 4: Lộ trình &amp; Đánh giá
            <ArrowRight size={16} aria-hidden="true" />
          </Button>
        ) : (
          <Button onClick={onRetryQuiz}>
            <RotateCcw size={15} aria-hidden="true" />
            Làm lại bài kiểm tra
          </Button>
        )}
      </div>
    </div>
  );
}
