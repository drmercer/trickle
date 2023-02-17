import { createContext, ReactNode, useCallback, useEffect, useState } from "react";
import { ConvexProvider, ConvexReactClient } from 'convex/react'
import convexConfig from "../../../convex.json";
import { Auth0Provider, useAuth0 } from "@auth0/auth0-react";
import { API } from "../../../convex/_generated/api";
import { AlertsProvider } from "./AlertsProvider";
import { User } from "../../types/user";
import { SavingStateProvider } from "./SavingStateProvider";

export interface AppProvidersProps {
  children: ReactNode
}

const convex = new ConvexReactClient<API>(process.env.NEXT_PUBLIC_CONVEX_URL!);

export function AppProviders({ children }: AppProvidersProps) {
  return <Auth0Provider
    domain="trickle.us.auth0.com"
    clientId={convexConfig.authInfo[0].applicationID}
    redirectUri={process.env.NEXT_PUBLIC_ORIGIN}
    cacheLocation="localstorage"
    useRefreshTokens={true}
  >
    <MaybeAuthedConvexProvider>
      <AlertsProvider>
        <SavingStateProvider>
          {children}
        </SavingStateProvider>
      </AlertsProvider>
    </MaybeAuthedConvexProvider>
  </Auth0Provider>
}

export const ConvexUserContext = createContext<User | undefined>(undefined);

interface MaybeAuthedConvexProviderProps {
  children: ReactNode
}

function MaybeAuthedConvexProvider({ children }: MaybeAuthedConvexProviderProps) {
  const { isAuthenticated, getIdTokenClaims, getAccessTokenSilently } = useAuth0();

  const getIdToken = useCallback(async () => {
    console.log('Getting Convex token');
    await getAccessTokenSilently(); // side effect: get new ID token
    const idTokenClaims = await getIdTokenClaims()
    return idTokenClaims?.__raw;
  }, [getAccessTokenSilently, getIdTokenClaims]);

  const [convexUser, setConvexUser] = useState<User | undefined>(undefined);

  // when auth0 state changes, tell Convex and create the user
  useEffect(() => {
    if (isAuthenticated) {
      convex.setAuth(getIdToken)
        .then(() => convex.mutation('user/create')())
        .then((convexUser) => {
          console.log('Got Convex user');
          setConvexUser(convexUser);
        }, e => {
          throw new Error(`Failed to get/create convex user :( ${e}`, { cause: e });
        })
    } else {
      convex.clearAuth();
      setConvexUser(undefined);
    }
    return () => {
      convex.clearAuth();
      setConvexUser(undefined);
    }
  }, [getIdToken, isAuthenticated]);


  return <ConvexProvider client={convex}>
    <ConvexUserContext.Provider value={convexUser}>
      {children}
    </ConvexUserContext.Provider>
  </ConvexProvider>
}
