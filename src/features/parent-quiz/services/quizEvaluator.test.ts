import { describe, expect, it } from 'vitest';
import { FEEDING_QUIZ_PASS_THRESHOLD, FEEDING_QUIZ_QUESTIONS } from '../data/feedingQuiz.data';
import { evaluateFeedingQuiz } from './quizEvaluator';

describe('quizEvaluator', () => {
  it('fails evaluation when fewer than 4 of 5 answers are correct and explains wrong items', () => {
    const partialAnswers: Record<string, string> = {};
    FEEDING_QUIZ_QUESTIONS.forEach((question, index) => {
      if (index < 3) {
        partialAnswers[question.id] = question.correctOptionId;
      } else {
        const wrongOption = question.options.find((opt) => opt.id !== question.correctOptionId)!;
        partialAnswers[question.id] = wrongOption.id;
      }
    });

    const result = evaluateFeedingQuiz(partialAnswers);
    expect(result.totalCount).toBe(5);
    expect(result.correctCount).toBe(3);
    expect(result.scorePercent).toBe(60);
    expect(result.passThreshold).toBe(FEEDING_QUIZ_PASS_THRESHOLD);
    expect(result.passed).toBe(false);
    expect(result.feedback.filter((item) => !item.isCorrect)).toHaveLength(2);
    expect(result.feedback[3]?.explanation.length).toBeGreaterThan(10);
  });

  it('passes evaluation at threshold 4/5 (80%) and 5/5 (100%)', () => {
    const passingAnswers: Record<string, string> = {};
    FEEDING_QUIZ_QUESTIONS.forEach((question, index) => {
      if (index < 4) {
        passingAnswers[question.id] = question.correctOptionId;
      } else {
        const wrongOption = question.options.find((opt) => opt.id !== question.correctOptionId)!;
        passingAnswers[question.id] = wrongOption.id;
      }
    });

    const result = evaluateFeedingQuiz(passingAnswers);
    expect(result.correctCount).toBe(4);
    expect(result.scorePercent).toBe(80);
    expect(result.passed).toBe(true);
  });
});
