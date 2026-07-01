import { useAuth0 } from '@auth0/auth0-react';
import { useConvexAuth } from 'convex/react';
import { useCallback, useContext, useEffect, useMemo } from 'react';
import { ConvexUserContext } from '../components/providers/AppProviders';
import { LocalCacheContext, useCachedIfNullish } from './localstorage';
import { defer } from '../utils/async';

const ConvexUserCacheKey = 'convexUser';
const Auth0UserCacheKey = 'auth0User';

export function useAuthState() {
  const {
    user: auth0User,
    isLoading: auth0IsLoading,
    loginWithRedirect,
    loginWithPopup,
    logout,
    ...rest
  } = useAuth0();
  const { isAuthenticated, isLoading: convexIsLoading } = useConvexAuth();

  const convexUser = useContext(ConvexUserContext);
  const cache = useContext(LocalCacheContext);

  const tokenIsSet = !!convexUser;
  const logIn = useCallback(
    (args?: { newTab?: boolean }) => {
      if (args?.newTab) {
        window.open(window.location.href, '_blank');
        return;
      }
      if (window.top === window) {
        loginWithRedirect();
      } else {
        loginWithPopup();
      }
    },
    [loginWithRedirect, loginWithPopup],
  );
  const logOut = useCallback(() => {
    cache.clear();
    return logout({
      logoutParams: {
        returnTo: window.location.origin,
      },
    });
  }, [logout, cache]);

  const cachedConvexUser = useCachedIfNullish(ConvexUserCacheKey, convexUser);
  const cachedAuth0User = useCachedIfNullish(Auth0UserCacheKey, auth0User);

  const isAuthed = isAuthenticated && tokenIsSet;

  const isLoading = auth0IsLoading
    ? 'Auth0 is loading'
    : convexIsLoading
      ? 'Convex auth is loading'
      : isAuthenticated && !tokenIsSet
        ? 'Waiting for token'
        : false;

  // We only trust the cache data while auth is loading
  const isAuthedOrCached =
    isAuthed || (!!cachedConvexUser && !!cachedAuth0User && !!isLoading);

  const { resolve: resolveAuth, promise: authPromise } = useMemo(() => {
    const deferred = defer<void>();
    const promise = deferred.promise.then(() =>
      console.log('authPromise resolved!'),
    );
    return {
      ...deferred,
      promise,
    };
  }, []);
  useEffect(() => {
    if (isAuthed || isLoading === false) {
      resolveAuth();
    }
  }, [isAuthed, isLoading, resolveAuth]);

  return {
    isAuthedOrCached,
    isLoadingAndNotCached: !isAuthedOrCached && isLoading,
    isAuthed,
    isLoading,
    logIn,
    auth0User: cachedAuth0User,
    convexUser: cachedConvexUser,
    logOut,
    authPromise,
    ...rest,
  };
}

export function useAuthedUser() {
  const { auth0User, convexUser, logOut, isAuthedOrCached } = useAuthState();

  if (!isAuthedOrCached || !convexUser || !auth0User) {
    return {
      user: null,
      logOut,
      isDeveloper: false,
    };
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

// uses a persistent device ID stored in localStorage
export function useDeviceId(): string {
  return useMemo(() => {
    const deviceId = localStorage.getItem('deviceId');
    if (deviceId) {
      return deviceId;
    }
    const newDeviceId = Math.random().toString(36).substring(2, 10);
    localStorage.setItem('deviceId', newDeviceId);
    return newDeviceId;
  }, []);
}
