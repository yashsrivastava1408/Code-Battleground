'use client';

import { ErrorBoundary } from '@/components/ErrorBoundary';
import { ToastProvider } from '@/components/Toast';
import { MatchmakingProvider } from '@/components/MatchmakingProvider';

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ErrorBoundary>
      <MatchmakingProvider>
        <ToastProvider>{children}</ToastProvider>
      </MatchmakingProvider>
    </ErrorBoundary>
  );
}
