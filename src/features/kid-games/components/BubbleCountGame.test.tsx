import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { BUBBLE_COUNT_GAME_ID, getKidGameById } from '../data/kidGames.data';
import type { BubbleCountGameDefinition } from '../types/kidGame.types';
import { BubbleCountGame } from './BubbleCountGame';

function createDeterministicRng(seed = 73): () => number {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

describe('BubbleCountGame — Game #5 (Bong bóng đếm số 3D)', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  const bubbleGame = getKidGameById(BUBBLE_COUNT_GAME_ID) as BubbleCountGameDefinition;

  it('switches unique boy/girl 3D worlds and scales counting rounds by age group', () => {
    const { rerender } = render(
      <BubbleCountGame
        game={bubbleGame}
        stars={0}
        ageGroup="2-4"
        childGender="boy"
        deckRng={createDeterministicRng(17)}
        onEarnStar={vi.fn()}
        onExit={vi.fn()}
      />
    );

    expect(screen.getByTestId('memory-stage-backdrop')).toHaveAttribute(
      'data-scene-world',
      'bubble-count-boy'
    );
    expect(screen.getByTestId('bubble-count-stage')).toHaveAttribute('data-round-mode', 'pop');

    rerender(
      <BubbleCountGame
        game={bubbleGame}
        stars={0}
        ageGroup="4-6"
        childGender="girl"
        deckRng={createDeterministicRng(17)}
        onEarnStar={vi.fn()}
        onExit={vi.fn()}
      />
    );
    expect(screen.getByTestId('memory-stage-backdrop')).toHaveAttribute(
      'data-scene-world',
      'bubble-count-girl'
    );
  });

  it('completes all 3 toddler pop rounds to award +3 stars strictly once and supports pick-number rounds in 4-6', () => {
    vi.useFakeTimers();
    const onEarnStar = vi.fn();

    render(
      <BubbleCountGame
        game={bubbleGame}
        stars={0}
        ageGroup="2-4"
        childGender="boy"
        deckRng={createDeterministicRng(19)}
        onEarnStar={onEarnStar}
        onExit={vi.fn()}
      />
    );

    const solveCurrentPopRound = () => {
      const stage = screen.getByTestId('bubble-count-stage');
      const target = Number(stage.getAttribute('data-target-count'));
      for (let i = 0; i < target; i += 1) {
        fireEvent.click(screen.getByTestId(`count-bubble-${i}`));
      }
      act(() => {
        vi.advanceTimersByTime(900);
      });
    };

    solveCurrentPopRound();
    expect(onEarnStar).not.toHaveBeenCalled();
    solveCurrentPopRound();
    solveCurrentPopRound();

    expect(onEarnStar).toHaveBeenCalledTimes(1);
    expect(onEarnStar).toHaveBeenCalledWith(
      expect.objectContaining({
        game: bubbleGame,
        starsEarned: 3,
        ageGroup: '2-4',
      })
    );
    expect(screen.getByText(/Đã nhận \+3 sao/i)).toBeInTheDocument();

    // Switch to 4-6 age level -> Round 1 is pop, Round 2 is pick-number
    fireEvent.click(screen.getByRole('button', { name: '4–6 tuổi' }));
    solveCurrentPopRound();
    expect(screen.getByTestId('bubble-count-stage')).toHaveAttribute(
      'data-round-mode',
      'pick-number'
    );

    // Wrong number cloud does not advance
    const wrongCloud = screen
      .getAllByTestId(/^number-cloud-/)
      .find((el) => el.getAttribute('data-correct') === 'false')!;
    fireEvent.click(wrongCloud);
    expect(screen.getByTestId('bubble-count-stage')).toHaveAttribute(
      'data-round-mode',
      'pick-number'
    );

    // Correct number cloud advances to Round 3
    const rightCloud = screen
      .getAllByTestId(/^number-cloud-/)
      .find((el) => el.getAttribute('data-correct') === 'true')!;
    fireEvent.click(rightCloud);
    act(() => {
      vi.advanceTimersByTime(900);
    });
    expect(screen.getByText(/Lượt 3\/4/i)).toBeInTheDocument();
  });
});
