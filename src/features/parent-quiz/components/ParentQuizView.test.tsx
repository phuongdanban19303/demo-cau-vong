import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { FEEDING_QUIZ_QUESTIONS } from '../data/feedingQuiz.data';
import { ParentQuizView } from './ParentQuizView';

describe('ParentQuizView', () => {
  it('validates unanswered submission, explains wrong answers on fail, and unlocks roadmap on pass', () => {
    const onPassQuiz = vi.fn();
    const onGoToRoadmap = vi.fn();
    const onQuickDemoUnlock = vi.fn();

    render(
      <ParentQuizView
        isPassed={false}
        onPassQuiz={onPassQuiz}
        onQuickDemoUnlock={onQuickDemoUnlock}
        onBackToSolutions={vi.fn()}
        onGoToRoadmap={onGoToRoadmap}
      />
    );

    expect(screen.getByRole('heading', { name: /Kiểm tra kiến thức/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Lên lộ trình can thiệp cùng con/i })).toBeDisabled();

    // Empty submit shows validation reminder
    fireEvent.click(screen.getByRole('button', { name: /Nộp bài kiểm tra/i }));
    expect(screen.getByRole('alert')).toHaveTextContent(/chọn đáp án cho cả 5 câu/i);

    // Answer 3 correct and 2 wrong -> fails with explanation + retry
    FEEDING_QUIZ_QUESTIONS.forEach((question, index) => {
      const targetId =
        index < 3
          ? question.correctOptionId
          : question.options.find((opt) => opt.id !== question.correctOptionId)!.id;
      const targetLabel = question.options.find((opt) => opt.id === targetId)!.label;
      fireEvent.click(screen.getByRole('radio', { name: targetLabel }));
    });
    fireEvent.click(screen.getByRole('button', { name: /Nộp bài kiểm tra/i }));

    expect(onPassQuiz).not.toHaveBeenCalled();
    expect(screen.getByText(/Chưa đạt.*3\/5/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Làm lại bài kiểm tra/i })).toBeInTheDocument();

    // Retry and answer all 5 correctly -> passes and unlocks
    fireEvent.click(screen.getByRole('button', { name: /Làm lại bài kiểm tra/i }));
    FEEDING_QUIZ_QUESTIONS.forEach((question) => {
      const correctLabel = question.options.find(
        (opt) => opt.id === question.correctOptionId
      )!.label;
      fireEvent.click(screen.getByRole('radio', { name: correctLabel }));
    });
    fireEvent.click(screen.getByRole('button', { name: /Nộp bài kiểm tra/i }));

    expect(onPassQuiz).toHaveBeenCalledTimes(1);
    expect(screen.getByText(/5\/5/i)).toBeInTheDocument();
  });

  it('provides a separate quick demo unlock button and allows proceeding when already passed', () => {
    const onQuickDemoUnlock = vi.fn();
    const onGoToRoadmap = vi.fn();

    const { rerender } = render(
      <ParentQuizView
        isPassed={false}
        onPassQuiz={vi.fn()}
        onQuickDemoUnlock={onQuickDemoUnlock}
        onBackToSolutions={vi.fn()}
        onGoToRoadmap={onGoToRoadmap}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: /Mở khóa nhanh.*Demo/i }));
    expect(onQuickDemoUnlock).toHaveBeenCalledTimes(1);

    rerender(
      <ParentQuizView
        isPassed={true}
        onPassQuiz={vi.fn()}
        onQuickDemoUnlock={onQuickDemoUnlock}
        onBackToSolutions={vi.fn()}
        onGoToRoadmap={onGoToRoadmap}
      />
    );

    const goBtn = screen.getByRole('button', { name: /Lên lộ trình can thiệp cùng con/i });
    expect(goBtn).toBeEnabled();
    fireEvent.click(goBtn);
    expect(onGoToRoadmap).toHaveBeenCalledTimes(1);
  });
});
