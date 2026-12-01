import { useContext } from 'react';
import { AuthContext, type AuthContextValue } from './authContext';

/**
 * Returns the active authentication context inside AuthProvider.
 */
export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
