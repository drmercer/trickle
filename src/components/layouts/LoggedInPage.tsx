import { ReactNode } from 'react';
import { useAuthState } from '../../hooks/auth';
import { LoadingPage } from '../pages/LoadingPage';
import { LoginPage } from '../pages/LoginPage';

export interface LoggedInPageProps {
  // TODO add fallback prop
  children: ReactNode;
}

export function LoggedInPage({ children }: LoggedInPageProps) {
  const { isAuthedOrCached, isLoadingAndNotCached } = useAuthState();

  return (
    <>
      {isLoadingAndNotCached ? (
        <LoadingPage why={`Waiting for auth: ${isLoadingAndNotCached}`} />
      ) : isAuthedOrCached ? (
        <>{children}</>
      ) : (
        <LoginPage />
      )}
    </>
  );
}
