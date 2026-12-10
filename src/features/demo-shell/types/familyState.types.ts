import type {
  ActivitySessionLog,
  AppMode,
  InProgressSessionSnapshot,
  PendingActivitySession,
} from '@/features/activities';
import type { PriorityLevel, SelectedProblem } from '@/features/assessment';
import type { DailyCheckIn } from '@/features/family-records';
import type { ParentMicroMissionsState } from '@/features/home';
import type { NowNextPlan } from '@/features/now-next';
import type { NeedRequest, QuickNeedCardId } from '@/features/quick-need';
import type {
  ActiveRewardGrant,
  DrawingStroke,
  RewardAppConfig,
  RewardAppId,
  RewardRedemptionRecord,
  StarTransaction,
} from '@/features/rewards';
import type { RoadmapDuration, TimetableTask } from '@/features/roadmap';
import type {
  AssessmentSnapshot,
  BehaviorObservation,
  ChildAgeGroup,
  ChildProfile,
  GoalSelection,
  OnboardingState,
  ParentAccountProfile,
} from '@/types/care';
import type {
  HomeGuidanceTrackingState,
  MaterialFeedbackValue,
  ParentJourneyState,
} from '@/types/parentJourney';

export type ParentNavTab = 'home' | 'materials' | 'schedule' | 'settings';

export type ParentTab = ParentNavTab | 'today' | 'understand' | 'account' | 'progress';

export interface FamilyState {
  schemaVersion: 5;
  activeMode: AppMode | null;
  parentTab: ParentTab;
  parentProfile?: ParentAccountProfile;
  profileSavedAt: string | null;
  homeGuidance: HomeGuidanceTrackingState;
  parentJourney: ParentJourneyState;
  onboardingState: OnboardingState;
  childProfile: ChildProfile;
  practiceAgeGroup?: ChildAgeGroup;
  practiceReviewedAt?: string;
  assessmentHistory: AssessmentSnapshot[];
  selectedGoals: GoalSelection[];
  behaviorObservations: BehaviorObservation[];
  dailyCheckIns: DailyCheckIn[];
  parentMicroMissions?: ParentMicroMissionsState;
  selectedProblems: SelectedProblem[];
  viewedMaterialIds: string[];
  completedVideoIds: string[];
  completedReadingIds?: string[];
  completedSocialStoryIds?: string[];
  passedMaterialQuizIds: string[];
  savedMaterialIds: string[];
  skippedPathLessonIds?: string[];
  materialFeedback: Record<string, MaterialFeedbackValue>;
  materialLastOpenedAt: Record<string, string>;
  duration: RoadmapDuration;
  selectedPresetId?: string;
  roadmapStartDate: string;
  tasks: TimetableTask[];
  stars: number;
  activityLogs: ActivitySessionLog[];
  pendingSessions: PendingActivitySession[];
  pausedChildSession: InProgressSessionSnapshot | null;
  remindersMuted: boolean;
  needRequests: NeedRequest[];
  rewardConfigs: Record<RewardAppId, RewardAppConfig>;
  activeRewardGrants: Partial<Record<RewardAppId, ActiveRewardGrant>>;
  freeDrawing?: { dataUrl?: string; strokes: DrawingStroke[] };
  rewardRedemptions: RewardRedemptionRecord[];
  starTransactions: StarTransaction[];
  quickNeedPriorityIds: QuickNeedCardId[];
  quickNeedSoundEnabled: boolean;
  nowNextPlan: NowNextPlan;
}

export type LegacyDemoStep = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;

export interface LegacySelectedProblemShape {
  id: SelectedProblem['id'];
  priority: PriorityLevel;
}
