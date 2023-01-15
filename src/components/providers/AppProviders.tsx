import { createContext, ReactNode, useEffect, useState } from "react";
import { ConvexProvider, ConvexReactClient } from 'convex/react'
import clientConfig from "../../../convex/_generated/clientConfig";
import convexConfig from "../../../convex.json";
import { Auth0Provider, useAuth0 } from "@auth0/auth0-react";
import { API } from "../../../convex/_generated/api";
import { AlertsProvider } from "./AlertsProvider";
import { User } from "../../types/user";

export interface AppProvidersProps {
  children: ReactNode
}

const convex = new ConvexReactClient<API>(clientConfig);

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
        {children}
      </AlertsProvider>
    </MaybeAuthedConvexProvider>
  </Auth0Provider>
}

export const ConvexUserContext = createContext<User | undefined>(undefined);

interface MaybeAuthedConvexProviderProps {
  children: ReactNode
}

function MaybeAuthedConvexProvider({ children }: MaybeAuthedConvexProviderProps) {
  const { isAuthenticated, isLoading, getIdTokenClaims, getAccessTokenSilently } = useAuth0();

  // See node_modules/convex/dist/esm/react-auth0/ConvexProviderWithAuth0.js for how Convex does it

  const [idToken, setIdToken] = useState<string | undefined>(undefined);
  const [convexUser, setConvexUser] = useState<User | undefined>(undefined);

  // When Auth0 state changes, update ID token (also poll on regular interval)
  useEffect(() => {
    async function updateAuthToken() {
      try {
        if (isAuthenticated) {
          await getAccessTokenSilently(); // side effect: get new ID token
          const idTokenClaims = await getIdTokenClaims()
          const token = idTokenClaims?.__raw
          if (!token) {
            throw new Error('isAuthenticated is true, but no ID token found!');
          }
          setIdToken(token);
        } else {
          setIdToken(undefined);
        }
      } catch (err) {
        throw new Error(`updateAuthToken failed! ${err}`, { cause: err });
      }
    }
    updateAuthToken();
    // check for new token every 25 minutes (a little less than a half hour - not sure when Auth0 actually refreshes the token)
    const tokenWatcher = setTimeout(updateAuthToken, 25 * 60 * 1000);
    return () => {
      clearInterval(tokenWatcher);
    };
  }, [getAccessTokenSilently, getIdTokenClaims, isAuthenticated, isLoading]);


  // When ID token changes, update convex auth
  useEffect(() => {
    if (idToken) {
      convex.setAuth(idToken);
      const createUser = convex.mutation('user/create');
      createUser()
        .then((convexUser) => {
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
  }, [idToken]);

  return <ConvexProvider client={convex}>
    <ConvexUserContext.Provider value={convexUser}>
      {children}
    </ConvexUserContext.Provider>
  </ConvexProvider>
}
