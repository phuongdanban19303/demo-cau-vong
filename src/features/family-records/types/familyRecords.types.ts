export type AbcPhysicalObservation = 'pain' | 'tired' | 'sleep-deprived';

export interface AbcIncidentRecord {
  id: string;
  occurredAt: string;
  loggedAt: string;
  context: string;
  antecedent: string;
  behavior: string;
  consequence: string;
  adultResponse: string;
  observations: AbcPhysicalObservation[];
  familyHypothesis?: string;
  childAskedHelpSuccess?: boolean;
  linkedVocalNoteId?: string;
}

export type VocalNoteKind = 'sound' | 'repeated-phrase';

export type CaregiverVocalTag = 'happy' | 'self-regulating' | 'communicating' | 'unclear';

export type ChildReactionOutcome = 'accepted' | 'refused' | 'unclear';

export interface VocalNoteRecord {
  id: string;
  occurredAt: string;
  loggedAt: string;
  kind: VocalNoteKind;
  utteranceOrSound: string;
  repeatedSource?: string;
  context: string;
  expressionOrGesture: string;
  adultResponse: string;
  aftermath: string;
  caregiverTag: CaregiverVocalTag;
  childReaction?: ChildReactionOutcome;
  linkedAbcIncidentId?: string;
  audioDataUrl?: string;
  audioDurationSeconds?: number;
}

export type ProfilePromotionSection =
  'interests' | 'communication' | 'triggers' | 'helpful' | 'avoid';

export interface ProfilePromotionDraft {
  sourceType: 'abc' | 'vocal';
  sourceId: string;
  targetSection: ProfilePromotionSection;
  text: string;
  shareWithGrandparents: boolean;
}

export type DailyCheckInCategory = 'food' | 'sleep' | 'bowel' | 'mood';

export interface DailyCheckIn {
  id: string;
  category: DailyCheckInCategory;
  observation: string;
  note: string;
  recordedAt: string;
}
