import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { UNIFIED_LESSONS } from '@/features/solutions';
import { LearningPathPage } from './components/LearningPathPage';

describe('LearningPathPage', () => {
  it('renders clustered tree nodes prioritized for the child and opens lesson sheet on tap', () => {
    const onBack = vi.fn();
    const onMarkViewed = vi.fn();

    render(
      <LearningPathPage
        childName="Bông"
        childAgeGroup="2-4"
        selectedProblemIds={['feeding-gi']}
        observedSymptoms={['Kén ăn']}
        viewedMaterialIds={[]}
        completedVideoIds={[]}
        completedReadingIds={[]}
        passedMaterialQuizIds={[]}
        savedMaterialIds={[]}
        onBack={onBack}
        onMarkViewed={onMarkViewed}
      />
    );

    // Top cluster should be Ăn uống (feeding-gi) and non-matched clusters are collapsed behind expand button
    const clusterHeadings = screen.getAllByRole('heading', { level: 2 });
    const focusedCount = clusterHeadings.length;
    expect(focusedCount).toBeGreaterThanOrEqual(1);
    expect(focusedCount).toBeLessThan(10);
    expect(clusterHeadings[0]?.textContent).toContain('Ăn uống');

    const expandBtn = screen.getByRole('button', { name: /Xem thêm \d+ kỹ năng khác/i });
    expect(expandBtn).toBeInTheDocument();

    // Top-right play/jump button has been removed
    expect(screen.queryByRole('button', { name: /Về bài đang học/i })).not.toBeInTheDocument();

    // Expanding reveals all clusters
    fireEvent.click(expandBtn);
    expect(screen.getAllByRole('heading', { level: 2 }).length).toBeGreaterThan(focusedCount);
    fireEvent.click(screen.getByRole('button', { name: /Thu gọn kỹ năng khác/i }));
    expect(screen.getAllByRole('heading', { level: 2 })).toHaveLength(focusedCount);

    // Tap the first lesson node button to open the compact bottom sheet
    const firstNodeBtn = screen.getByRole('button', { name: /Làm quen món/i });
    fireEvent.click(firstNodeBtn);

    // Bottom sheet opens with full title and Start button
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Học ngay/i })).toBeInTheDocument();

    // Clicking "Học ngay" opens the inline StudyLessonPage and marks viewed
    fireEvent.click(screen.getByRole('button', { name: /Học ngay/i }));
    expect(onMarkViewed).toHaveBeenCalledTimes(1);

    // Lesson page renders back button to return to the tree
    const backToTreeBtn = screen.getByRole('button', { name: /Về lộ trình/i });
    fireEvent.click(backToTreeBtn);
    expect(screen.getAllByRole('heading', { level: 2 })[0]?.textContent).toContain('Ăn uống');
  });

  it('calls onBack when clicking the top back button', () => {
    const onBack = vi.fn();

    render(
      <LearningPathPage
        selectedProblemIds={[]}
        viewedMaterialIds={[]}
        completedVideoIds={[UNIFIED_LESSONS[0]!.id]}
        completedReadingIds={[]}
        passedMaterialQuizIds={[]}
        savedMaterialIds={[]}
        onBack={onBack}
        onMarkViewed={vi.fn()}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: 'Quay lại' }));
    expect(onBack).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole('button', { name: /Quay lại trang trước/i }));
    expect(onBack).toHaveBeenCalledTimes(2);
  });
});
