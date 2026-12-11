import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { getKidGameById, MAGIC_SORT_GAME_ID } from '../data/kidGames.data';
import type { MagicSortGameDefinition } from '../types/kidGame.types';
import { MagicSortGame } from './MagicSortGame';

function createDeterministicRng(seed = 67): () => number {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

describe('MagicSortGame — Game #4 (Giỏ phân loại 3D)', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  const sortGame = getKidGameById(MAGIC_SORT_GAME_ID) as MagicSortGameDefinition;

  it('scales baskets & total items by age group and switches unique boy/girl 3D worlds', () => {
    const { rerender } = render(
      <MagicSortGame
        game={sortGame}
        stars={0}
        ageGroup="2-4"
        childGender="boy"
        deckRng={createDeterministicRng(13)}
        onEarnStar={vi.fn()}
        onExit={vi.fn()}
      />
    );

    expect(screen.getByTestId('memory-stage-backdrop')).toHaveAttribute(
      'data-scene-world',
      'magic-sort-boy'
    );
    expect(screen.getAllByTestId(/^sort-basket-/)).toHaveLength(2);
    expect(screen.getByText(/Đã xếp 0\/4 món/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: '4–6 tuổi' }));
    expect(screen.getAllByTestId(/^sort-basket-/)).toHaveLength(2);
    expect(screen.getByText(/Đã xếp 0\/6 món/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: '6–8 tuổi' }));
    expect(screen.getAllByTestId(/^sort-basket-/)).toHaveLength(3);
    expect(screen.getByText(/Đã xếp 0\/9 món/i)).toBeInTheDocument();

    rerender(
      <MagicSortGame
        game={sortGame}
        stars={0}
        ageGroup="6-8"
        childGender="girl"
        deckRng={createDeterministicRng(13)}
        onEarnStar={vi.fn()}
        onExit={vi.fn()}
      />
    );
    expect(screen.getByTestId('memory-stage-backdrop')).toHaveAttribute(
      'data-scene-world',
      'magic-sort-girl'
    );
  });

  it('ignores wrong basket choice, awards +3 stars strictly once on sorting all items, and replays for another +3 stars', () => {
    vi.useFakeTimers();
    const onEarnStar = vi.fn();

    render(
      <MagicSortGame
        game={sortGame}
        stars={0}
        ageGroup="2-4"
        childGender="girl"
        deckRng={createDeterministicRng(37)}
        onEarnStar={onEarnStar}
        onExit={vi.fn()}
      />
    );

    // Pick wrong basket first -> item stays and awards 0 stars
    const activeItem = screen.getByTestId('sort-active-item');
    const correctCategory = activeItem.getAttribute('data-category-id')!;
    const wrongBasket = screen
      .getAllByTestId(/^sort-basket-/)
      .find((el) => el.getAttribute('data-basket-id') !== correctCategory)!;
    fireEvent.click(wrongBasket);
    expect(screen.getByText(/Đã xếp 0\/4 món/i)).toBeInTheDocument();
    expect(onEarnStar).not.toHaveBeenCalled();

    const solveAllFourItems = () => {
      for (let step = 0; step < 4; step += 1) {
        const currentCategory = screen
          .getByTestId('sort-active-item')
          .getAttribute('data-category-id')!;
        fireEvent.click(screen.getByTestId(`sort-basket-${currentCategory}`));
        act(() => {
          vi.advanceTimersByTime(520);
        });
      }
    };

    solveAllFourItems();
    expect(onEarnStar).toHaveBeenCalledTimes(1);
    expect(onEarnStar).toHaveBeenCalledWith(
      expect.objectContaining({
        game: sortGame,
        starsEarned: 3,
        ageGroup: '2-4',
      })
    );
    expect(screen.getByText(/Đã nhận \+3 sao/i)).toBeInTheDocument();

    // Replay fresh game and complete -> awards +3 stars again
    fireEvent.click(screen.getByRole('button', { name: /Chơi ván mới/i }));
    solveAllFourItems();
    expect(onEarnStar).toHaveBeenCalledTimes(2);
  });
});
