import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { getKidGameById, SHADOW_MATCH_GAME_ID } from '../data/kidGames.data';
import type { ShadowMatchGameDefinition } from '../types/kidGame.types';
import { ShadowMatchGame } from './ShadowMatchGame';

function createDeterministicRng(seed = 31): () => number {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

describe('ShadowMatchGame — Game #2 (Ghép bóng thần kỳ 3D)', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  const shadowGame = getKidGameById(SHADOW_MATCH_GAME_ID) as ShadowMatchGameDefinition;

  it('scales shadow slot count by age group (2-4: 2, 4-6: 3, 6-8: 4) and lets child switch levels', () => {
    render(
      <ShadowMatchGame
        game={shadowGame}
        stars={0}
        ageGroup="2-4"
        childGender="boy"
        deckRng={createDeterministicRng(11)}
        onEarnStar={vi.fn()}
        onExit={vi.fn()}
      />
    );

    expect(screen.getByTestId('memory-stage-backdrop')).toHaveAttribute('data-scene-theme', 'boy');
    expect(screen.getByTestId('memory-stage-backdrop')).toHaveAttribute(
      'data-scene-world',
      'shadow-match-boy'
    );
    expect(screen.getAllByTestId(/^shadow-slot-/)).toHaveLength(2);

    fireEvent.click(screen.getByRole('button', { name: '4–6 tuổi' }));
    expect(screen.getAllByTestId(/^shadow-slot-/)).toHaveLength(3);

    fireEvent.click(screen.getByRole('button', { name: '6–8 tuổi' }));
    expect(screen.getAllByTestId(/^shadow-slot-/)).toHaveLength(4);
  });

  it('rejects mismatched tap without awarding stars and completes both rounds to award +3 stars strictly once', () => {
    vi.useFakeTimers();
    const onEarnStar = vi.fn();

    render(
      <ShadowMatchGame
        game={shadowGame}
        stars={0}
        ageGroup="2-4"
        childGender="girl"
        deckRng={createDeterministicRng(7)}
        onEarnStar={onEarnStar}
        onExit={vi.fn()}
      />
    );

    expect(screen.getByTestId('memory-stage-backdrop')).toHaveAttribute('data-scene-theme', 'girl');
    expect(screen.getByTestId('memory-stage-backdrop')).toHaveAttribute(
      'data-scene-world',
      'shadow-match-girl'
    );

    const getSlots = () => screen.getAllByTestId(/^shadow-slot-/);
    const firstSlotId = getSlots()[0]!.getAttribute('data-shadow-slot-id')!;
    const secondSlotId = getSlots()[1]!.getAttribute('data-shadow-slot-id')!;

    // Mismatched tap: select piece for slot 1, tap slot 2 -> does NOT match
    fireEvent.click(screen.getByTestId(`shadow-piece-${firstSlotId}`));
    fireEvent.click(screen.getByTestId(`shadow-slot-${secondSlotId}`));
    expect(screen.getByTestId(`shadow-slot-${secondSlotId}`)).toHaveAttribute(
      'data-matched',
      'false'
    );
    expect(onEarnStar).not.toHaveBeenCalled();

    // Complete Round 1
    const solveRound = () => {
      for (const slotEl of getSlots()) {
        const id = slotEl.getAttribute('data-shadow-slot-id')!;
        fireEvent.click(screen.getByTestId(`shadow-piece-${id}`));
        fireEvent.click(screen.getByTestId(`shadow-slot-${id}`));
      }
    };

    solveRound();
    expect(onEarnStar).not.toHaveBeenCalled();

    // Advance smoothly to Round 2
    act(() => {
      vi.advanceTimersByTime(900);
    });
    expect(screen.getByText(/Lượt 2\/2/i)).toBeInTheDocument();

    // Complete Round 2 -> earns +3 stars strictly once
    solveRound();
    expect(onEarnStar).toHaveBeenCalledTimes(1);
    expect(onEarnStar).toHaveBeenCalledWith(
      expect.objectContaining({
        game: shadowGame,
        starsEarned: 3,
        ageGroup: '2-4',
      })
    );
    expect(screen.getByText(/Đã nhận \+3 sao/i)).toBeInTheDocument();

    // Replay a fresh game and complete -> earns another +3 stars
    fireEvent.click(screen.getByRole('button', { name: /Chơi ván mới/i }));
    solveRound();
    act(() => {
      vi.advanceTimersByTime(900);
    });
    solveRound();
    expect(onEarnStar).toHaveBeenCalledTimes(2);
  });
});
