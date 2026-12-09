import type { ChildAgeGroup, ChildGender, ParentAccountProfile } from '@/types/care';
import type { AccountId, DemoAccountId, ParentStage } from '@/types/parentJourney';

export type { AccountId, DemoAccountId };

export interface DemoSession {
  accountId: AccountId;
  signedInAt: string;
}

export interface DemoAccountProfile {
  id: DemoAccountId;
  label: string;
  shortLabel: string;
  phone: string;
  password: string;
  parentName: string;
  parentEmail: string;
  childName: string;
  childGender?: ChildGender;
  childBirthDate: string;
  childAgeGroup: ChildAgeGroup;
  description: string;
}

export interface RegisteredAccountRecord {
  id: AccountId;
  phone: string;
  password: string;
  parent: ParentAccountProfile;
  child: {
    name: string;
    fullName?: string;
    gender?: ChildGender;
    birthDate: string;
    ageGroup?: ChildAgeGroup;
  };
  createdAt: string;
}

export interface RegisterAccountInput {
  phone: string;
  password: string;
  parentName: string;
  parentEmail: string;
  childName: string;
  childFullName: string;
  childGender?: ChildGender;
  childBirthDate: string;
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
