import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { ACTIVITIES, getActivityById } from '../data/activities.data';
import {
  BUBBLE_COUNT_GAME_ID,
  EMOTION_MIRROR_GAME_ID,
  KID_GAMES,
  MAGIC_SORT_GAME_ID,
  MEMORY_FARM_GAME_ID,
  PATTERN_TRAIN_GAME_ID,
  RAINBOW_MAZE_GAME_ID,
  SHADOW_MATCH_GAME_ID,
} from '@/features/kid-games';
import { getRecommendationsForAssessment, isReferenceOnlyMaterial } from '@/features/assessment';
import { ActivitySession } from './ActivitySession';

describe('Task 3 — Catalog integrity & 3 new interactive lessons', () => {
  it('keeps all 19 interactive activities and exposes the redesigned Gamification Hub with 3D cognitive games', () => {
    expect(ACTIVITIES).toHaveLength(19);
    expect(KID_GAMES).toHaveLength(7);
    expect(KID_GAMES[0]?.id).toBe(MEMORY_FARM_GAME_ID);
    expect(KID_GAMES[1]?.id).toBe(SHADOW_MATCH_GAME_ID);
    expect(KID_GAMES[2]?.id).toBe(PATTERN_TRAIN_GAME_ID);
    expect(KID_GAMES[3]?.id).toBe(MAGIC_SORT_GAME_ID);
    expect(KID_GAMES[4]?.id).toBe(BUBBLE_COUNT_GAME_ID);
    expect(KID_GAMES[5]?.id).toBe(RAINBOW_MAZE_GAME_ID);
    expect(KID_GAMES[6]?.id).toBe(EMOTION_MIRROR_GAME_ID);

    expect(getActivityById('sensory-rest-choice')).toBeDefined();
    expect(getActivityById('feeding-meal-needs')).toBeDefined();
    expect(getActivityById('emotion-bedtime-sequence')).toBeDefined();

    // Registry connects new activities while keeping sol-gi-1 reference-only
    expect(isReferenceOnlyMaterial('sol-gi-1')).toBe(true);
    const sensoryMatches = getRecommendationsForAssessment({ selectedProblemIds: ['sensory'] });
    expect(sensoryMatches.some((m) => m.activityIds.includes('sensory-rest-choice'))).toBe(true);

    const feedingMatches = getRecommendationsForAssessment({ selectedProblemIds: ['feeding-gi'] });
    expect(feedingMatches.some((m) => m.activityIds.includes('feeding-meal-needs'))).toBe(true);
    const giMonitoring = feedingMatches.find((m) => m.goal.id === 'goal-feeding-gi-monitoring');
    expect(giMonitoring?.activityIds).toEqual([]);

    const sleepMatches = getRecommendationsForAssessment({
      selectedProblemIds: ['emotion-sleep'],
    });
    expect(sleepMatches.some((m) => m.activityIds.includes('emotion-bedtime-sequence'))).toBe(true);
  });

  it('runs sensory-rest-choice with 3 valid choices, respectful feedback, pause/resume, and child-mode pending queue', () => {
    const activity = getActivityById('sensory-rest-choice')!;
    const onFinishChildSession = vi.fn();
    const onSaveLog = vi.fn();

    render(
      <ActivitySession
        activity={activity}
        sessionId="sess-sen-1"
        source="child-home"
        mode="child"
        onFinishChildSession={onFinishChildSession}
        onSaveLog={onSaveLog}
        onExit={vi.fn()}
        onOpenProgress={vi.fn()}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: /Bắt đầu/i }));
    const calmBtn = screen.getByRole('button', { name: /Vào góc yên tĩnh/i });
    fireEvent.click(calmBtn);

    expect(calmBtn).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('status')).toHaveTextContent(/Con chọn vào góc yên tĩnh/i);
    expect(onSaveLog).not.toHaveBeenCalled();

    // Pause and resume preserves selection
    fireEvent.click(screen.getByRole('button', { name: /Con muốn nghỉ/i }));
    fireEvent.click(screen.getByRole('button', { name: /Tiếp tục chơi/i }));
    expect(screen.getByRole('button', { name: /Vào góc yên tĩnh/i })).toHaveAttribute(
      'aria-pressed',
      'true'
    );

    fireEvent.click(screen.getByRole('button', { name: /Xong lượt chơi/i }));
    expect(onFinishChildSession).toHaveBeenCalledWith(
      expect.objectContaining({
        id: 'sess-sen-1',
        activityId: 'sensory-rest-choice',
        selectedOptionId: 'calm-corner',
        outcomeStatus: 'finished',
      })
    );
    expect(onSaveLog).not.toHaveBeenCalled();
  });

  it('runs feeding-meal-needs without judging intake or pain and respects every mealtime need option', () => {
    const activity = getActivityById('feeding-meal-needs')!;
    const onSaveLog = vi.fn();

    render(
      <ActivitySession
        activity={activity}
        sessionId="sess-feed-1"
        source="solutions"
        mode="parent"
        onSaveLog={onSaveLog}
        onExit={vi.fn()}
        onOpenProgress={vi.fn()}
      />
    );

    expect(screen.getByText(/Không chấm ăn nhiều hay ít/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Bắt đầu cùng con/i }));

    fireEvent.click(screen.getByRole('button', { name: /Nghỉ một chút/i }));
    expect(screen.getByText(/tạm nghỉ/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Chuyển sang bước phụ huynh/i }));
    expect(screen.getByText(/bày tỏ nhu cầu/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Lưu kết quả/i }));
    expect(onSaveLog).toHaveBeenCalledWith(
      expect.objectContaining({
        id: 'sess-feed-1',
        activityId: 'feeding-meal-needs',
        selectedOptionId: 'pause-meal',
      })
    );
  });

  it('runs emotion-bedtime-sequence interactively, preserves arranged steps on reload snapshot, and separates screen simulation from real-world steps', () => {
    const activity = getActivityById('emotion-bedtime-sequence')!;
    const onSnapshotChange = vi.fn();
    const onSaveLog = vi.fn();

    const { unmount } = render(
      <ActivitySession
        activity={activity}
        sessionId="sess-sleep-1"
        source="roadmap"
        mode="child"
        onSnapshotChange={onSnapshotChange}
        onFinishChildSession={vi.fn()}
        onSaveLog={onSaveLog}
        onExit={vi.fn()}
        onOpenProgress={vi.fn()}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: /Bắt đầu/i }));
    fireEvent.click(screen.getByRole('button', { name: /Tắt màn hình/i }));
    fireEvent.click(screen.getByRole('button', { name: /Tắm ấm/i }));

    const lastSnapshot = onSnapshotChange.mock.calls.at(-1)?.[0];
    expect(lastSnapshot?.arrangedStepIds).toEqual(['screens-off', 'warm-wash']);
    unmount();

    // Reload from snapshot in parent-assisted mode and complete remaining step
    render(
      <ActivitySession
        activity={activity}
        sessionId="sess-sleep-1"
        source="roadmap"
        mode="parent"
        initialSnapshot={{ ...lastSnapshot, mode: 'parent', phase: 'child' }}
        onSaveLog={onSaveLog}
        onExit={vi.fn()}
        onOpenProgress={vi.fn()}
      />
    );

    expect(screen.getByText(/Đã xếp 2\/3 bước/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Đọc sách & Tắt đèn/i }));
    expect(screen.getByText(/Đã xếp đủ 3 bước chuẩn bị đi ngủ/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Chuyển sang bước phụ huynh/i }));
    expect(
      screen.getByText(/Kết quả xếp hình trên màn hình \(tập làm quen ban ngày\)/i)
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Thực hành ngoài đời buổi tối \(bố mẹ xác nhận riêng từng bước\)/i)
    ).toBeInTheDocument();
  });
});
