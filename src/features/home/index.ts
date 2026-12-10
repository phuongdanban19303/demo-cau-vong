export { HomePage, type HomePageProps } from './components/HomePage';
export {
  WeeklyHomeDashboard,
  type WeeklyHomeDashboardProps,
} from './components/WeeklyHomeDashboard';
export {
  buildWeeklyParentDashboard,
  normalizeParentMicroMissionsState,
  toggleMicroMissionState,
  type DashboardCheckInTileKey,
  type ParentMicroMissionId,
  type ParentMicroMissionItem,
  type ParentMicroMissionsState,
  type WeeklyDashboardInput,
  type WeeklyDashboardSummary,
} from './services/weeklyDashboard';
export {
  KnowledgeArticleDetail,
  type KnowledgeArticleDetailProps,
} from './components/KnowledgeArticleDetail';
export {
  DISCOVERY_KNOWLEDGE_ARTICLES,
  type DiscoveryKnowledgeArticle,
} from './data/discoveryContent.data';
export {
  HOME_FEATURED_VIDEOS,
  HOME_ROADMAP_STEPS,
  type HomeFeaturedVideoMeta,
  type HomeJourneyTarget,
  type HomeRoadmapStep,
} from './data/homeRoadmap.data';
export {
  AUTISM_ORIENTATION_CARDS,
  HOME_TOPIC_DETAILS,
  WHY_CHOOSE_RAINBOW,
  type HomeTopicDetail,
  type HomeTopicResearchLink,
} from './data/homeTopics.data';
export {
  ALL_HOME_TOPIC_IDS,
  HOME_COMPANION_POPUP_MAX,
  HOME_TOPICS_POPUP_MAX,
  getMissingHomeTopicIds,
  markHomeTopicViewed,
  shouldShowCompanionScrollPopup,
  shouldShowMissingTopicsPopup,
} from './services/homePromptPolicy';
export { WelcomeCard } from './components/WelcomeCard';
