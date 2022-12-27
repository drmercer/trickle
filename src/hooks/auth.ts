import { useAuth0 } from '@auth0/auth0-react';
import { useCallback } from 'react';
import { useQuery } from '../../convex/_generated/react';

export function useAuthedUser() {
  const auth0 = useAuth0();
  const { isAuthenticated, user, logout } = auth0;
  if (!isAuthenticated) {
    throw new Error('Cannot use useAuthedUser here! Need to ensure the user is logged in before rendering this component. Try wrapping this page in LoggedInPage');
  }
  if (!user) {
    throw new Error('Missing user - wat');
  }
  // TODO(someday) add a useQueryWithAuth hook to generalize this
  const convexUser = useQuery('user/current', null);
  const logOut = useCallback(() => {
    return logout({
      returnTo: window.location.href,
    })
  }, [logout]);
  return {
    user: {
      ...user,
      ...convexUser,
    },
    logOut,
  };
}
