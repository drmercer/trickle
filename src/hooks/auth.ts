import { useAuth0 } from '@auth0/auth0-react';
import { useConvexAuth } from 'convex/react';
import { useCallback, useContext } from 'react';
import { ConvexUserContext } from '../components/providers/AppProviders';

export function useAuthState() {
  const {
    user,
    isLoading: auth0IsLoading,
    loginWithRedirect,
    logout,
    ...rest
  } = useAuth0();
  const { isAuthenticated, isLoading } = useConvexAuth();
  const convexUser = useContext(ConvexUserContext);
  const tokenIsSet = !!convexUser;
  const logIn = useCallback(() => {
    loginWithRedirect();
  }, [loginWithRedirect]);
  const logOut = useCallback(() => {
    return logout({
      logoutParams: {
        returnTo: window.location.href,
      },
    });
  }, [logout]);
  return {
    isAuthed: isAuthenticated && tokenIsSet,
    isLoading: auth0IsLoading
      ? 'Auth0 is loading'
      : isLoading
      ? 'Convex auth is loading'
      : isAuthenticated && !tokenIsSet
      ? 'Waiting for token'
      : false,
    logIn,
    auth0User: user,
    convexUser,
    logOut,
    ...rest,
  };
}

export function useAuthedUser() {
  const { isAuthed, auth0User, convexUser, logOut } = useAuthState();
  if (!isAuthed) {
    throw new Error(
      'Cannot use useAuthedUser here! Need to ensure the user is logged in before rendering this component. Try wrapping this page in LoggedInPage',
    );
  }
  if (!auth0User) {
    throw new Error('Missing auth0User - wat');
  }
  if (!convexUser) {
    throw new Error('Missing convexUser - wat');
  }
  return {
    user: {
      ...auth0User,
      ...convexUser,
    },
    logOut,
    isDeveloper: auth0User.email?.endsWith('@danmercer.net') ?? false,
  };
}
