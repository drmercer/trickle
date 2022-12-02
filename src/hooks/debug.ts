import { useEffect, useRef } from 'react';
import { useRouter } from "next/router";

export function useDebug(): boolean {
  const router = useRouter();
  return !!router.query['debug']?.length;
}

interface SafeEffectInfo {
  lastCallTimes: number[]
}

const _useSafeEffect: typeof useEffect = function (effect, deps) {
  const ref = useRef<SafeEffectInfo>();
  useEffect(() => {
    const info: SafeEffectInfo = ref.current = ref.current || {
      lastCallTimes: [],
    };
    const now = Date.now();
    info.lastCallTimes = info.lastCallTimes.concat([now]).filter(t => t > Date.now() - 5000);
    console.log('Last call times', info.lastCallTimes);
    if (info.lastCallTimes.length >= 20) {
      console.error('Effect is being called suspiciously often! (20 times in 5 seconds)');
      alert('An effect is being called suspiciously often! (20 times in 5 seconds)');
      debugger;
    }
    return effect();
  }, [
    ref,
    effect,
    // eslint-disable-next-line react-hooks/exhaustive-deps
    ...(deps || []),
  ])
}

export const useSafeEffect: typeof useEffect = process.env.NODE_ENV !== 'development' ? useEffect : _useSafeEffect;
