import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { getActivityById } from '../data/activities.data';
import { ChildHomeView } from './ChildHomeView';

describe('Task 6 — ChildHomeView registry filtering & clean child layout', () => {
  it('removes duplicate inline interactive catalog and filters Chọn bài khác by recommendedActivityIds', () => {
    const commActivity = getActivityById('comm-what-to-play')!;
    render(
      <ChildHomeView
        todayActivities={[{ activity: commActivity, taskId: 'task-1' }]}
        isFallbackSuggestions={false}
        pausedSession={null}
        recommendedActivityIds={['comm-what-to-play', 'sensory-rest-choice']}
        onStartActivity={vi.fn()}
        onResumePausedSession={vi.fn()}
        onRequestParentMode={vi.fn()}
      />
    );

    // No duplicate 3rd catalog section on child home screen
    expect(
      screen.queryByRole('region', { name: /Chơi tương tác cùng bố mẹ/i })
    ).not.toBeInTheDocument();

    // No parent admin forms/instructions
    expect(screen.queryByText(/Thời khóa biểu|Nhật ký|Đánh giá lại/i)).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Chọn trò khác/i }));
    expect(screen.getByText('Con muốn nói')).toBeInTheDocument();
    expect(screen.getByText('Con tự làm')).toBeInTheDocument();
    // Groups without recommended activities should not crowd the filtered child list
    expect(screen.queryByText('Con vận động')).not.toBeInTheDocument();
  });

  it('shows empty state without fabricating fallback games when todayActivities and recommendedActivityIds are empty', () => {
    render(
      <ChildHomeView
        todayActivities={[]}
        isFallbackSuggestions={true}
        pausedSession={null}
        recommendedActivityIds={[]}
        onStartActivity={vi.fn()}
        onResumePausedSession={vi.fn()}
        onRequestParentMode={vi.fn()}
      />
    );

    expect(screen.queryByRole('button', { name: /Chơi ngay:/i })).not.toBeInTheDocument();
    expect(screen.getByText(/Chưa có bài phù hợp được chọn/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Chọn trò khác/i }));
    expect(screen.getByText(/Chưa có bài tương tác phù hợp/i)).toBeInTheDocument();
  });

  it('renders boy superhero/robot-cat 3D theme vs girl princess/elsa 3D theme', () => {
    const { container, rerender } = render(
      <ChildHomeView
        childGender="boy"
        todayActivities={[]}
        isFallbackSuggestions={false}
        pausedSession={null}
        onStartActivity={vi.fn()}
        onResumePausedSession={vi.fn()}
        onRequestParentMode={vi.fn()}
      />
    );
    expect(container.querySelector('[data-child-gender="boy"]')).not.toBeNull();
    expect(screen.getByTestId('mascot-avatar-boy')).toBeInTheDocument();

    rerender(
      <ChildHomeView
        childGender="girl"
        todayActivities={[]}
        isFallbackSuggestions={false}
        pausedSession={null}
        onStartActivity={vi.fn()}
        onResumePausedSession={vi.fn()}
        onRequestParentMode={vi.fn()}
      />
    );
    expect(container.querySelector('[data-child-gender="girl"]')).not.toBeNull();
    expect(screen.getByTestId('mascot-avatar-girl')).toBeInTheDocument();
  });

  it('renders ambient Alpha-wave sound toggle button when wired in Child Mode topbar', () => {
    const onToggleAmbientSound = vi.fn();
    render(
      <ChildHomeView
        todayActivities={[]}
        isFallbackSuggestions={false}
        pausedSession={null}
        ambientSoundEnabled
        onToggleAmbientSound={onToggleAmbientSound}
        onStartActivity={vi.fn()}
        onResumePausedSession={vi.fn()}
        onRequestParentMode={vi.fn()}
      />
    );

    const toggleBtn = screen.getByRole('button', { name: /Tắt âm thanh nền sóng Alpha/i });
    expect(toggleBtn).toHaveAttribute('aria-pressed', 'true');
    fireEvent.click(toggleBtn);
    expect(onToggleAmbientSound).toHaveBeenCalledTimes(1);
  });
});
