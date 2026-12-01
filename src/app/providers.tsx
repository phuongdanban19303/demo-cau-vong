import type { PropsWithChildren } from 'react';
import { AuthProvider } from '@/features/auth';

/**
 * Root application providers (Router, QueryClient, Theme, Auth, etc.).
 */
export function AppProviders({ children }: PropsWithChildren) {
  return <AuthProvider>{children}</AuthProvider>;
}
