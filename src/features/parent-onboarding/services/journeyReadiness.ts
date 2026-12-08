import { calculateChildAgeFromBirthDate } from '@/features/auth';
import {
  GOAL_DEFINITIONS,
  getGoalDefinitionById,
  getSelectedCommunicationLevels,
} from '@/features/assessment';
import type {
  ChildCapabilities,
  GoalDefinition,
  ProblemId,
  SlotTimeWindow,
  TimeSlot,
} from '@/types/care';
import type {
  JourneyReadiness,
  JourneyReadinessInput,
  ParentJourneyState,
  ProfileSection,
} from '@/types/parentJourney';

export const PROFILE_SECTION_ORDER: readonly ProfileSection[] = [
  'about',
  'concerns',
  'capabilities',
  'goals',
];

const CLOCK_PATTERN = /^([01]\d|2[0-3]):([0-5]\d)$/;

export function createParentJourneyState(): ParentJourneyState {
  return {
    version: 1,
    stage: null,
    concernIds: [],
    confirmedSections: [],
    externalAssessment: null,
    activatedAt: null,
    legacyActivated: false,
    prompt: {
      snoozedUntil: null,
      disabled: false,
    },
  };
}

export function isValidBirthYear(birthYear: unknown, now: Date = new Date()): boolean {
  if (typeof birthYear !== 'number' || !Number.isInteger(birthYear)) {
    return false;
  }
  const currentYear = now.getFullYear();
  return birthYear >= 1900 && birthYear <= currentYear;
}

export function parseClockMinutes(value: string | undefined): number | null {
  if (!value || typeof value !== 'string') {
    return null;
  }
  const match = CLOCK_PATTERN.exec(value.trim());
  if (!match) {
    return null;
  }
  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  return hours * 60 + minutes;
}

export interface AvailabilityValidationResult {
  valid: boolean;
  error?: string;
  fieldErrors: Partial<Record<TimeSlot, string>>;
}

export function validateSlotTimeWindows(
  preferredSlots: TimeSlot[],
  slotTimeWindows?: Partial<Record<TimeSlot, SlotTimeWindow>>
): AvailabilityValidationResult {
  const fieldErrors: Partial<Record<TimeSlot, string>> = {};
  if (preferredSlots.length === 0) {
    return {
      valid: false,
      error: 'Hãy chọn ít nhất một khung giờ đồng hành.',
      fieldErrors,
    };
  }

  const parsedRanges: Array<{ slot: TimeSlot; start: number; end: number }> = [];
  for (const slot of preferredSlots) {
    const win = slotTimeWindows?.[slot];
    const startMin = parseClockMinutes(win?.start);
    const endMin = parseClockMinutes(win?.end);
    if (startMin === null || endMin === null) {
      fieldErrors[slot] = 'Nhập giờ bắt đầu và kết thúc theo định dạng HH:mm.';
      continue;
    }
    if (startMin >= endMin) {
      fieldErrors[slot] = 'Giờ bắt đầu phải trước giờ kết thúc trong cùng ngày.';
      continue;
    }
    parsedRanges.push({ slot, start: startMin, end: endMin });
  }

  for (let i = 0; i < parsedRanges.length; i += 1) {
    for (let j = i + 1; j < parsedRanges.length; j += 1) {
      const a = parsedRanges[i]!;
      const b = parsedRanges[j]!;
      if (a.start < b.end && b.start < a.end) {
        const msg = 'Khung giờ đang trùng hoặc chồng lên khoảng khác.';
        fieldErrors[a.slot] = msg;
        fieldErrors[b.slot] = msg;
      }
    }
  }

  const hasErrors = Object.keys(fieldErrors).length > 0;
  return {
    valid: !hasErrors,
    error: hasErrors ? 'Kiểm tra lại các khung giờ đã chọn.' : undefined,
    fieldErrors,
  };
}

export function areCapabilitiesComplete(capabilities: ChildCapabilities): boolean {
  return (
    getSelectedCommunicationLevels(capabilities).length > 0 &&
    capabilities.visualSupport !== 'unknown' &&
    capabilities.adultSupport !== 'unknown'
  );
}

export function getAvailableSkillGoalsForConcerns(concernIds: ProblemId[]): GoalDefinition[] {
  if (concernIds.length === 0) {
    return [];
  }
  const concernSet = new Set(concernIds);
  return GOAL_DEFINITIONS.filter(
    (goal) => goal.category === 'skill' && concernSet.has(goal.problemId)
  );
}

export function hasOnlyReferenceConcerns(concernIds: ProblemId[]): boolean {
  return concernIds.length > 0 && getAvailableSkillGoalsForConcerns(concernIds).length === 0;
}

export function getInvalidDraftGoalIds(
  draftSelectedGoalIds: string[],
  concernIds: ProblemId[]
): string[] {
  const concernSet = new Set(concernIds);
  return draftSelectedGoalIds.filter((goalId) => {
    const goal = getGoalDefinitionById(goalId);
    return !goal || goal.category !== 'skill' || !concernSet.has(goal.problemId);
  });
}

export function validateGoalsSelection(
  draftSelectedGoalIds: string[],
  concernIds: ProblemId[]
): { valid: boolean; error?: string } {
  const uniqueGoalIds = Array.from(new Set(draftSelectedGoalIds));
  if (uniqueGoalIds.length === 0 || uniqueGoalIds.length > 2) {
    return {
      valid: false,
      error: 'Hãy chọn từ 1 đến 2 mục tiêu kỹ năng phù hợp trong danh mục.',
    };
  }
  const invalidIds = getInvalidDraftGoalIds(uniqueGoalIds, concernIds);
  if (invalidIds.length > 0) {
    return {
      valid: false,
      error: 'Có mục tiêu chưa thuộc nhu cầu đã chọn hoặc không phải mục tiêu kỹ năng.',
    };
  }
  return { valid: true };
}

export function isSectionDataValid(
  section: ProfileSection,
  input: JourneyReadinessInput,
  now: Date = new Date()
): boolean {
  const { journey, onboarding } = input;
  switch (section) {
    case 'about': {
      const hasValidBirthDate = Boolean(
        onboarding.profileDraft.birthDate &&
        calculateChildAgeFromBirthDate(onboarding.profileDraft.birthDate, now).valid
      );
      return (
        journey.stage !== null &&
        (hasValidBirthDate || isValidBirthYear(onboarding.profileDraft.birthYear, now))
      );
    }
    case 'concerns':
      return journey.concernIds.length > 0;
    case 'capabilities':
      return areCapabilitiesComplete(onboarding.draftCapabilities);
    case 'goals':
      return validateGoalsSelection(onboarding.draftSelectedGoalIds, journey.concernIds).valid;
  }
}

export function getJourneyReadiness(
  input: JourneyReadinessInput,
  now: Date = new Date()
): JourneyReadiness {
  const { journey } = input;
  const confirmedSet = new Set(journey.confirmedSections);
  const missingSections = PROFILE_SECTION_ORDER.filter(
    (section) => !confirmedSet.has(section) || !isSectionDataValid(section, input, now)
  );

  return {
    canSuggestMaterials: journey.concernIds.length > 0,
    canPreviewPlan: missingSections.length === 0,
    missingSections,
  };
}
