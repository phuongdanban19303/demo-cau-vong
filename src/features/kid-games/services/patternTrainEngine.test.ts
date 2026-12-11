import { describe, expect, it } from 'vitest';
import type { PatternPassengerItem } from '../types/kidGame.types';
import {
  createPatternTrainRounds,
  getPatternTrainDifficulty,
  isPatternAnswerCorrect,
} from './patternTrainEngine';

const SAMPLE_PASSENGERS: PatternPassengerItem[] = [
  {
    id: 'bear',
    name: 'Bạn gấu bông',
    spokenWin: 'Bạn gấu lên tàu!',
    image: '/bear.png',
    carriageColor: '#fde68a',
  },
  {
    id: 'fox',
    name: 'Bạn cáo cam',
    spokenWin: 'Bạn cáo lên tàu!',
    image: '/fox.png',
    carriageColor: '#fed7aa',
  },
  {
    id: 'koala',
    name: 'Bạn gấu túi',
    spokenWin: 'Bạn gấu túi lên tàu!',
    image: '/koala.png',
    carriageColor: '#cbd5e1',
  },
  {
    id: 'penguin',
    name: 'Bạn cánh cụt',
    spokenWin: 'Bạn cánh cụt lên tàu!',
    image: '/penguin.png',
    carriageColor: '#bae6fd',
  },
  {
    id: 'frog',
    name: 'Bạn ếch xanh',
    spokenWin: 'Bạn ếch lên tàu!',
    image: '/frog.png',
    carriageColor: '#bbf7d0',
  },
  {
    id: 'owl',
    name: 'Bạn cú mèo',
    spokenWin: 'Bạn cú mèo lên tàu!',
    image: '/owl.png',
    carriageColor: '#e9d5ff',
  },
];

function createSeededRng(seed: number): () => number {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

describe('patternTrainEngine', () => {
  it('scales carriage length, rounds, and option count by child age group', () => {
    expect(getPatternTrainDifficulty(undefined).ageGroup).toBe('4-6');

    const toddler = getPatternTrainDifficulty('2-4');
    expect(toddler.totalRounds).toBe(3);
    expect(toddler.carriageCount).toBe(4);
    expect(toddler.optionCount).toBe(2);

    const preschool = getPatternTrainDifficulty('4-6');
    expect(preschool.totalRounds).toBe(3);
    expect(preschool.carriageCount).toBe(6);
    expect(preschool.optionCount).toBe(3);

    const school = getPatternTrainDifficulty('6-8');
    expect(school.totalRounds).toBe(4);
    expect(school.carriageCount).toBe(6);
    expect(school.optionCount).toBe(3);
  });

  it('generates valid logical pattern sequences with unique options containing the true answer', () => {
    for (const age of ['2-4', '4-6', '6-8'] as const) {
      const diff = getPatternTrainDifficulty(age);
      const rounds = createPatternTrainRounds(SAMPLE_PASSENGERS, age, createSeededRng(41));
      expect(rounds).toHaveLength(diff.totalRounds);

      for (const round of rounds) {
        expect(round.visibleCarriages).toHaveLength(diff.carriageCount - 1);
        expect(round.options).toHaveLength(diff.optionCount);

        const optionIds = new Set(round.options.map((o) => o.id));
        expect(optionIds.size).toBe(diff.optionCount);
        expect(optionIds.has(round.answer.id)).toBe(true);

        // Verify rule integrity on visibleCarriages + answer
        const fullIds = [...round.visibleCarriages.map((p) => p.id), round.answer.id];
        if (round.rule === 'ABAB') {
          expect(fullIds[0]).toBe(fullIds[2]);
          expect(fullIds[1]).toBe(fullIds[3]);
          expect(fullIds[0]).not.toBe(fullIds[1]);
        } else if (round.rule === 'AABAAB') {
          expect(fullIds[0]).toBe(fullIds[1]);
          expect(fullIds[0]).toBe(fullIds[3]);
          expect(fullIds[0]).toBe(fullIds[4]);
          expect(fullIds[2]).toBe(fullIds[5]);
        } else if (round.rule === 'ABCABC') {
          expect(fullIds[0]).toBe(fullIds[3]);
          expect(fullIds[1]).toBe(fullIds[4]);
          expect(fullIds[2]).toBe(fullIds[5]);
        } else if (round.rule === 'ABBABB') {
          expect(fullIds[0]).toBe(fullIds[3]);
          expect(fullIds[1]).toBe(fullIds[2]);
          expect(fullIds[1]).toBe(fullIds[4]);
          expect(fullIds[1]).toBe(fullIds[5]);
        } else if (round.rule === 'AABBAA') {
          expect(fullIds[0]).toBe(fullIds[1]);
          expect(fullIds[2]).toBe(fullIds[3]);
          expect(fullIds[0]).toBe(fullIds[4]);
          expect(fullIds[0]).toBe(fullIds[5]);
        }

        expect(isPatternAnswerCorrect(round, round.answer.id)).toBe(true);
        const wrong = round.options.find((o) => o.id !== round.answer.id)!;
        expect(isPatternAnswerCorrect(round, wrong.id)).toBe(false);
      }
    }
  });
});
