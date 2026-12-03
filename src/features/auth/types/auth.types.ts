import type { DemoAccountId, ParentStage } from '@/types/parentJourney';

export type { DemoAccountId };

export interface DemoSession {
  accountId: DemoAccountId;
  signedInAt: string;
}

export interface DemoAccountProfile {
  id: DemoAccountId;
  label: string;
  shortLabel: string;
  description: string;
}

export interface WorkspaceTransferSummary {
  hasData: boolean;
  childName?: string;
  stage: ParentStage | null;
  concernCount: number;
  materialCount: number;
  taskCount: number;
  stars: number;
  isActivated: boolean;
}

export type GuestDraftResolutionMode = 'use-guest' | 'use-account' | 'start-empty';
