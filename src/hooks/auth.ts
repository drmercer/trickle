import { useAuth0, User } from '@auth0/auth0-react';
import { useCallback } from 'react';

export function useAuthedUser(): User {
  const { isAuthenticated, user, logout } = useAuth0();
  if (!isAuthenticated || !user) {
    throw new Error('Cannot use useAuthedUser here! Need to ensure the user is logged in before rendering this component.');
  }
  const logOut = useCallback(() => {
    return logout({
      returnTo: window.location.href,
    })
  }, [logout]);
  return {
    user,
    logOut,
  };
}
