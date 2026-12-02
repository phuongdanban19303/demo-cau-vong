import { FEEDING_QUIZ_PASS_THRESHOLD, FEEDING_QUIZ_QUESTIONS } from '../data/feedingQuiz.data';
import type { QuizEvaluationResult, QuizQuestion, QuizQuestionFeedback } from '../types/quiz.types';

/**
 * Evaluates parent quiz responses against the feeding intervention pass threshold.
 */
export function evaluateFeedingQuiz(
  answers: Record<string, string>,
  questions: QuizQuestion[] = FEEDING_QUIZ_QUESTIONS,
  passThreshold: number = FEEDING_QUIZ_PASS_THRESHOLD
): QuizEvaluationResult {
  const feedback: QuizQuestionFeedback[] = questions.map((question) => {
    const selectedOptionId = answers[question.id] ?? null;
    return {
      questionId: question.id,
      isCorrect: selectedOptionId === question.correctOptionId,
      selectedOptionId,
      correctOptionId: question.correctOptionId,
      explanation: question.explanation,
      relatedMaterialId: question.relatedMaterialId,
      relatedMaterialTitle: question.relatedMaterialTitle,
    };
  });

  const correctCount = feedback.filter((item) => item.isCorrect).length;
  const totalCount = questions.length;
  const scorePercent = totalCount > 0 ? Math.round((correctCount / totalCount) * 100) : 0;

  return {
    totalCount,
    correctCount,
    scorePercent,
    passed: correctCount >= passThreshold,
    passThreshold,
    feedback,
  };
}
