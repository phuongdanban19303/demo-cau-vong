export { DemoAccountView, type DemoAccountViewProps } from './components/DemoAccountView';
export { DEMO_ACCOUNTS } from './data/demoAccounts.data';
export {
  getWorkspaceFromSession,
  readDemoSession,
  readDemoSessionUnlocked,
  saveDemoSession,
  writeDemoSessionUnlocked,
} from './services/demoSession';
export type {
  DemoAccountId,
  DemoAccountProfile,
  DemoSession,
  GuestDraftResolutionMode,
  WorkspaceTransferSummary,
} from './types/auth.types';
