import { createContext, ReactNode, useEffect, useState } from 'react';
import { ConvexReactClient, useConvexAuth } from 'convex/react';
import { ConvexProviderWithAuth0 } from 'convex/react-auth0';
import { Auth0Provider } from '@auth0/auth0-react';
import { AlertsProvider, ErrorInfoId } from './AlertsProvider';
import { User } from '../../types/user';
import { SavingStateProvider } from './SavingStateProvider';
import { api } from '../../../convex/_generated/api';

if (globalThis.window) {
  // Global state: client-side error listeners:
  const listener = (e: ErrorEvent | PromiseRejectionEvent) => {
    console.error('Uncaught error!', e);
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

const convex = new ConvexReactClient(import.meta.env.PUBLIC_CONVEX_URL!, {
  // To help with debugging auth problems if they still happen
  verbose: true,
});

export function AppProviders({ children }: AppProvidersProps) {
  return (
    <Auth0Provider
      domain="trickle.us.auth0.com"
      clientId={import.meta.env.PUBLIC_CLIENT_ID!}
      authorizationParams={{
        redirect_uri: globalThis?.window?.location?.origin + '/app',
      }}
      cacheLocation="localstorage"
      useRefreshTokens={true}
    >
      <ConvexProviderWithAuth0 client={convex}>
        <ConvexUserProvider>
          <AlertsProvider>
            <SavingStateProvider>{children}</SavingStateProvider>
          </AlertsProvider>
        </ConvexUserProvider>
      </ConvexProviderWithAuth0>
    </Auth0Provider>
  );
}

export const ConvexUserContext = createContext<User | undefined>(undefined);

interface ConvexUserProviderProps {
  children: ReactNode;
}

/**
 * https://docs.convex.dev/using/auth#storing-users-in-convex
 */
function ConvexUserProvider({ children }: ConvexUserProviderProps) {
  const { isAuthenticated, isLoading } = useConvexAuth();

  const [convexUser, setConvexUser] = useState<User | undefined>(undefined);

  // when auth0 state changes, tell Convex and create the user
  useEffect(() => {
    console.log('useConvexAuth() is', { isAuthenticated, isLoading });
    if (isAuthenticated && !isLoading) {
      convex.mutation(api.user.create.default).then(
        (convexUser) => {
          console.log('Retrieved user record from Convex database');
          setConvexUser(convexUser);
        },
        (e) => {
          console.warn('Failed to get/create Convex user', e);
          setConvexUser(undefined);
        },
      );
    } else {
      setConvexUser(undefined);
    }
    return () => {
      console.log('clearing Convex user');
      setConvexUser(undefined);
    };
  }, [isAuthenticated, isLoading]);

  return (
    <ConvexUserContext.Provider value={convexUser}>
      {children}
    </ConvexUserContext.Provider>
  );
}
