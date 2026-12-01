export type UserRole = 'parent' | 'teacher' | 'specialist';

export interface RoleMeta {
  id: UserRole;
  label: string;
  shortDescription: string;
  workspaceContext: string;
}

export interface AuthUser {
  id: string;
  fullName: string;
  role: UserRole;
  identifier: string;
  phone?: string;
  email?: string;
  contextLabel: string;
}

export interface DemoAccount {
  id: string;
  fullName: string;
  role: UserRole;
  phone: string;
  email: string;
  password: string;
  contextLabel: string;
}

export interface AuthSession {
  user: AuthUser;
  loggedInAt: string;
}

export interface LoginCredentials {
  role: UserRole;
  identifier: string;
  password: string;
}

export type AuthResult =
  | {
      ok: true;
      session: AuthSession;
    }
  | {
      ok: false;
      error: string;
      field?: 'identifier' | 'password' | 'role';
    };
