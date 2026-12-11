import type { ChildAgeGroup } from '@/types/care';
import type {
  MazeCoord,
  MazeDifficultyConfig,
  MazeDirection,
  MazeLevelBlueprint,
} from '../types/kidGame.types';
import { resolveMemoryAgeGroup, shuffleItems } from './memoryFlipEngine';

export const MAZE_DIFFICULTY_BY_AGE: Record<ChildAgeGroup, MazeDifficultyConfig> = {
  '2-4': {
    ageGroup: '2-4',
    label: '2–4 tuổi',
    badge: 'Dễ · Lưới 3×3',
    gridSize: 3,
    totalLevels: 2,
    requiresKey: false,
    showNextStepHint: true,
  },
  '4-6': {
    ageGroup: '4-6',
    label: '4–6 tuổi',
    badge: 'Vừa · Lưới 4×4',
    gridSize: 4,
    totalLevels: 2,
    requiresKey: false,
    showNextStepHint: false,
  },
  '6-8': {
    ageGroup: '6-8',
    label: '6–8 tuổi',
    badge: 'Thử thách · 5×5 + Khóa',
    gridSize: 5,
    totalLevels: 2,
    requiresKey: true,
    showNextStepHint: false,
  },
};

export const MAZE_LEVEL_POOLS: Record<ChildAgeGroup, readonly MazeLevelBlueprint[]> = {
  '2-4': [
    {
      id: 'maze-3x3-a',
      size: 3,
      start: { row: 0, col: 0 },
      goal: { row: 2, col: 2 },
      obstacles: [
        { row: 0, col: 2 },
        { row: 1, col: 0 },
      ],
    },
    {
      id: 'maze-3x3-b',
      size: 3,
      start: { row: 2, col: 0 },
      goal: { row: 0, col: 2 },
      obstacles: [
        { row: 1, col: 0 },
        { row: 2, col: 2 },
      ],
    },
    {
      id: 'maze-3x3-c',
      size: 3,
      start: { row: 0, col: 2 },
      goal: { row: 2, col: 0 },
      obstacles: [
        { row: 0, col: 0 },
        { row: 1, col: 2 },
      ],
    },
  ],
  '4-6': [
    {
      id: 'maze-4x4-a',
      size: 4,
      start: { row: 0, col: 0 },
      goal: { row: 3, col: 3 },
      obstacles: [
        { row: 0, col: 2 },
        { row: 1, col: 1 },
        { row: 2, col: 2 },
        { row: 3, col: 0 },
      ],
    },
    {
      id: 'maze-4x4-b',
      size: 4,
      start: { row: 3, col: 0 },
      goal: { row: 0, col: 3 },
      obstacles: [
        { row: 2, col: 0 },
        { row: 1, col: 2 },
        { row: 2, col: 2 },
        { row: 0, col: 1 },
      ],
    },
    {
      id: 'maze-4x4-c',
      size: 4,
      start: { row: 0, col: 3 },
      goal: { row: 3, col: 0 },
      obstacles: [
        { row: 0, col: 1 },
        { row: 1, col: 2 },
        { row: 2, col: 1 },
        { row: 3, col: 3 },
      ],
    },
  ],
  '6-8': [
    {
      id: 'maze-5x5-a',
      size: 5,
      start: { row: 0, col: 0 },
      keyPos: { row: 4, col: 1 },
      goal: { row: 0, col: 4 },
      obstacles: [
        { row: 0, col: 2 },
        { row: 1, col: 1 },
        { row: 1, col: 3 },
        { row: 2, col: 2 },
        { row: 3, col: 0 },
        { row: 3, col: 3 },
      ],
    },
    {
      id: 'maze-5x5-b',
      size: 5,
      start: { row: 4, col: 0 },
      keyPos: { row: 0, col: 2 },
      goal: { row: 4, col: 4 },
      obstacles: [
        { row: 3, col: 1 },
        { row: 2, col: 1 },
        { row: 1, col: 3 },
        { row: 2, col: 3 },
        { row: 3, col: 3 },
        { row: 0, col: 0 },
      ],
    },
    {
      id: 'maze-5x5-c',
      size: 5,
      start: { row: 0, col: 4 },
      keyPos: { row: 4, col: 3 },
      goal: { row: 4, col: 0 },
      obstacles: [
        { row: 1, col: 0 },
        { row: 1, col: 2 },
        { row: 2, col: 1 },
        { row: 2, col: 3 },
        { row: 3, col: 2 },
        { row: 0, col: 1 },
      ],
    },
  ],
};

