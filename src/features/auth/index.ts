export { LoginModal, type LoginModalProps } from './components/LoginModal';
export { RoleIcon, type RoleIconProps } from './components/RoleIcon';
export { AuthProvider } from './hooks/AuthProvider';
export { useAuth } from './hooks/useAuth';
export { DEMO_ACCOUNTS, USER_ROLES, USER_ROLE_META } from './data/accounts.data';
export type {
  AuthResult,
  AuthSession,
  AuthUser,
  DemoAccount,
  LoginCredentials,
  RoleMeta,
  UserRole,
} from './types/auth.types';
