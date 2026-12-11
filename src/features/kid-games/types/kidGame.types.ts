import type { ChildAgeGroup } from '@/types/care';

export type KidGameKind =
  | 'memory-flip'
  | 'shadow-match'
  | 'pattern-train'
  | 'magic-sort'
  | 'bubble-count'
  | 'rainbow-maze'
  | 'emotion-mirror';

export interface MemoryCharacterItem {
  id: string;
  name: string;
  spokenMatch: string;
  image: string;
  accentColor: string;
}

export interface MemoryDifficultyConfig {
  ageGroup: ChildAgeGroup;
  label: string;
  badge: string;
  pairCount: number;
  columns: number;
  peekDurationMs: number;
}

export interface MemoryDeckCard {
  instanceId: string;
  pairKey: string;
  character: MemoryCharacterItem;
  isMatched: boolean;
}

export interface ShadowItemDefinition {
  id: string;
  name: string;
  spokenMatch: string;
  image: string;
  accentColor: string;
}

export interface ShadowDifficultyConfig {
  ageGroup: ChildAgeGroup;
  label: string;
  badge: string;
  itemsPerRound: number;
  totalRounds: number;
  maxShadowTiltDeg: number;
}

export interface ShadowSlot {
  id: string;
  item: ShadowItemDefinition;
  tiltDeg: number;
  isMatched: boolean;
}

export interface ShadowRoundState {
  roundNumber: number;
  slots: ShadowSlot[];
  pieces: ShadowItemDefinition[];
}

export interface PatternPassengerItem {
  id: string;
  name: string;
  spokenWin: string;
  image: string;
  carriageColor: string;
}

export type PatternRuleKind = 'ABAB' | 'AABAAB' | 'ABCABC' | 'ABBABB' | 'AABBAA';

export interface PatternTrainDifficultyConfig {
  ageGroup: ChildAgeGroup;
  label: string;
  badge: string;
  totalRounds: number;
  optionCount: number;
  carriageCount: number;
  rules: readonly PatternRuleKind[];
}

export interface PatternTrainRound {
  roundNumber: number;
  rule: PatternRuleKind;
  visibleCarriages: PatternPassengerItem[];
  answer: PatternPassengerItem;
  options: PatternPassengerItem[];
}

export type SortCategoryId = 'fruits' | 'vehicles' | 'school';

export interface SortCategoryDefinition {
  id: SortCategoryId;
  label: string;
  spokenName: string;
  accentColor: string;
  rimColor: string;
  iconImage: string;
}

export interface SortObjectItem {
  id: string;
  categoryId: SortCategoryId;
  name: string;
  spokenSorted: string;
  image: string;
  accentColor: string;
}

export interface MagicSortDifficultyConfig {
  ageGroup: ChildAgeGroup;
  label: string;
  badge: string;
  basketCount: number;
  totalItems: number;
}

export interface MagicSortSessionState {
  baskets: SortCategoryDefinition[];
  queue: SortObjectItem[];
}

export type BubbleCountMode = 'pop' | 'pick-number' | 'sum-groups';

export interface BubbleCountItem {
  id: string;
  name: string;
  unitName: string;
  image: string;
  accentColor: string;
  genderPool: 'all' | 'boy' | 'girl';
}

export interface BubbleCountDifficultyConfig {
  ageGroup: ChildAgeGroup;
  label: string;
  badge: string;
  totalRounds: number;
  minCount: number;
  maxCount: number;
}

export interface BubbleCountRound {
  roundNumber: number;
  mode: BubbleCountMode;
  item: BubbleCountItem;
  targetCount: number;
  /** Number of bubbles displayed on screen for 'pop' mode */
  bubbleCount: number;
  /** For 'sum-groups' mode (6-8): [leftGroupCount, rightGroupCount] summing to targetCount */
  sumParts?: [number, number];
  /** For 'pick-number' & 'sum-groups': 3 unique number choices including targetCount */
  numberOptions: number[];
}

