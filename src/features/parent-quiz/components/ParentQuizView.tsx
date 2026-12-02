import { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  Lock,
  RotateCcw,
  Sparkles,
  XCircle,
} from 'lucide-react';
import { Badge, Button, Card } from '@/components/ui';
import { FEEDING_QUIZ_PASS_THRESHOLD, FEEDING_QUIZ_QUESTIONS } from '../data/feedingQuiz.data';
import { evaluateFeedingQuiz } from '../services/quizEvaluator';
import type { QuizEvaluationResult } from '../types/quiz.types';

export interface ParentQuizViewProps {
  isPassed: boolean;
  onPassQuiz: () => void;
  onQuickDemoUnlock: () => void;
  onBackToSolutions: () => void;
  onGoToRoadmap: () => void;
}

export function ParentQuizView({
  isPassed,
  onPassQuiz,
  onQuickDemoUnlock,
  onBackToSolutions,
  onGoToRoadmap,
}: ParentQuizViewProps) {
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [validationError, setValidationError] = useState('');
  const [evaluation, setEvaluation] = useState<QuizEvaluationResult | null>(null);

  const totalCount = FEEDING_QUIZ_QUESTIONS.length;
  const answeredCount = FEEDING_QUIZ_QUESTIONS.filter((q) => Boolean(answers[q.id])).length;
  const unlocked = isPassed || Boolean(evaluation?.passed);

  const handleSelectOption = (questionId: string, optionId: string) => {
    setAnswers((prev) => ({ ...prev, [questionId]: optionId }));
    if (validationError) {
      setValidationError('');
    }
  };

  const handleSubmit = () => {
    if (answeredCount < totalCount) {
      setValidationError(`Vui lòng chọn đáp án cho cả ${totalCount} câu trước khi nộp.`);
      return;
    }
    setValidationError('');
    const result = evaluateFeedingQuiz(answers);
    setEvaluation(result);
    if (result.passed) {
      onPassQuiz();
    }
  };

  const handleRetry = () => {
    setAnswers({});
    setEvaluation(null);
    setValidationError('');
  };

  return (
    <section
      aria-label="Kiểm tra kiến thức trước khi lên lộ trình"
      style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}
    >
      <div className="section-header">
        <div>
          <h2>
            <ClipboardCheck size={22} aria-hidden="true" />
            Bước 3: Kiểm tra kiến thức thực hành
          </h2>
          <p>
            Trả lời đúng từ {FEEDING_QUIZ_PASS_THRESHOLD}/{totalCount} câu (≥ 80%) để mở khóa Bước
            4: Lên lộ trình can thiệp cùng con.
          </p>
        </div>
        <Badge tone={unlocked ? 'success' : 'warning'}>
          {unlocked ? (
            <>
              <CheckCircle2 size={14} aria-hidden="true" />
              Đã đạt — Đã mở khóa Lộ trình
            </>
          ) : (
            <>
              <Lock size={14} aria-hidden="true" />
              Đã chọn {answeredCount}/{totalCount} câu
            </>
          )}
        </Badge>
      </div>

      {evaluation ? (
        <Card className={evaluation.passed ? 'quiz-result-pass' : 'quiz-result-fail'}>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '0.75rem',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
              {evaluation.passed ? (
                <CheckCircle2 size={24} color="#059669" aria-hidden="true" />
              ) : (
                <XCircle size={24} color="#d97706" aria-hidden="true" />
              )}
              <div>
                <h3 style={{ fontSize: '1.05rem', fontWeight: 800 }}>
                  {evaluation.passed
                    ? `Chúc mừng! Bạn đã vượt qua bài kiểm tra (${evaluation.correctCount}/${evaluation.totalCount} câu đúng)`
                    : `Chưa đạt (${evaluation.correctCount}/${evaluation.totalCount} câu đúng — cần tối thiểu ${evaluation.passThreshold}/${evaluation.totalCount})`}
                </h3>
                <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                  {evaluation.passed
                    ? 'Bố mẹ đã nắm vững các nguyên tắc an toàn. Giờ mình cùng lên lịch tập cho con nhé!'
                    : 'Không sao cả, bố mẹ xem giải thích các câu sai bên dưới hoặc ôn lại học liệu rồi làm lại ngay.'}
                </p>
              </div>
            </div>
            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
              {!evaluation.passed ? (
                <>
                  <Button variant="secondary" onClick={onBackToSolutions}>
                    <BookOpen size={15} aria-hidden="true" />
                    Xem lại học liệu
                  </Button>
                  <Button onClick={handleRetry}>
                    <RotateCcw size={15} aria-hidden="true" />
                    Làm lại bài kiểm tra
                  </Button>
                </>
              ) : null}
            </div>
          </div>
        </Card>
      ) : null}

      <div className="quiz-list">
        {FEEDING_QUIZ_QUESTIONS.map((question) => {
          const selectedOptionId = answers[question.id];
          const feedback = evaluation?.feedback.find((item) => item.questionId === question.id);

          return (
            <Card key={question.id}>
              <fieldset className="quiz-fieldset">
                <legend className="quiz-question-title">{question.prompt}</legend>
                <div className="quiz-options">
                  {question.options.map((option) => {
                    const checked = selectedOptionId === option.id;
                    return (
                      <label
                        key={option.id}
                        className={`quiz-option ${checked ? 'quiz-option--selected' : ''}`}
                      >
                        <input
                          type="radio"
                          name={question.id}
                          value={option.id}
                          checked={checked}
                          onChange={() => handleSelectOption(question.id, option.id)}
                        />
                        <span>{option.label}</span>
                      </label>
                    );
                  })}
                </div>
              </fieldset>

              {feedback ? (
                <div
                  className={`quiz-feedback ${
                    feedback.isCorrect ? 'quiz-feedback--correct' : 'quiz-feedback--wrong'
                  }`}
                >
                  <strong>{feedback.isCorrect ? 'Chính xác!' : 'Cần lưu ý thêm:'}</strong>{' '}
                  {feedback.explanation}
                  {!feedback.isCorrect ? (
                    <div style={{ marginTop: '0.35rem', fontSize: '0.78rem' }}>
                      Gợi ý ôn lại: <strong>{feedback.relatedMaterialTitle}</strong>
                    </div>
                  ) : null}
                </div>
              ) : null}
            </Card>
          );
        })}
      </div>

      {validationError ? (
        <p className="error-text" role="alert">
          {validationError}
        </p>
      ) : null}

      <div className="step-footer">
        <Button variant="secondary" onClick={onBackToSolutions}>
          <ArrowLeft size={15} aria-hidden="true" />
          Quay lại Học liệu
        </Button>
        <div style={{ display: 'flex', gap: '0.55rem', flexWrap: 'wrap' }}>
          <Button variant="secondary" onClick={handleSubmit}>
            Nộp bài kiểm tra
          </Button>
          <Button disabled={!unlocked} onClick={onGoToRoadmap}>
            Lên lộ trình can thiệp cùng con
            <ArrowRight size={15} aria-hidden="true" />
          </Button>
        </div>
      </div>

      {!unlocked ? (
        <div className="quiz-demo-bypass">
          <span style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', fontWeight: 600 }}>
            Lối tắt dành cho người trình diễn muốn xem nhanh các bước sau:
          </span>
          <Button variant="secondary" onClick={onQuickDemoUnlock}>
            <Sparkles size={14} aria-hidden="true" />
            Mở khóa nhanh (Chế độ Demo)
          </Button>
        </div>
      ) : null}
    </section>
  );
}
