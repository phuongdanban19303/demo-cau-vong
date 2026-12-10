import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import type { DailyCheckIn } from '@/features/family-records';
import { UNIFIED_LESSONS } from '@/features/solutions';
import { LearningPathPage } from './components/LearningPathPage';

describe('LearningPathPage', () => {
  it('renders focused tree clusters, smart recommend strip, and allows starting or skipping a lesson', async () => {
    const onBack = vi.fn();
    const onMarkViewed = vi.fn();
    const onMaterialFeedback = vi.fn();
    const onSkipLesson = vi.fn();
    const recentCheckIns: DailyCheckIn[] = [
      {
        id: 'ci-sleep',
        category: 'sleep',
        observation: 'Khó vào giấc',
        note: '',
        recordedAt: new Date().toISOString(),
        sleep: {
          recordType: 'night',
          quality: 'hard_to_fall_asleep',
        },
      },
    ];

    render(
      <LearningPathPage
        childName="Bông"
        childAgeGroup="2-4"
        selectedProblemIds={['feeding-gi']}
        observedSymptoms={['Kén ăn']}
        dailyCheckIns={recentCheckIns}
        viewedMaterialIds={[]}
        completedVideoIds={[]}
        completedReadingIds={[]}
        passedMaterialQuizIds={[]}
        savedMaterialIds={[]}
        onBack={onBack}
        onMarkViewed={onMarkViewed}
        onMaterialFeedback={onMaterialFeedback}
        onSkipLesson={onSkipLesson}
      />
    );

    // Focus tree is compact (<= 3 clusters) with top cluster Ăn uống
    const clusterHeadings = screen.getAllByRole('heading', { level: 2 });
    const focusedCount = clusterHeadings.length;
    expect(focusedCount).toBeGreaterThanOrEqual(1);
    expect(focusedCount).toBeLessThanOrEqual(3);
    expect(clusterHeadings[0]?.textContent).toContain('Ăn uống');

    // Smart recommend strip shows recommendations including check-in driven sleep lesson
    expect(
      screen.getByRole('heading', { level: 3, name: /Gợi ý thêm cho Bông/i })
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Gợi ý thêm: Nếp ngủ ngon/i })).toBeInTheDocument();

    // Expand toggle opens remaining child-relevant clusters only (never unrelated self-injury)
    // and hides the recommend strip while expanded
    const expandBtn = screen.getByRole('button', { name: /Xem thêm \d+ chặng phù hợp/i });
    fireEvent.click(expandBtn);
    const expandedHeadings = screen.getAllByRole('heading', { level: 2 });
    expect(expandedHeadings.length).toBeGreaterThan(focusedCount);
    expect(expandedHeadings.some((h) => h.textContent?.includes('An toàn'))).toBe(false);
    await waitFor(() => {
      expect(
        screen.queryByRole('heading', { level: 3, name: /Gợi ý thêm cho Bông/i })
      ).not.toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('button', { name: /Thu gọn chặng khác/i }));
    await waitFor(() => {
      expect(
        screen.getByRole('heading', { level: 3, name: /Gợi ý thêm cho Bông/i })
      ).toBeInTheDocument();
    });

    // Tap the first lesson node button to open the compact bottom sheet
    const firstNodeBtn = screen.getByRole('button', { name: /Làm quen món/i });
    fireEvent.click(firstNodeBtn);

    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Con đã làm tốt/i })).toBeInTheDocument();

    // Clicking "Học ngay" opens inline StudyLessonPage and marks viewed
    fireEvent.click(screen.getByRole('button', { name: /Học ngay/i }));
    expect(onMarkViewed).toHaveBeenCalledTimes(1);

    // Return back to the learning path tree
    fireEvent.click(screen.getByRole('button', { name: /Về lộ trình/i }));
    expect(screen.getAllByRole('heading', { level: 2 })[0]?.textContent).toContain('Ăn uống');

    // Tap again and click "Con đã làm tốt · Bỏ qua" to skip lesson without marking not-relevant
    fireEvent.click(screen.getByRole('button', { name: /Làm quen món/i }));
    fireEvent.click(screen.getByRole('button', { name: /Con đã làm tốt/i }));
    expect(onSkipLesson).toHaveBeenCalledWith('lesson-introduce-new-foods');
    expect(onMaterialFeedback).not.toHaveBeenCalled();
  });

  it('calls onBack from top back button and does not render floating bottom back button', () => {
    const onBack = vi.fn();

    render(
      <LearningPathPage
        selectedProblemIds={[]}
        viewedMaterialIds={[]}
        completedVideoIds={[UNIFIED_LESSONS[0]!.id]}
        completedReadingIds={[]}
        passedMaterialQuizIds={[]}
        savedMaterialIds={[]}
        skippedLessonIds={[UNIFIED_LESSONS[1]!.id]}
        onBack={onBack}
        onMarkViewed={vi.fn()}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: 'Quay lại' }));
    expect(onBack).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole('button', { name: /Quay lại trang trước/i })).not.toBeInTheDocument();
  });
});
