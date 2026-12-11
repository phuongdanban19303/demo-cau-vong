import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { getKidGameById, RAINBOW_MAZE_GAME_ID } from '../data/kidGames.data';
import { findShortestMazePath, MAZE_LEVEL_POOLS } from '../services/rainbowMazeEngine';
import type { MazeCoord, RainbowMazeGameDefinition } from '../types/kidGame.types';
import { RainbowMazeGame } from './RainbowMazeGame';

function createDeterministicRng(seed = 83): () => number {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function findBlueprintById(id: string) {
  for (const pool of Object.values(MAZE_LEVEL_POOLS)) {
    const found = pool.find((lvl) => lvl.id === id);
    if (found) return found;
  }
  throw new Error(`Maze blueprint ${id} not found`);
}

function walkPathByClickingCells(path: readonly MazeCoord[]) {
  for (let i = 1; i < path.length; i += 1) {
    const step = path[i]!;
    fireEvent.click(screen.getByTestId(`maze-cell-${step.row}-${step.col}`));
  }
}

describe('RainbowMazeGame — Mê cung cầu vồng 3D', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  const mazeGame = getKidGameById(RAINBOW_MAZE_GAME_ID) as RainbowMazeGameDefinition;

  it('scales grid size (3x3, 4x4, 5x5) and switches unique boy/girl 3D worlds and explorers', () => {
    const { rerender } = render(
      <RainbowMazeGame
        game={mazeGame}
        stars={0}
        ageGroup="2-4"
        childGender="boy"
        deckRng={createDeterministicRng(11)}
        onEarnStar={vi.fn()}
        onExit={vi.fn()}
      />
    );

    expect(screen.getByTestId('memory-stage-backdrop')).toHaveAttribute(
      'data-scene-world',
      'rainbow-maze-boy'
    );
    expect(screen.getAllByTestId(/^maze-cell-/)).toHaveLength(9);

    fireEvent.click(screen.getByRole('button', { name: '4–6 tuổi' }));
    expect(screen.getAllByTestId(/^maze-cell-/)).toHaveLength(16);

    fireEvent.click(screen.getByRole('button', { name: '6–8 tuổi' }));
    expect(screen.getAllByTestId(/^maze-cell-/)).toHaveLength(25);
    expect(screen.getByText(/Ghé nhặt Chìa khóa Sao/i)).toBeInTheDocument();

    rerender(
      <RainbowMazeGame
        game={mazeGame}
        stars={0}
        ageGroup="6-8"
        childGender="girl"
        deckRng={createDeterministicRng(11)}
        onEarnStar={vi.fn()}
        onExit={vi.fn()}
      />
    );
    expect(screen.getByTestId('memory-stage-backdrop')).toHaveAttribute(
      'data-scene-world',
      'rainbow-maze-girl'
    );
  });

  it('completes both 3x3 maze levels via adjacent cell clicks to award +3 stars strictly once, and requires key on 6-8', () => {
    vi.useFakeTimers();
    const onEarnStar = vi.fn();

    render(
      <RainbowMazeGame
        game={mazeGame}
        stars={0}
        ageGroup="2-4"
        childGender="boy"
        deckRng={createDeterministicRng(29)}
        onEarnStar={onEarnStar}
        onExit={vi.fn()}
      />
    );

    const solveCurrentMaze = () => {
      const stage = screen.getByTestId('rainbow-maze-stage');
      const levelId = stage.getAttribute('data-level-id')!;
      const blueprint = findBlueprintById(levelId);
      if (blueprint.keyPos) {
        const toKey = findShortestMazePath(blueprint, blueprint.start, blueprint.keyPos)!;
        walkPathByClickingCells(toKey);
        expect(screen.getByTestId('rainbow-maze-stage')).toHaveAttribute('data-has-key', 'true');
        const toGoal = findShortestMazePath(blueprint, blueprint.keyPos, blueprint.goal)!;
        walkPathByClickingCells(toGoal);
      } else {
        const toGoal = findShortestMazePath(blueprint, blueprint.start, blueprint.goal)!;
        walkPathByClickingCells(toGoal);
      }
      act(() => {
        vi.advanceTimersByTime(950);
      });
    };

    // Solve Level 1 -> moves to Level 2 without awarding stars yet
    solveCurrentMaze();
    expect(onEarnStar).not.toHaveBeenCalled();
    expect(screen.getByText(/Màn 2\/2/i)).toBeInTheDocument();

    // Solve Level 2 -> awards +3 stars strictly once
    solveCurrentMaze();
    expect(onEarnStar).toHaveBeenCalledTimes(1);
    expect(onEarnStar).toHaveBeenCalledWith(
      expect.objectContaining({
        game: mazeGame,
        starsEarned: 3,
        ageGroup: '2-4',
      })
    );
    expect(screen.getByText(/Đã nhận \+3 sao/i)).toBeInTheDocument();

    // Switch to 6-8 (requires key) and solve both 5x5 levels -> awards +3 stars again
    fireEvent.click(screen.getByRole('button', { name: '6–8 tuổi' }));
    solveCurrentMaze();
    solveCurrentMaze();
    expect(onEarnStar).toHaveBeenCalledTimes(2);
  });
});
