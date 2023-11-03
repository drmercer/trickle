import { ReactNode } from 'react';
import { useAuthState } from '../../hooks/auth';
import { LoadingPage } from '../pages/LoadingPage';
import { LoginPage } from '../pages/LoginPage';
import { DarkModeProvider } from '../providers/DarkModeProvider';

export interface LoggedInPageProps {
  // TODO add fallback prop
  children: ReactNode;
}

export function LoggedInPage({ children }: LoggedInPageProps) {
  const { isAuthedOrCached, isLoadingAndNotCached, ...rest } = useAuthState();

  console.warn('LoggedInPage', {
    isAuthedOrCached,
    isLoadingAndNotCached,
    ...rest,
  });

  return (
    <DarkModeProvider>
      {isLoadingAndNotCached ? (
        <LoadingPage why={`Waiting for auth: ${isLoadingAndNotCached}`} />
      ) : isAuthedOrCached ? (
        <>{children}</>
      ) : (
        <LoginPage />
      )}
    </DarkModeProvider>
  );
}
