import { useCallback, useContext, useMemo, useState, type PropsWithChildren } from 'react';
import {
  authenticateWithCredentials,
  clearAuthSession,
  loadAuthSession,
  loginWithDemoRole,
} from '../services/authService';
import type { AuthSession, LoginCredentials, UserRole } from '../types/auth.types';
import { AuthContext, type AuthContextValue } from './authContext';

function AuthProviderRoot({ children }: PropsWithChildren) {
  const [session, setSession] = useState<AuthSession | null>(loadAuthSession);

  const login = useCallback((credentials: LoginCredentials) => {
    const result = authenticateWithCredentials(credentials);
    if (result.ok) {
      setSession(result.session);
    }
    return result;
  }, []);

  const loginDemo = useCallback((role: UserRole) => {
    const nextSession = loginWithDemoRole(role);
    setSession(nextSession);
    return nextSession;
  }, []);

  const logout = useCallback(() => {
    clearAuthSession();
    setSession(null);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      session,
      isAuthenticated: session !== null,
      login,
      loginDemo,
      logout,
    }),
    [session, login, loginDemo, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

/**
 * Provides authentication state to descendants while avoiding duplicate nested providers.
 */
export function AuthProvider({ children }: PropsWithChildren) {
  const existing = useContext(AuthContext);
  if (existing) {
    return <>{children}</>;
  }
  return <AuthProviderRoot>{children}</AuthProviderRoot>;
}
