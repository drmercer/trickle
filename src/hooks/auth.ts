import { useMemo } from 'react';

export function useAuthState() {
  const logIn = () => {};
  const logOut = () => {};

  return {
    isAuthedOrCached: true,
    isLoadingAndNotCached: false,
    isAuthed: true,
    isLoading: false,
    logIn,
    logOut,
    authPromise: Promise.resolve(),
  };
}

export function useAuthedUser() {
  const { logOut } = useAuthState();

  return {
    user: null,
    logOut,
    isDeveloper: false,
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
