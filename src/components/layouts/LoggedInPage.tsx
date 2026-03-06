import type { ReactNode } from 'react';
import { useAuthState } from '../../hooks/auth';
import { LoadingPage } from '../pages/LoadingPage';
import { LoginPage } from '../pages/LoginPage';
import { AuthPromiseContext } from '../../db/hooks/waitforauth';
import { ModalProvider } from '../providers/ModalProvider';
import { Footer } from './Footer';
import { useHeadTask } from '../../db/hooks/taskstore';

export interface LoggedInPageProps {
  // TODO add fallback prop
  children: ReactNode;
}

export function LoggedInPage({ children }: LoggedInPageProps) {
  const { isAuthedOrCached, isLoadingAndNotCached, authPromise } =
    useAuthState();
  const { headTask } = useHeadTask();
  const isPlanning = headTask?.special?.type === 'planning';
  const canAdd = !isPlanning;

  return (
    <AuthPromiseContext.Provider value={authPromise}>
      {isLoadingAndNotCached ? (
        <LoadingPage why={`Waiting for auth: ${isLoadingAndNotCached}`} />
      ) : isAuthedOrCached ? (
        <ModalProvider>
          <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
            <div style={{ flex: '1 1 auto' }}>{children}</div>
            <Footer canAdd={canAdd} />
          </div>
        </ModalProvider>
      ) : (
        <LoginPage />
      )}
    </AuthPromiseContext.Provider>
  );
}
