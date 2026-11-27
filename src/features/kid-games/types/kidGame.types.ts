export type KidGameKind =
  | 'word-match'
  | 'fill-letter'
  | 'pick-picture'
  | 'find-different'
  | 'count-items'
  | 'color-shape'
  | 'logic-pattern'
  | 'logic-category'
  | 'logic-compare'
  | 'logic-pair';

export type KidVisualArtwork =
  | 'ball'
  | 'car'
  | 'apple'
  | 'cat'
  | 'fish'
  | 'flower'
  | 'sun'
  | 'star'
  | 'shoe'
  | 'sock'
  | 'banana'
  | 'cloud'
  | 'bird'
  | 'leaf'
  | 'moon'
  | 'shape-circle-red'
  | 'shape-square-blue'
  | 'shape-triangle-yellow'
  | 'shape-heart-pink'
  | 'shape-star-orange'
  | 'shape-diamond-purple';

export interface KidGameOption {
  id: string;
  label: string;
  visual?: KidVisualArtwork;
}

export interface KidCompareGroup {
  label: string;
  visual: KidVisualArtwork;
  count: number;
}

export interface KidGameRound {
  id: string;
  prompt: string;
  spokenPrompt: string;
  visual?: KidVisualArtwork;
  patternSequence?: KidVisualArtwork[];
  compareGroups?: [KidCompareGroup, KidCompareGroup];
  countVisual?: {
    visual: KidVisualArtwork;
    count: number;
  };
  wordBlank?: string;
  fullWord?: string;
  options: KidGameOption[];
  correctOptionId: string;
}

export interface KidGameDefinition {
  id: string;
  kind: KidGameKind;
  title: string;
  subtitle: string;
  badgeLabel: string;
  toneClass: string;
  coverVisual: KidVisualArtwork;
  rounds: KidGameRound[];
}
