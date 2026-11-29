export {
  ChildRewardsSection,
  type ChildRewardsSectionProps,
} from './components/ChildRewardsSection';
export {
  EntertainmentAppView,
  type EntertainmentAppViewProps,
} from './components/EntertainmentAppView';
export {
  ParentRewardsManager,
  type ParentRewardsManagerProps,
} from './components/ParentRewardsManager';
export {
  RewardGrantsReminder,
  type RewardGrantsReminderProps,
} from './components/RewardGrantsReminder';
export {
  DEFAULT_REWARD_CONFIGS,
  getDefaultWarningMilestonesSeconds,
  getNextActivityOptions,
  getRewardAppById,
  normalizeRewardConfigs,
  REWARD_APPS,
  sanitizeWarningMilestones,
} from './data/rewards.data';
export {
  applyRewardRedemptionToState,
  buildPreExpiryMessage,
  formatCountdownMmSs,
  formatMilestoneLabel,
  formatMilestonesList,
  isPositiveInteger,
  pickUnshownCrossedMilestone,
  redeemRewardAtomically,
  summarizeRewardConfig,
} from './services/rewardRedemption';
export type {
  ActiveRewardGrant,
  DrawingStroke,
  NextActivityOption,
  RewardAppConfig,
  RewardAppDefinition,
  RewardAppId,
  RewardRedemptionRecord,
  StarTransaction,
  StarTransactionKind,
  WarningMode,
} from './types/reward.types';
