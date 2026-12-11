export type SocialStoryCategory = 'sensory' | 'routine' | 'social';

export type SocialStoryFilter = 'all' | SocialStoryCategory;

export type SocialStoryAccentTone = 'lavender' | 'mint' | 'sky' | 'peach';

export interface SocialStoryPage {
  id: string;
  stepLabel: string;
  title: string;
  textTemplate: string;
  cueBadge: string;
  accentTone: SocialStoryAccentTone;
}

export interface SocialStoryVideoChapter {
  id: string;
  icon: string;
  label: string;
  timeSeconds: number;
}

export interface SocialStory {
  id: string;
  title: string;
  shortSummary: string;
  category: SocialStoryCategory;
  categoryLabel: string;
  durationLabel: string;
  coverImage: string;
  accentTone: SocialStoryAccentTone;
  parentPrepTip: string;
  practiceVideoSrc?: string;
  practiceStageBg?: string;
  practiceChapters?: SocialStoryVideoChapter[];
  practiceTips?: string[];
  pages: SocialStoryPage[];
}
