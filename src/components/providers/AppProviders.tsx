import { type ReactNode } from 'react';
import { AlertsProvider, ErrorInfoId } from './AlertsProvider';
import { SavingStateProvider } from './SavingStateProvider';

if (globalThis.window) {
  // Global state: client-side error listeners:
  const listener = (e: ErrorEvent | PromiseRejectionEvent) => {
    console.error('Uncaught error!', e);
    // eslint-disable-next-line no-restricted-syntax
    const error = (e as any).error || (e as any).reason;
    const errorInfo: HTMLElement =
      document.getElementById(ErrorInfoId) || document.createElement('div');
    errorInfo.id = ErrorInfoId;
    errorInfo.innerText = 'Oops, an error occurred: ' + error;
    document.body.prepend(errorInfo);
  };
  window.addEventListener('error', listener);
  window.addEventListener('unhandledrejection', listener);
}

export interface AppProvidersProps {
  children: ReactNode;
}

export function AppProviders({ children }: AppProvidersProps) {
  return (
    <AlertsProvider>
      <SavingStateProvider>{children}</SavingStateProvider>
    </AlertsProvider>
  );
}
