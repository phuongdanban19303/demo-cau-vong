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

export type DailyCheckInCategory =
  'food' | 'sleep' | 'urination' | 'bowel' | 'mood' | 'communication';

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

export type MealWaterIntake = 'low' | 'enough' | 'high';

export type MealSensoryReaction =
  'calm' | 'avoid_smell_texture' | 'gag_or_refuse' | 'safe_foods_only';

export type MealNewFoodStep = 'none' | 'looked_smelled' | 'touched' | 'tasted' | 'ate';

export interface MealCheckInPayload {
  mealType: MealType;
  amount: MealAmount;
  feedingSupport?: MealFeedingSupport;
  feedingSupportOther?: string;
  foodsEaten?: string;
  foodsLeft?: string;
  hadExtra?: boolean;
  waterIntake?: MealWaterIntake;
  sensoryReaction?: MealSensoryReaction;
  newFoodStep?: MealNewFoodStep;
  location?: MealLocation;
  locationOther?: string;
  ageYearsAtRecord?: number;
}

export type SleepRecordType = 'night' | 'nap' | 'daily_total';
export type SleepQuality =
  'easy' | 'bedtime_resistance' | 'hard_to_fall_asleep' | 'night_waking' | 'unknown';
export type SleepOnsetLatency = 'under_20' | '20_to_45' | 'over_45';
export type SleepRedFlag = 'snoring' | 'mouth_breathing' | 'restless_legs';
export type SleepSupport = 'independent' | 'adult_support' | 'routine_cue' | 'other';
export type SleepDaytimeState = 'alert' | 'daytime_sleepy' | 'tired' | 'other';

export interface SleepCheckInPayload {
  recordType: SleepRecordType;
  quality?: SleepQuality;
  sleepOnsetLatency?: SleepOnsetLatency;
  screenFreeBeforeBed?: boolean;
  redFlagSigns?: SleepRedFlag[];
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
export type UrinationColor = 'pale' | 'dark_yellow' | 'unknown';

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
  urineColor?: UrinationColor;
  bedwetting?: boolean;
  location?: MealLocation;
  locationOther?: string;
  ageYearsAtRecord?: number;
}

export type BowelStatus = 'passed' | 'not_passed' | 'unknown';
export type BowelBristolGroup = 'hard_1_2' | 'normal_3_4' | 'loose_5_7';

export interface BowelCheckInPayload {
  status: BowelStatus;
  bristolGroup?: BowelBristolGroup;
  painOrStraining?: boolean;
  withholding?: boolean;
  soiling?: boolean;
  method?: UrinationMethod;
  methodOther?: string;
  location?: MealLocation;
  locationOther?: string;
  ageYearsAtRecord?: number;
}

export type MoodEmotion =
  'happy' | 'calm' | 'sad' | 'anxious' | 'upset' | 'overloaded' | 'shutdown' | 'unknown';
export type MoodZone = 'green' | 'blue' | 'yellow' | 'red' | 'neutral';
export type MoodSource = 'child_expressed' | 'adult_observed' | 'unknown' | 'other';
export type MoodContextLocation = 'home' | 'school' | 'peers' | 'other';
export type MoodTriggerTag =
  'noise_light' | 'routine_change' | 'hungry_tired' | 'communication_gap' | 'physical_discomfort';
export type MoodCalmingTag = 'quiet_corner' | 'deep_pressure' | 'visual_cue' | 'no_demand_rest';
export type MoodRecoverySpeed = 'fast' | 'medium' | 'slow';

export interface MoodCheckInPayload {
  emotion: MoodEmotion;
  source?: MoodSource;
  sourceOther?: string;
  triggerTags?: MoodTriggerTag[];
  calmingTags?: MoodCalmingTag[];
  recoverySpeed?: MoodRecoverySpeed;
  situation?: string;
  childSignal?: string;
  calmingHelp?: string;
  context?: MoodContextLocation;
  contextOther?: string;
  ageYearsAtRecord?: number;
}

export type CommunicationLevel =
  'preverbal' | 'single_word' | 'phrase_2_3' | 'short_sentence' | 'no_attempt';
export type CommunicationInitiation = 'spontaneous' | 'prompted' | 'unknown';
export type CommunicationActivityContext =
  'meal' | 'play' | 'bath_care' | 'study' | 'outing' | 'other';
export type CommunicationEnvironment = 'home' | 'school' | 'therapy_center' | 'community' | 'other';
export type CommunicationPartner = 'parent' | 'teacher' | 'peers' | 'relative' | 'other';

export interface CommunicationCheckInPayload {
  level: CommunicationLevel;
  initiation: CommunicationInitiation;
  utterance?: string;
  activityContext?: CommunicationActivityContext;
  activityContextOther?: string;
  environment?: CommunicationEnvironment;
  environmentOther?: string;
  partner?: CommunicationPartner;
  partnerOther?: string;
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
  bowel?: BowelCheckInPayload;
  mood?: MoodCheckInPayload;
  communication?: CommunicationCheckInPayload;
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

export interface BowelSummary {
  passedCount: number;
  notPassedCount: number;
  unknownCount: number;
  bristolCounts: Record<BowelBristolGroup, number>;
  painOrWithholdingCount: number;
}

export interface MoodSummary {
  emotionCounts: Record<MoodEmotion, number>;
}

export interface CommunicationSummary {
  totalCount: number;
  levelCounts: Record<CommunicationLevel, number>;
  spontaneousCount: number;
  promptedCount: number;
  environments: CommunicationEnvironment[];
  mealOnlyWarning: boolean;
}

export interface CheckInGentleInsight {
  id: string;
  category: DailyCheckInCategory;
  tone: 'info' | 'warm';
  title: string;
  detail: string;
}
