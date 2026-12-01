export type NowNextStatus =
  'idle' | 'active' | 'child-requested-more' | 'child-needs-help' | 'transitioned';

export interface NowNextPresetItem {
  id: string;
  label: string;
  image: string;
}

export interface NowNextPlan {
  id: string;
  nowLabel: string;
  nowImage: string;
  nextLabel: string;
  nextImage: string;
  durationMinutes: number;
  warningMilestonesSeconds: number[];
  voiceEnabled: boolean;
  startedAt?: number;
  expiresAt?: number;
  shownMilestones: number[];
  status: NowNextStatus;
  helpfulCueNote?: string;
  completedTransitions?: Array<{
    fromLabel: string;
    toLabel: string;
    completedAt: string;
    helpfulCueNote: string;
  }>;
  lastUpdatedAt: string;
}
