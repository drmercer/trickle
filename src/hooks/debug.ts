import { useCallback, useEffect, useRef } from 'react';

export function useDebug(): boolean {
  return (
    !!globalThis.window &&
    new URL(window.location.href).searchParams.has('debug')
  );
}

interface SafeEffectInfo {
  lastCallTimes: number[];
}

const useSafeEffect_: typeof useEffect = function (effect, deps) {
  const ref = useRef<SafeEffectInfo>();
  useEffect(() => {
    const info: SafeEffectInfo = (ref.current = ref.current || {
      lastCallTimes: [],
    });
    const now = Date.now();
    info.lastCallTimes = info.lastCallTimes
      .concat([now])
      .filter((t) => t > Date.now() - 5000);
    if (info.lastCallTimes.length >= 20) {
      console.error(
        'Effect is being called suspiciously often! (20 times in 5 seconds)',
      );
      alert(
        'An effect is being called suspiciously often! (20 times in 5 seconds)',
      );
      debugger;
    }
    return effect();
  }, [
    ref,
    effect,
    // eslint-disable-next-line react-hooks/exhaustive-deps
    ...(deps || []),
  ]);
};

export const useSafeEffect: typeof useEffect =
  import.meta.env.NODE_ENV !== 'development' ? useEffect : useSafeEffect_;

export function useLogChanges(tag: string, x: unknown): void {
  useEffect(() => {
    console.log(`${tag} value changed`, x);
  }, [tag, x]);
}

export function useLogCalls<F extends Function>(tag: string, f: F): F {
  // eslint-disable-next-line no-restricted-syntax
  return useCallback(
    (...args: any[]): any => {
      console.log(`${tag} called with`, args);
      return f(...args);
    },
    [f, tag],
  ) as any;
}

export function useLogValues(...args: unknown[]) {
  useEffect(() => {
    console.log(...args);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, args);
}
