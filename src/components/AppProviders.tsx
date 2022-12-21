import { ReactNode, useEffect } from "react";
import { ConvexProvider, ConvexReactClient } from 'convex/react'
import clientConfig from "../../convex/_generated/clientConfig";
import convexConfig from "../../convex.json";
import { Auth0Provider, useAuth0 } from "@auth0/auth0-react";
import { API } from "../../convex/_generated/api";
import { AlertsProvider } from "./providers/AlertsProvider";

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

interface MaybeAuthedConvexProviderProps {
  children: ReactNode
}

function MaybeAuthedConvexProvider({ children }: MaybeAuthedConvexProviderProps) {
  const { isAuthenticated, getIdTokenClaims } = useAuth0();

  useEffect(() => {
    async function updateAuthToken() {
      if (isAuthenticated) {
        const idTokenClaims = await getIdTokenClaims()
        const token = idTokenClaims?.__raw
        if (!token) {
          console.error('isAuthenticated is true, but no ID token found!');
          convex.clearAuth();
        } else {
          convex.setAuth(token);
          const createUser = convex.mutation('user/create');
          try {
            await createUser()
          } catch (e) {
            console.error(`Failed to get/create convex user :(`, e);
          }
        }
      } else {
        convex.clearAuth();
      }
    }
    updateAuthToken()
      .catch(err => console.error(`updateAuthToken failed!`, err));
  }, [getIdTokenClaims, isAuthenticated])

  return <ConvexProvider client={convex}>
    {children}
  </ConvexProvider>
}
