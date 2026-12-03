import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import type { TimetableTask } from '../types/roadmap.types';
import { TaskEvaluationPanel, TaskEvaluationSummary } from './TaskEvaluationPanel';

const sampleTask: TimetableTask = {
  id: 'task-eval-1',
  problemId: 'communication',
  materialId: 'sol-comm-1',
  activityId: 'comm-what-to-play',
  weekNumber: 1,
  dayIndex: 0,
  slot: 'evening',
  timingMode: 'scheduled',
  title: 'Chơi 1-1 chờ ánh mắt 3s',
  goal: 'Tăng giao tiếp mắt',
  durationMinutes: 5,
  completed: false,
};

describe('TaskEvaluationPanel (3 levels)', () => {
  it('renders only 3 evaluation levels plus an optional short note without multi-counter steppers', () => {
    const onSave = vi.fn();
    render(<TaskEvaluationPanel task={sampleTask} onSave={onSave} />);

    expect(screen.getByRole('button', { name: /Còn khó \/ Chưa hợp tác/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Làm cùng bố mẹ/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Con chủ động tốt/i })).toBeInTheDocument();

    // Must not render old complex multi-counter controls
    expect(screen.queryByLabelText(/Con tự làm/i)).not.toBeInTheDocument();
    expect(screen.queryByLabelText(/Đạt có hỗ trợ/i)).not.toBeInTheDocument();

    // Must require picking one of the 3 levels
    fireEvent.click(screen.getByRole('button', { name: /Lưu đánh giá/i }));
    expect(screen.getByRole('alert')).toHaveTextContent(/chọn 1 trong 3 mức độ/i);
    expect(onSave).not.toHaveBeenCalled();

    // Saving with just 1 tap on level + optional note works cleanly
    fireEvent.click(screen.getByRole('button', { name: /Con chủ động tốt/i }));
    fireEvent.click(screen.getByRole('button', { name: /Lưu đánh giá/i }));

    expect(onSave).toHaveBeenCalledWith(
      expect.objectContaining({
        taskId: sampleTask.id,
        supportLevel: 'independent',
      })
    );
  });

  it('renders crisp level badge and optional note inside TaskEvaluationSummary', () => {
    render(
      <TaskEvaluationSummary
        log={{
          id: 'log-1',
          activityId: 'comm-what-to-play',
          activityTitle: sampleTask.title,
          groupId: 'comm-language',
          groupTitle: 'Giao tiếp và ngôn ngữ',
          source: 'roadmap',
          completedAt: '2026-12-02T10:00:00.000Z',
          supportLevel: 'prompted',
          summaryText: 'Làm cùng bố mẹ',
          note: 'Con nhìn theo bóng 2 lần',
        }}
      />
    );

    expect(screen.getByText(/Làm cùng bố mẹ/i)).toBeInTheDocument();
    expect(screen.getByText(/Con nhìn theo bóng 2 lần/i)).toBeInTheDocument();
  });
});
