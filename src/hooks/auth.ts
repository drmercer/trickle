import { useAuth0 } from '@auth0/auth0-react';
import { useCallback, useContext } from 'react';
import { ConvexUserContext } from '../components/providers/AppProviders';

export function useAuthState() {
  const { isAuthenticated, isLoading, user, loginWithRedirect, logout, ...rest } = useAuth0();
  const convexUser = useContext(ConvexUserContext);
  const tokenIsSet = !!convexUser;
  const logOut = useCallback(() => {
    return logout({
      returnTo: window.location.href,
    })
  }, [logout]);
  return {
    isAuthed: isAuthenticated && tokenIsSet,
    isLoading: isLoading ? 'Auth0 is loading' : (isAuthenticated && !tokenIsSet) ? 'Waiting for token' : false,
    logIn: loginWithRedirect,
    auth0User: user,
    convexUser,
    logOut,
    ...rest,
  };
}

export function useAuthedUser() {
  const { isAuthed, auth0User, convexUser, logOut } = useAuthState();
  if (!isAuthed) {
    throw new Error('Cannot use useAuthedUser here! Need to ensure the user is logged in before rendering this component. Try wrapping this page in LoggedInPage');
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
