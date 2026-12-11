import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { getKidGameById, PATTERN_TRAIN_GAME_ID } from '../data/kidGames.data';
import type { PatternTrainGameDefinition } from '../types/kidGame.types';
import { PatternTrainGame } from './PatternTrainGame';

function createDeterministicRng(seed = 53): () => number {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

describe('PatternTrainGame — Game #3 (Đoàn tàu quy luật 3D)', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  const trainGame = getKidGameById(PATTERN_TRAIN_GAME_ID) as PatternTrainGameDefinition;

  it('scales carriage length, rounds, option count, and unique boy/girl 3D worlds', () => {
    const { rerender } = render(
      <PatternTrainGame
        game={trainGame}
        stars={0}
        ageGroup="2-4"
        childGender="boy"
        deckRng={createDeterministicRng(19)}
        onEarnStar={vi.fn()}
        onExit={vi.fn()}
      />
    );

    expect(screen.getByTestId('memory-stage-backdrop')).toHaveAttribute(
      'data-scene-world',
      'pattern-train-boy'
    );
    // 2-4 age group => 3 visible carriages + 1 mystery = 4 carriages, 2 options
    expect(screen.getAllByTestId(/^train-carriage-/)).toHaveLength(3);
    expect(screen.getAllByTestId(/^train-option-/)).toHaveLength(2);

    fireEvent.click(screen.getByRole('button', { name: '4–6 tuổi' }));
    expect(screen.getAllByTestId(/^train-carriage-/)).toHaveLength(5);
    expect(screen.getAllByTestId(/^train-option-/)).toHaveLength(3);

    rerender(
      <PatternTrainGame
        game={trainGame}
        stars={0}
        ageGroup="6-8"
        childGender="girl"
        deckRng={createDeterministicRng(19)}
        onEarnStar={vi.fn()}
        onExit={vi.fn()}
      />
    );
    expect(screen.getByTestId('memory-stage-backdrop')).toHaveAttribute(
      'data-scene-world',
      'pattern-train-girl'
    );
  });

  it('ignores wrong answers, completes all 3 toddler trains to award +3 stars strictly once, and replays for another +3 stars', () => {
    vi.useFakeTimers();
    const onEarnStar = vi.fn();

    render(
      <PatternTrainGame
        game={trainGame}
        stars={0}
        ageGroup="2-4"
        childGender="girl"
        deckRng={createDeterministicRng(29)}
        onEarnStar={onEarnStar}
        onExit={vi.fn()}
      />
    );

    // Click wrong option first -> stays unsolved and awards 0 stars
    const wrongBtn = screen
      .getAllByTestId(/^train-option-/)
      .find((el) => el.getAttribute('data-correct') === 'false')!;
    fireEvent.click(wrongBtn);
    expect(screen.getByTestId('train-mystery-carriage')).toHaveAttribute('data-solved', 'false');
    expect(onEarnStar).not.toHaveBeenCalled();

    const solveOneTrain = () => {
      const correctBtn = screen
        .getAllByTestId(/^train-option-/)
        .find((el) => el.getAttribute('data-correct') === 'true')!;
      fireEvent.click(correctBtn);
      expect(screen.getByTestId('train-mystery-carriage')).toHaveAttribute('data-solved', 'true');
      act(() => {
        vi.advanceTimersByTime(1250);
      });
    };

    // Solve all 3 rounds of toddler difficulty
    solveOneTrain();
    expect(screen.getByText(/Chuyến tàu 2\/3/i)).toBeInTheDocument();
    expect(onEarnStar).not.toHaveBeenCalled();

    solveOneTrain();
    expect(screen.getByText(/Chuyến tàu 3\/3/i)).toBeInTheDocument();

    solveOneTrain();
    expect(onEarnStar).toHaveBeenCalledTimes(1);
    expect(onEarnStar).toHaveBeenCalledWith(
      expect.objectContaining({
        game: trainGame,
        starsEarned: 3,
        ageGroup: '2-4',
      })
    );
    expect(screen.getByText(/Đã nhận \+3 sao/i)).toBeInTheDocument();

    // Replay a fresh game and complete -> earns +3 stars again
    fireEvent.click(screen.getByRole('button', { name: /Chơi ván mới/i }));
    solveOneTrain();
    solveOneTrain();
    solveOneTrain();
    expect(onEarnStar).toHaveBeenCalledTimes(2);
  });
});
