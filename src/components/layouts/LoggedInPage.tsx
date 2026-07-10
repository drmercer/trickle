import type { ReactNode } from 'react';
import { useAuthState } from '../../hooks/auth';
import { LoadingPage } from '../pages/LoadingPage';

export interface LoggedInPageProps {
  // TODO add fallback prop
  children: ReactNode;
}

export function LoggedInPage({ children }: LoggedInPageProps) {
  const { isLoadingAndNotCached } = useAuthState();

  return (
    <>
      {isLoadingAndNotCached ? (
        <LoadingPage why={`Waiting for auth: ${isLoadingAndNotCached}`} />
      ) : (
        <>{children}</>
      )}
    </>
  );
}
