import { createContext } from 'react';
import type { AuthResult, AuthSession, LoginCredentials, UserRole } from '../types/auth.types';

export interface AuthContextValue {
  session: AuthSession | null;
  isAuthenticated: boolean;
  login: (credentials: LoginCredentials) => AuthResult;
  loginDemo: (role: UserRole) => AuthSession;
  logout: () => void;
}

export const AuthContext = createContext<AuthContextValue | null>(null);
