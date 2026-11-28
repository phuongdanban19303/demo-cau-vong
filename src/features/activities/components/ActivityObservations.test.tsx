import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { getActivityById } from '../data/activities.data';
import type { InProgressSessionSnapshot } from '../types/activity.types';
import { ActivitySession, type ActivitySessionProps } from './ActivitySession';

function show(id: string, props: Partial<ActivitySessionProps> = {}) {
  const onFinishChildSession = vi.fn();
  const onSaveLog = vi.fn();
  render(
    <ActivitySession
      activity={getActivityById(id)!}
      sessionId="session"
      source="child-home"
      mode="child"
      onFinishChildSession={onFinishChildSession}
      onSaveLog={onSaveLog}
      onExit={vi.fn()}
      onOpenProgress={vi.fn()}
      {...props}
    />
  );
  return { onFinishChildSession, onSaveLog };
}

describe('recording the actual activity', () => {
  it.each([
    ['cog-match-socks', /Chơi bằng tất thật/, { playMode: 'real-objects' }],
  ] as const)(
    'carries the off-screen observation into parent review for %s',
    (id, button, expected) => {
      const { onFinishChildSession } = show(id);
      fireEvent.click(screen.getByRole('button', { name: 'Bắt đầu' }));
      fireEvent.click(screen.getByRole('button', { name: button }));
      expect(onFinishChildSession).toHaveBeenCalledWith(expect.objectContaining(expected));
    }
  );

  it('lets the child finish an off-screen turn without recording an adult observation', () => {
    const { onFinishChildSession } = show('comm-what-to-play');
    fireEvent.click(screen.getByRole('button', { name: 'Bắt đầu' }));
    expect(screen.queryByText(/Ghi nhận/)).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Xong lượt chơi' }));
    expect(onFinishChildSession).toHaveBeenCalledWith(
      expect.objectContaining({ outcomeStatus: 'finished', modality: undefined })
    );
  });

  it.each(['social-peekaboo', 'social-build-block'])(
    'keeps unrelated ball instructions out of %s',
    (id) => {
      show(id, { mode: 'parent' });
      expect(screen.queryByText(/quả bóng mềm/i)).not.toBeInTheDocument();
      fireEvent.click(screen.getByRole('button', { name: 'Bắt đầu cùng con' }));
      expect(screen.queryByText(/lăn bóng/i)).not.toBeInTheDocument();
      fireEvent.click(screen.getByRole('button', { name: 'Kết thúc trò chơi' }));
      expect(screen.queryAllByText(/lăn bóng/i)).toHaveLength(0);
    }
  );

  it('retains the performed time when a parent confirms on another day', () => {
    const finishedAt = '2026-11-21T12:10:00.000Z';
    const snapshot: InProgressSessionSnapshot = {
      sessionId: 'session',
      activityId: 'motor-gross-throw-basket',
      source: 'child-home',
      mode: 'parent',
      phase: 'parent-log',
      finishedAt,
      modality: 'touch-card',
      playMode: 'real-objects',
      supportLevel: 'prompted',
      stepSupportLevels: {},
      guideStepIndex: 0,
      currentTurn: 'child',
      targetOptionId: '',
      isSwapped: false,
      isMatched: false,
      retryCount: 0,
      ballOutcome: 'reached-basket',
      note: '',
    };
    const { onSaveLog } = show(snapshot.activityId, { mode: 'parent', initialSnapshot: snapshot });
    fireEvent.click(screen.getByRole('button', { name: 'Lưu kết quả' }));
    expect(onSaveLog).toHaveBeenCalledWith(
      expect.objectContaining({
        completedAt: finishedAt,
        confirmedAt: expect.any(String),
        summaryText: expect.stringMatching(/ném bóng/i),
      })
    );
  });

  it('shows a hand-drying scene on the last handwashing step', () => {
    const wash = getActivityById('self-care-wash-hands')!;
    const shoes = getActivityById('self-care-shoes')!;
    expect(wash.guideSteps!.at(-1)?.image).not.toBe(shoes.guideCompletion?.image);
    expect(wash.guideCompletion?.image).not.toBe(shoes.guideCompletion?.image);
  });
});
