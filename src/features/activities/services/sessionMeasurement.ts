import type { MeasurementSummary, SessionMeasurement } from '@/types/care';

export interface MeasurementValidationResult {
  valid: boolean;
  reason?: string;
}

export function isNonNegativeInteger(value: unknown): value is number {
  return (
    typeof value === 'number' && Number.isFinite(value) && Number.isInteger(value) && value >= 0
  );
}

function roundToOneDecimal(value: number): number {
  return Math.round(value * 10) / 10;
}

export function validateSessionMeasurement(
  measurement: SessionMeasurement
): MeasurementValidationResult {
  if (measurement.mode === 'counts') {
    if (
      !isNonNegativeInteger(measurement.independent) ||
      !isNonNegativeInteger(measurement.supported) ||
      !isNonNegativeInteger(measurement.notYet)
    ) {
      return {
        valid: false,
        reason: 'Số lượt tự làm, có hỗ trợ và chưa đạt phải là số nguyên không âm.',
      };
    }
    if (
      measurement.unobservedCount !== undefined &&
      !isNonNegativeInteger(measurement.unobservedCount)
    ) {
      return {
        valid: false,
        reason: 'Số lượt chưa quan sát phải là số nguyên không âm.',
      };
    }
    return { valid: true };
  }

  if (!Array.isArray(measurement.steps)) {
    return {
      valid: false,
      reason: 'Danh sách bước đo lường không hợp lệ.',
    };
  }
  return { valid: true };
}

function buildSummaryFromTotals(
  independentCount: number,
  supportedCount: number,
  notYetCount: number,
  unobservedCount: number,
  isPartial: boolean
): MeasurementSummary {
  const validCount = independentCount + supportedCount + notYetCount;
  if (validCount === 0) {
    return {
      validCount: 0,
      independentCount: 0,
      supportedCount: 0,
      notYetCount: 0,
      unobservedCount,
      independentRate: null,
      achievedWithSupportRate: null,
      isPartial,
      hasEnoughData: false,
    };
  }

  return {
    validCount,
    independentCount,
    supportedCount,
    notYetCount,
    unobservedCount,
    independentRate: roundToOneDecimal((independentCount / validCount) * 100),
    achievedWithSupportRate: roundToOneDecimal(
      ((independentCount + supportedCount) / validCount) * 100
    ),
    isPartial,
    hasEnoughData: true,
  };
}

export function calculateMeasurement(measurement: SessionMeasurement): MeasurementSummary {
  const check = validateSessionMeasurement(measurement);
  if (!check.valid) {
    throw new Error(check.reason ?? 'Dữ liệu đo lường không hợp lệ.');
  }

  if (measurement.mode === 'counts') {
    const unobserved = measurement.unobservedCount ?? 0;
    const isPartial = Boolean(measurement.stoppedEarly) || unobserved > 0;
    return buildSummaryFromTotals(
      measurement.independent,
      measurement.supported,
      measurement.notYet,
      unobserved,
      isPartial
    );
  }

  let independentCount = 0;
  let supportedCount = 0;
  let notYetCount = 0;
  let unobservedCount = 0;

  for (const step of measurement.steps) {
    if (step.status === 'independent') {
      independentCount += 1;
    } else if (step.status === 'supported') {
      supportedCount += 1;
    } else if (step.status === 'not-yet') {
      notYetCount += 1;
    } else {
      unobservedCount += 1;
    }
  }

  const isPartial = Boolean(measurement.stoppedEarly) || unobservedCount > 0;
  return buildSummaryFromTotals(
    independentCount,
    supportedCount,
    notYetCount,
    unobservedCount,
    isPartial
  );
}

export function aggregateMeasurements(measurements: SessionMeasurement[]): MeasurementSummary {
  let independentCount = 0;
  let supportedCount = 0;
  let notYetCount = 0;
  let unobservedCount = 0;
  let isPartial = false;

  for (const item of measurements) {
    const summary = calculateMeasurement(item);
    independentCount += summary.independentCount;
    supportedCount += summary.supportedCount;
    notYetCount += summary.notYetCount;
    unobservedCount += summary.unobservedCount;
    if (summary.isPartial) {
      isPartial = true;
    }
  }

  return buildSummaryFromTotals(
    independentCount,
    supportedCount,
    notYetCount,
    unobservedCount,
    isPartial
  );
}
