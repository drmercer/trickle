import { createContext, ReactElement, ReactNode, useEffect, useState } from "react";
import { ConvexReactClient } from 'convex/react'
import { ConvexProviderWithAuth0 } from 'convex/react-auth0';
import convexConfig from "../../../convex.json";
import { useAuth0 } from "@auth0/auth0-react";
import { API } from "../../../convex/_generated/api";
import { AlertsProvider } from "./AlertsProvider";
import { User } from "../../types/user";
import { SavingStateProvider } from "./SavingStateProvider";

export interface AppProvidersProps {
  children: ReactNode
}

const convex = new ConvexReactClient<API>(process.env.NEXT_PUBLIC_CONVEX_URL!);

export function AppProviders({ children }: AppProvidersProps) {
  return <ConvexProviderWithAuth0AndLoggedOutState
    authInfo={convexConfig.authInfo[0]}
    client={convex}
  >
    <ConvexUserProvider>
      <AlertsProvider>
        <SavingStateProvider>
          {children}
        </SavingStateProvider>
      </AlertsProvider>
    </ConvexUserProvider>
  </ConvexProviderWithAuth0AndLoggedOutState>
}

interface ConvexProviderWithAuth0PropsAndLoggedOutState extends Omit<Parameters<typeof ConvexProviderWithAuth0>[0], 'loggedOut'> {
  children: ReactElement
}

/**
 * https://docs.convex.dev/using/auth#app-with-a-logged-out-mode
 */
function ConvexProviderWithAuth0AndLoggedOutState(props: ConvexProviderWithAuth0PropsAndLoggedOutState) {
  return <ConvexProviderWithAuth0 {...props} loggedOut={props.children}>
    {props.children}
  </ConvexProviderWithAuth0>
}

export const ConvexUserContext = createContext<User | undefined>(undefined);

interface ConvexUserProviderProps {
  children: ReactNode
}

/**
 * https://docs.convex.dev/using/auth#storing-users-in-convex
 */
function ConvexUserProvider({ children }: ConvexUserProviderProps) {
  const { isAuthenticated } = useAuth0();

  const [convexUser, setConvexUser] = useState<User | undefined>(undefined);

  // when auth0 state changes, tell Convex and create the user
  useEffect(() => {
    if (isAuthenticated) {
      convex.mutation('user/create')()
        .then((convexUser) => {
          console.log('Got Convex user');
          setConvexUser(convexUser);
        }, e => {
          console.warn(`Failed to get/create Convex user`, e);
          setConvexUser(undefined);
        })
    } else {
      setConvexUser(undefined);
    }
    return () => {
      setConvexUser(undefined);
    }
  }, [isAuthenticated]);


  return <ConvexUserContext.Provider value={convexUser}>
    {children}
  </ConvexUserContext.Provider>
}
