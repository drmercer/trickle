import type { ReactNode } from 'react';
import { useAuthState } from '../../hooks/auth';
import { LoadingPage } from '../pages/LoadingPage';
import { LoginPage } from '../pages/LoginPage';
import { AuthPromiseContext } from '../../db/hooks/waitforauth';

export interface LoggedInPageProps {
  // TODO add fallback prop
  children: ReactNode;
}

export function LoggedInPage({ children }: LoggedInPageProps) {
  const { isAuthedOrCached, isLoadingAndNotCached, authPromise } =
    useAuthState();

  return (
    <AuthPromiseContext.Provider value={authPromise}>
      {isLoadingAndNotCached ? (
        <LoadingPage why={`Waiting for auth: ${isLoadingAndNotCached}`} />
      ) : isAuthedOrCached ? (
        <>{children}</>
      ) : (
        <LoginPage />
      )}
    </AuthPromiseContext.Provider>
  );
}