export interface MazeCoord {
  row: number;
  col: number;
}

export type MazeDirection = 'up' | 'down' | 'left' | 'right';

export interface MazeLevelBlueprint {
  id: string;
  size: number;
  start: MazeCoord;
  goal: MazeCoord;
  keyPos?: MazeCoord;
  obstacles: readonly MazeCoord[];
}

export interface MazeDifficultyConfig {
  ageGroup: ChildAgeGroup;
  label: string;
  badge: string;
  gridSize: number;
  totalLevels: number;
  requiresKey: boolean;
  showNextStepHint: boolean;
}

export interface MazeThemeAssets {
  boyHeroImage: string;
  boyHeroName: string;
  girlHeroImage: string;
  girlHeroName: string;
  goalImage: string;
  keyImage: string;
  obstacleImage: string;
}

export type EmotionId = 'happy' | 'sad' | 'surprised' | 'worried';

export type CareGiftId = 'hug' | 'balloon' | 'lamp' | 'tissue';

export interface EmotionFaceItem {
  id: EmotionId;
  label: string;
  image: string;
  accentColor: string;
}

export interface CareGiftItem {
  id: CareGiftId;
  label: string;
  spokenComfort: string;
  image: string;
  accentColor: string;
}

export interface EmotionScenarioItem {
  id: string;
  storyPrompt: string;
  emotionId: EmotionId;
  bestGiftId: CareGiftId;
  spokenEmotionPraise: string;
}

export interface EmotionDifficultyConfig {
  ageGroup: ChildAgeGroup;
  label: string;
  badge: string;
  totalRounds: number;
  optionCount: number;
  includeCareStep: boolean;
  allowedEmotions: readonly EmotionId[];
}

export interface EmotionMirrorRound {
  roundNumber: number;
  scenario: EmotionScenarioItem;
  face: EmotionFaceItem;
  emotionOptions: EmotionFaceItem[];
  giftOptions: CareGiftItem[];
}

export interface KidGameRewardPayload {
  game: KidGameDefinition;
  starsEarned: number;
  ageGroup: ChildAgeGroup;
  label: string;
}

interface KidGameBaseDefinition {
  id: string;
  title: string;
  subtitle: string;
  badgeLabel: string;
  toneClass: string;
  coverImage: string;
  starsPerWin: number;
}

export interface MemoryFlipGameDefinition extends KidGameBaseDefinition {
  kind: 'memory-flip';
  characters: MemoryCharacterItem[];
}

export interface ShadowMatchGameDefinition extends KidGameBaseDefinition {
  kind: 'shadow-match';
  items: ShadowItemDefinition[];
}

export interface PatternTrainGameDefinition extends KidGameBaseDefinition {
  kind: 'pattern-train';
  passengers: PatternPassengerItem[];
}

export interface MagicSortGameDefinition extends KidGameBaseDefinition {
  kind: 'magic-sort';
  categories: SortCategoryDefinition[];
  items: SortObjectItem[];
}

export interface BubbleCountGameDefinition extends KidGameBaseDefinition {
  kind: 'bubble-count';
  items: BubbleCountItem[];
}

export interface RainbowMazeGameDefinition extends KidGameBaseDefinition {
  kind: 'rainbow-maze';
  assets: MazeThemeAssets;
}

export interface EmotionMirrorGameDefinition extends KidGameBaseDefinition {
  kind: 'emotion-mirror';
  faces: EmotionFaceItem[];
  gifts: CareGiftItem[];
  scenarios: EmotionScenarioItem[];
}

export type KidGameDefinition =
  | MemoryFlipGameDefinition
  | ShadowMatchGameDefinition
  | PatternTrainGameDefinition
  | MagicSortGameDefinition
  | BubbleCountGameDefinition
  | RainbowMazeGameDefinition
  | EmotionMirrorGameDefinition;
