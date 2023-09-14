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
  const { isAuthed, isLoading } = useAuthState();

  return (
    <DarkModeProvider>
      {isLoading ? (
        <LoadingPage why={`Waiting for auth: ${isLoading}`} />
      ) : isAuthed ? (
        <>{children}</>
      ) : (
        <LoginPage />
      )}
    </DarkModeProvider>
  );
}
