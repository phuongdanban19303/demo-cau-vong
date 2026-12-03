export { DemoAccountView, type DemoAccountViewProps } from './components/DemoAccountView';
export { LoginView, type LoginViewProps } from './components/LoginView';
export {
  MobileWelcomeFlow,
  type AuthenticatedPayload,
  type MobileWelcomeFlowProps,
} from './components/MobileWelcomeFlow';
export { OnboardingCarousel, type OnboardingCarouselProps } from './components/OnboardingCarousel';
export { RegisterFlow, type RegisterFlowProps } from './components/RegisterFlow';
export { DEMO_ACCOUNTS } from './data/demoAccounts.data';
export {
  authenticateWithPhonePassword,
  demoProfileToAccountRecord,
  findAccountById,
  findAccountByPhone,
  isValidEmail,
  isValidVietnamPhone,
  normalizePhoneNumber,
  readRegisteredAccounts,
  registerParentAccount,
  type AuthenticateResult,
  type RegisterAccountResult,
} from './services/accountRegistry';
export {
  CHILD_AGE_GROUP_LABELS,
  calculateChildAgeFromBirthDate,
  classifyAgeGroup,
  formatIsoDateForDisplay,
  getAgeGroupLabel,
  type ChildAgeSummary,
} from './services/childAge';
export {
  getWorkspaceFromSession,
  readDemoSession,
  readDemoSessionUnlocked,
  saveDemoSession,
  writeDemoSessionUnlocked,
} from './services/demoSession';
export type {
  AccountId,
  DemoAccountId,
  DemoAccountProfile,
  DemoSession,
  GuestDraftResolutionMode,
  RegisterAccountInput,
  RegisteredAccountRecord,
  WorkspaceTransferSummary,
} from './types/auth.types';
