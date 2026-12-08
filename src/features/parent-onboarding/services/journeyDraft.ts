import {
  ADULT_SUPPORT_OPTIONS,
  COMMUNICATION_LEVEL_OPTIONS,
  VISUAL_SUPPORT_OPTIONS,
  getSelectedCommunicationLevels,
  isCapabilitiesStarted,
} from '@/features/assessment';
import type { ChildCapabilities, ChildProfile, ProblemId } from '@/types/care';
import type {
  ExternalAssessmentInfo,
  JourneyReadinessInput,
  ParentJourneyState,
  ParentStage,
  ProfileSection,
} from '@/types/parentJourney';
import { isSectionDataValid } from './journeyReadiness';

export type ProfileSectionStatus = 'not-started' | 'in-progress' | 'completed';

export function invalidateJourneySections(
  journey: ParentJourneyState,
  sections: ProfileSection[]
): ParentJourneyState {
  if (sections.length === 0) {
    return journey;
  }
  const toRemove = new Set(sections);
  const nextConfirmed = journey.confirmedSections.filter((s) => !toRemove.has(s));
  if (nextConfirmed.length === journey.confirmedSections.length) {
    return journey;
  }
  return {
    ...journey,
    confirmedSections: nextConfirmed,
  };
}

export function confirmJourneySection(
  journey: ParentJourneyState,
  section: ProfileSection
): ParentJourneyState {
  if (journey.confirmedSections.includes(section)) {
    return journey;
  }
  return {
    ...journey,
    confirmedSections: [...journey.confirmedSections, section],
  };
}

export function changeJourneyStage(
  input: JourneyReadinessInput,
  stage: ParentStage
): JourneyReadinessInput {
  return {
    ...input,
    journey: {
      ...invalidateJourneySections(input.journey, ['about']),
      stage,
    },
  };
}

export function updateProfileAboutDraft(
  input: JourneyReadinessInput,
  nextProfile: ChildProfile
): JourneyReadinessInput {
  return {
    journey: invalidateJourneySections(input.journey, ['about']),
    onboarding: {
      ...input.onboarding,
      profileDraft: nextProfile,
      updatedAt: new Date().toISOString(),
    },
  };
}

export function updateConcernsDraft(
  input: JourneyReadinessInput,
  concernIds: ProblemId[]
): JourneyReadinessInput {
  return {
    ...input,
    journey: {
      ...invalidateJourneySections(input.journey, ['concerns', 'goals']),
      concernIds: Array.from(new Set(concernIds)),
    },
  };
}

export function updateCapabilitiesDraft(
  input: JourneyReadinessInput,
  capabilities: ChildCapabilities
): JourneyReadinessInput {
  return {
    journey: invalidateJourneySections(input.journey, ['capabilities', 'goals']),
    onboarding: {
      ...input.onboarding,
      draftCapabilities: capabilities,
      updatedAt: new Date().toISOString(),
    },
  };
}

export function updateGoalsDraft(
  input: JourneyReadinessInput,
  goalIds: string[]
): JourneyReadinessInput {
  return {
    journey: invalidateJourneySections(input.journey, ['goals']),
    onboarding: {
      ...input.onboarding,
      draftSelectedGoalIds: Array.from(new Set(goalIds)),
      updatedAt: new Date().toISOString(),
    },
  };
}

export function updateExternalAssessmentDraft(
  input: JourneyReadinessInput,
  externalAssessment: ExternalAssessmentInfo | null
): JourneyReadinessInput {
  return {
    ...input,
    journey: {
      ...input.journey,
      externalAssessment,
    },
  };
}

export function getProfileSectionStatus(
  section: ProfileSection,
  input: JourneyReadinessInput,
  now: Date = new Date()
): ProfileSectionStatus {
  const { journey, onboarding } = input;
  if (journey.confirmedSections.includes(section) && isSectionDataValid(section, input, now)) {
    return 'completed';
  }

  switch (section) {
    case 'about': {
      const hasAny =
        journey.stage !== null ||
        onboarding.profileDraft.name.trim().length > 0 ||
        onboarding.profileDraft.birthYear !== undefined ||
        onboarding.profileDraft.birthMonth !== undefined;
      return hasAny ? 'in-progress' : 'not-started';
    }
    case 'concerns': {
      const hasObservations = Object.keys(onboarding.draftAnswers).length > 0;
      return journey.concernIds.length > 0 || hasObservations ? 'in-progress' : 'not-started';
    }
    case 'capabilities':
      return isCapabilitiesStarted(onboarding.draftCapabilities) ? 'in-progress' : 'not-started';
    case 'goals':
      return onboarding.draftSelectedGoalIds.length > 0 ||
        Boolean(journey.externalAssessment?.unmappedGoalNote?.trim())
        ? 'in-progress'
        : 'not-started';
  }
}

export function getCompanionSummaryFromCapabilities(
  capabilities: ChildCapabilities
): Array<{ label: string; value: string }> {
  const selectedLevels = getSelectedCommunicationLevels(capabilities);
  const commLabels = selectedLevels
    .map((lvl) => COMMUNICATION_LEVEL_OPTIONS.find((item) => item.value === lvl)?.label)
    .filter((label): label is string => Boolean(label));
  const comm = commLabels.length > 0 ? commLabels.join(' · ') : 'Chưa rõ';
  const visual =
    VISUAL_SUPPORT_OPTIONS.find((item) => item.value === capabilities.visualSupport)?.label ??
    'Chưa rõ';
  const adult =
    ADULT_SUPPORT_OPTIONS.find((item) => item.value === capabilities.adultSupport)?.label ??
    'Chưa rõ';

  return [
    { label: 'Cách giao tiếp', value: comm },
    { label: 'Hỗ trợ hình ảnh', value: visual },
    { label: 'Mức đồng hành', value: adult },
  ];
}
