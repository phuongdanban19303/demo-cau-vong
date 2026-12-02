import type { PropsWithChildren } from 'react';

/**
 * Root application providers (Router, QueryClient, Theme, Auth, etc.).
 */
export function AppProviders({ children }: PropsWithChildren) {
  return <>{children}</>;
}