export type MazeStepResult =
  | { status: 'blocked'; nextPos: MazeCoord }
  | { status: 'moved'; nextPos: MazeCoord }
  | { status: 'collected-key'; nextPos: MazeCoord }
  | { status: 'needs-key'; nextPos: MazeCoord }
  | { status: 'won'; nextPos: MazeCoord };

export function coordKey(c: MazeCoord): string {
  return `${c.row},${c.col}`;
}

export function coordsEqual(a: MazeCoord, b: MazeCoord): boolean {
  return a.row === b.row && a.col === b.col;
}

export function getMazeDifficulty(ageGroup?: ChildAgeGroup): MazeDifficultyConfig {
  return MAZE_DIFFICULTY_BY_AGE[resolveMemoryAgeGroup(ageGroup)];
}

export function createMazeLevelsForAge(
  ageGroup?: ChildAgeGroup,
  rng: () => number = Math.random
): MazeLevelBlueprint[] {
  const diff = getMazeDifficulty(ageGroup);
  return shuffleItems(MAZE_LEVEL_POOLS[diff.ageGroup], rng).slice(0, diff.totalLevels);
}

export function getDirectionBetweenAdjacent(from: MazeCoord, to: MazeCoord): MazeDirection | null {
  const dr = to.row - from.row;
  const dc = to.col - from.col;
  if (Math.abs(dr) + Math.abs(dc) !== 1) {
    return null;
  }
  if (dr === -1) return 'up';
  if (dr === 1) return 'down';
  if (dc === -1) return 'left';
  return 'right';
}

function stepCoord(from: MazeCoord, dir: MazeDirection): MazeCoord {
  switch (dir) {
    case 'up':
      return { row: from.row - 1, col: from.col };
    case 'down':
      return { row: from.row + 1, col: from.col };
    case 'left':
      return { row: from.row, col: from.col - 1 };
    case 'right':
      return { row: from.row, col: from.col + 1 };
  }
}

export function isObstacleCoord(level: MazeLevelBlueprint, coord: MazeCoord): boolean {
  return level.obstacles.some((obs) => coordsEqual(obs, coord));
}

export function attemptMazeStep(
  level: MazeLevelBlueprint,
  currentPos: MazeCoord,
  direction: MazeDirection,
  hasKey: boolean
): MazeStepResult {
  const candidate = stepCoord(currentPos, direction);
  if (
    candidate.row < 0 ||
    candidate.row >= level.size ||
    candidate.col < 0 ||
    candidate.col >= level.size ||
    isObstacleCoord(level, candidate)
  ) {
    return { status: 'blocked', nextPos: currentPos };
  }

  if (coordsEqual(candidate, level.goal)) {
    if (level.keyPos && !hasKey) {
      return { status: 'needs-key', nextPos: currentPos };
    }
    return { status: 'won', nextPos: candidate };
  }

  if (level.keyPos && !hasKey && coordsEqual(candidate, level.keyPos)) {
    return { status: 'collected-key', nextPos: candidate };
  }

  return { status: 'moved', nextPos: candidate };
}

export function findShortestMazePath(
  level: MazeLevelBlueprint,
  from: MazeCoord,
  to: MazeCoord
): MazeCoord[] | null {
  const queue: MazeCoord[][] = [[from]];
  const visited = new Set<string>([coordKey(from)]);
  const dirs: readonly MazeDirection[] = ['up', 'right', 'down', 'left'];

  while (queue.length > 0) {
    const path = queue.shift()!;
    const head = path[path.length - 1]!;
    if (coordsEqual(head, to)) {
      return path;
    }

    for (const dir of dirs) {
      const next = stepCoord(head, dir);
      const key = coordKey(next);
      if (
        next.row < 0 ||
        next.row >= level.size ||
        next.col < 0 ||
        next.col >= level.size ||
        visited.has(key) ||
        isObstacleCoord(level, next)
      ) {
        continue;
      }
      visited.add(key);
      queue.push([...path, next]);
    }
  }

  return null;
}

export function getNextMazeHintCoord(
  level: MazeLevelBlueprint,
  currentPos: MazeCoord,
  hasKey: boolean
): MazeCoord | null {
  const target = level.keyPos && !hasKey ? level.keyPos : level.goal;
  const path = findShortestMazePath(level, currentPos, target);
  if (!path || path.length < 2) {
    return null;
  }
  return path[1]!;
}
