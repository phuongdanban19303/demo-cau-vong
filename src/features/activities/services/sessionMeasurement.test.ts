import { describe, expect, it } from 'vitest';
import {
  aggregateMeasurements,
  calculateMeasurement,
  validateSessionMeasurement,
} from './sessionMeasurement';
import type { SessionMeasurement } from '@/types/care';

describe('sessionMeasurement', () => {
  it('computes 60% independent and 90% achieved with support for 6/3/1 counts', () => {
    const measurement: SessionMeasurement = {
      mode: 'counts',
      unitLabel: 'lượt',
      independent: 6,
      supported: 3,
      notYet: 1,
      source: 'parent-confirmed',
    };

    const summary = calculateMeasurement(measurement);

    expect(summary.validCount).toBe(10);
    expect(summary.independentCount).toBe(6);
    expect(summary.supportedCount).toBe(3);
    expect(summary.notYetCount).toBe(1);
    expect(summary.independentRate).toBe(60);
    expect(summary.achievedWithSupportRate).toBe(90);
    expect(summary.hasEnoughData).toBe(true);
    expect(summary.isPartial).toBe(false);
  });

  it('returns null rates when N = 0 instead of 0%', () => {
    const zeroCounts: SessionMeasurement = {
      mode: 'counts',
      unitLabel: 'lượt',
      independent: 0,
      supported: 0,
      notYet: 0,
      unobservedCount: 2,
      source: 'parent-confirmed',
    };

    const summary = calculateMeasurement(zeroCounts);

    expect(summary.validCount).toBe(0);
    expect(summary.unobservedCount).toBe(2);
    expect(summary.independentRate).toBeNull();
    expect(summary.achievedWithSupportRate).toBeNull();
    expect(summary.hasEnoughData).toBe(false);
  });

  it('excludes unobserved steps from denominator and does not count them as failures', () => {
    const stepsMeasurement: SessionMeasurement = {
      mode: 'steps',
      unitLabel: 'bước',
      stoppedEarly: true,
      source: 'parent-confirmed',
      steps: [
        { id: 'takeoff', label: 'Tháo giày', status: 'independent' },
        { id: 'pair', label: 'Xếp thành đôi', status: 'supported' },
        { id: 'rack', label: 'Đặt lên kệ', status: 'unobserved' },
      ],
    };

    const summary = calculateMeasurement(stepsMeasurement);

    expect(summary.validCount).toBe(2);
    expect(summary.independentCount).toBe(1);
    expect(summary.supportedCount).toBe(1);
    expect(summary.notYetCount).toBe(0);
    expect(summary.unobservedCount).toBe(1);
    expect(summary.independentRate).toBe(50);
    expect(summary.achievedWithSupportRate).toBe(100);
    expect(summary.isPartial).toBe(true);
  });

  it('rejects NaN, decimals, and negative integers in counts', () => {
    const invalidInputs: SessionMeasurement[] = [
      {
        mode: 'counts',
        unitLabel: 'lượt',
        independent: Number.NaN,
        supported: 1,
        notYet: 0,
        source: 'parent-confirmed',
      },
      {
        mode: 'counts',
        unitLabel: 'lượt',
        independent: 1.5,
        supported: 1,
        notYet: 0,
        source: 'parent-confirmed',
      },
      {
        mode: 'counts',
        unitLabel: 'lượt',
        independent: 2,
        supported: -1,
        notYet: 0,
        source: 'parent-confirmed',
      },
    ];

    for (const item of invalidInputs) {
      expect(validateSessionMeasurement(item).valid).toBe(false);
      expect(() => calculateMeasurement(item)).toThrow();
    }
  });

  it('aggregates numerator/denominator across sessions (1/2 and 9/10 -> 10/12, not average of 50% and 90%)', () => {
    const sessionOne: SessionMeasurement = {
      mode: 'counts',
      unitLabel: 'lượt',
      independent: 1,
      supported: 0,
      notYet: 1,
      source: 'parent-confirmed',
    };
    const sessionTwo: SessionMeasurement = {
      mode: 'counts',
      unitLabel: 'lượt',
      independent: 9,
      supported: 0,
      notYet: 1,
      source: 'parent-confirmed',
    };

    const combined = aggregateMeasurements([sessionOne, sessionTwo]);

    expect(combined.independentCount).toBe(10);
    expect(combined.validCount).toBe(12);
    expect(combined.independentRate).toBe(83.3);
    expect(combined.achievedWithSupportRate).toBe(83.3);
  });
});
