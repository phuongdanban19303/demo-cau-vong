export type RewardAppId = 'cartoon' | 'music' | 'drawing';

export type WarningMode = 'visual' | 'visual-voice';

export type NextActivityOption = 'view-drawing' | 'child-home' | 'pick-activity';

export interface DrawingStroke {
  color: string;
  points: Array<{ x: number; y: number }>;
}

export interface RewardAppDefinition {
  id: RewardAppId;
  name: string;
  verbPhrase: string;
  expiredMessage: string;
  image: string;
  alt: string;
  accentClass: string;
}

export interface RewardAppConfig {
  appId: RewardAppId;
  locked: boolean;
  starCost: number;
  durationMinutes: number;
  warningMilestonesSeconds: number[];
  warningMode: WarningMode;
  nextActivity: NextActivityOption;
}

export interface ActiveRewardGrant {
  appId: RewardAppId;
  redemptionId: string;
  grantedAt: number;
  expiresAt: number;
  starCost: number;
  durationMinutes: number;
  warningMilestonesSeconds: number[];
  warningMode: WarningMode;
  nextActivity: NextActivityOption;
  shownWarningMilestones: number[];
  savedDrawingDataUrl?: string;
  savedDrawingStrokes?: DrawingStroke[];
  finishedEarly?: boolean;
}

export interface RewardRedemptionRecord {
  id: string;
  appId: RewardAppId;
  appName: string;
  starCost: number;
  durationMinutes: number;
  grantedAt: number;
  expiresAt: number;
  finishedAt?: number;
}

export type StarTransactionKind = 'activity' | 'demo' | 'reward';

export interface StarTransaction {
  id: string;
  kind: StarTransactionKind;
  delta: number;
  label: string;
  createdAt: string;
}
