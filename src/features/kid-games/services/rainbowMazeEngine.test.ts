import { describe, expect, it } from 'vitest';
import {
  attemptMazeStep,
  createMazeLevelsForAge,
  findShortestMazePath,
  getMazeDifficulty,
  getNextMazeHintCoord,
  MAZE_LEVEL_POOLS,
} from './rainbowMazeEngine';

describe('rainbowMazeEngine', () => {
  it('scales grid size, key requirement, and toddler hint by child age group', () => {
    expect(getMazeDifficulty(undefined).ageGroup).toBe('4-6');

    const toddler = getMazeDifficulty('2-4');
    expect(toddler.gridSize).toBe(3);
    expect(toddler.totalLevels).toBe(2);
    expect(toddler.requiresKey).toBe(false);
    expect(toddler.showNextStepHint).toBe(true);

    const preschool = getMazeDifficulty('4-6');
    expect(preschool.gridSize).toBe(4);
    expect(preschool.totalLevels).toBe(2);
    expect(preschool.requiresKey).toBe(false);
    expect(preschool.showNextStepHint).toBe(false);

    const school = getMazeDifficulty('6-8');
    expect(school.gridSize).toBe(5);
    expect(school.totalLevels).toBe(2);
    expect(school.requiresKey).toBe(true);
    expect(school.showNextStepHint).toBe(false);
  });

  it('guarantees every single maze blueprint in all 3 age pools is BFS-solvable', () => {
    for (const age of ['2-4', '4-6', '6-8'] as const) {
      const pool = MAZE_LEVEL_POOLS[age];
      expect(pool.length).toBeGreaterThanOrEqual(2);

      for (const level of pool) {
        if (level.keyPos) {
          const toKey = findShortestMazePath(level, level.start, level.keyPos);
          expect(toKey).not.toBeNull();
          expect(toKey!.length).toBeGreaterThan(1);

          const keyToGoal = findShortestMazePath(level, level.keyPos, level.goal);
          expect(keyToGoal).not.toBeNull();
          expect(keyToGoal!.length).toBeGreaterThan(1);
        } else {
          const toGoal = findShortestMazePath(level, level.start, level.goal);
          expect(toGoal).not.toBeNull();
          expect(toGoal!.length).toBeGreaterThan(1);
        }
      }
    }
  });

  it('blocks obstacles & out-of-bounds steps, requires key on 6-8, and computes toddler next hint', () => {
    const [toddlerLevel] = createMazeLevelsForAge('2-4');
    const hint = getNextMazeHintCoord(toddlerLevel!, toddlerLevel!.start, false);
    expect(hint).not.toBeNull();

    // Stepping off top edge from (0,0) is blocked
    const oob = attemptMazeStep(toddlerLevel!, { row: 0, col: 0 }, 'up', false);
    expect(oob.status).toBe('blocked');

    // Stepping into obstacle is blocked
    const firstObstacle = toddlerLevel!.obstacles[0]!;
    const neighborOfObs =
      firstObstacle.col > 0
        ? { from: { row: firstObstacle.row, col: firstObstacle.col - 1 }, dir: 'right' as const }
        : { from: { row: firstObstacle.row, col: firstObstacle.col + 1 }, dir: 'left' as const };
    const hitObs = attemptMazeStep(toddlerLevel!, neighborOfObs.from, neighborOfObs.dir, false);
    expect(hitObs.status).toBe('blocked');

    // On 6-8 level, reaching goal without key returns 'needs-key', and with key returns 'won'
    const [schoolLevel] = createMazeLevelsForAge('6-8');
    const pathToGoal = findShortestMazePath(schoolLevel!, schoolLevel!.start, schoolLevel!.goal)!;
    const beforeGoal = pathToGoal[pathToGoal.length - 2]!;
    const dirToGoal =
      schoolLevel!.goal.row > beforeGoal.row
        ? 'down'
        : schoolLevel!.goal.row < beforeGoal.row
          ? 'up'
          : schoolLevel!.goal.col > beforeGoal.col
            ? 'right'
            : 'left';

    const lockedAttempt = attemptMazeStep(schoolLevel!, beforeGoal, dirToGoal, false);
    expect(lockedAttempt.status).toBe('needs-key');

    const unlockedAttempt = attemptMazeStep(schoolLevel!, beforeGoal, dirToGoal, true);
    expect(unlockedAttempt.status).toBe('won');
  });
});
