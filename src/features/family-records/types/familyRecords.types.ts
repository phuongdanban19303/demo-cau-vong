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

export type DailyCheckInCategory = 'food' | 'sleep' | 'urination' | 'bowel' | 'mood';

export type MealType = 'breakfast' | 'lunch' | 'dinner' | 'snack';

export type MealAmount =
  | 'zero'
  | 'up_to_quarter'
  | 'about_half'
  | 'about_three_quarters'
  | 'nearly_all'
  | 'all'
  | 'unknown';

export type MealFeedingSupport = 'independent' | 'assisted' | 'fed' | 'other';

export type MealLocation = 'home' | 'school' | 'other';

export interface MealCheckInPayload {
  mealType: MealType;
  amount: MealAmount;
  feedingSupport?: MealFeedingSupport;
  feedingSupportOther?: string;
  foodsEaten?: string;
  foodsLeft?: string;
  hadExtra?: boolean;
  location?: MealLocation;
  locationOther?: string;
  ageYearsAtRecord?: number;
}

export type SleepRecordType = 'night' | 'nap' | 'daily_total';
export type SleepQuality = 'easy' | 'hard_to_fall_asleep' | 'night_waking' | 'unknown';
export type SleepSupport = 'independent' | 'adult_support' | 'routine_cue' | 'other';
export type SleepDaytimeState = 'alert' | 'daytime_sleepy' | 'tired' | 'other';

export interface SleepCheckInPayload {
  recordType: SleepRecordType;
  quality?: SleepQuality;
  durationMinutes?: number;
  durationUnknown?: boolean;
  sleepStartTime?: string;
  wakeEndTime?: string;
  sleepSupport?: SleepSupport;
  sleepSupportOther?: string;
  location?: MealLocation;
  locationOther?: string;
  daytimeState?: SleepDaytimeState;
  daytimeStateOther?: string;
  ageYearsAtRecord?: number;
}

export type UrinationStatus = 'urinated' | 'not_urinated' | 'unknown';
export type UrinationKnowSource =
  'observed_urinating' | 'wet_diaper' | 'child_told' | 'caregiver_reported' | 'other';
export type UrinationMethod = 'diaper' | 'potty' | 'toilet' | 'other';
export type UrinationSupport = 'self_initiated' | 'prompted' | 'assisted' | 'other';

export interface UrinationCheckInPayload {
  status: UrinationStatus;
  observedDurationMinutes?: number;
  knowSource?: UrinationKnowSource;
  knowSourceOther?: string;
  observedTime?: string;
  method?: UrinationMethod;
  methodOther?: string;
  support?: UrinationSupport;
  supportOther?: string;
  wetClothes?: boolean;
  location?: MealLocation;
  locationOther?: string;
  ageYearsAtRecord?: number;
}

export type MoodEmotion = 'happy' | 'calm' | 'sad' | 'anxious' | 'upset' | 'unknown';
export type MoodSource = 'child_expressed' | 'adult_observed' | 'unknown' | 'other';
export type MoodContextLocation = 'home' | 'school' | 'peers' | 'other';

export interface MoodCheckInPayload {
  emotion: MoodEmotion;
  source?: MoodSource;
  sourceOther?: string;
  situation?: string;
  childSignal?: string;
  calmingHelp?: string;
  context?: MoodContextLocation;
  contextOther?: string;
  ageYearsAtRecord?: number;
}

export interface DailyCheckIn {
  id: string;
  category: DailyCheckInCategory;
  observation: string;
  note: string;
  recordedAt: string;
  meal?: MealCheckInPayload;
  sleep?: SleepCheckInPayload;
  urination?: UrinationCheckInPayload;
  mood?: MoodCheckInPayload;
}

export interface MealSummary {
  mealType: MealType;
  totalCount: number;
  knownCount: number;
  unknownCount: number;
  amountCounts: Record<Exclude<MealAmount, 'unknown'>, number>;
}

export interface SleepSummary {
  nightCount: number;
  napCount: number;
  qualityCounts: Record<SleepQuality, number>;
  knownWithAgeDays: number;
  inRangeDays: number;
  unknownTotalDays: number;
  daysWithoutDailyTotal: string[];
}

export interface UrinationSummary {
  urinatedCount: number;
  notUrinatedCount: number;
  unknownCount: number;
}

export interface MoodSummary {
  emotionCounts: Record<MoodEmotion, number>;
}
