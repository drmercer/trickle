import { useCallback, useEffect, useRef } from "react";
import { isTempTaskId, Task } from "../types/task";

export function usePauseAnimationsWhile(enableAutoAnimate: (enabled: boolean) => void): (f: () => void) => void {
  return useCallback((f) => {
    enableAutoAnimate(false);
    Promise.resolve(f()).then(() => enableAutoAnimate(true));
  }, [enableAutoAnimate])
}

export function usePauseAnimationsWhenNewTasks(tasks: Task[], enableAutoAnimate: (enabled: boolean) => void) {
  const pauseAnimationsWhile = usePauseAnimationsWhile(enableAutoAnimate);
  const hasTempId = tasks.some(t => isTempTaskId(t._id));
  // we use this ref to track when hasTempId changes from true to false
  const hadTempId = useRef(false);

  useEffect(() => {
    if (hadTempId.current && !hasTempId) {
      pauseAnimationsWhile(() => Promise.resolve());
    }
    hadTempId.current = hasTempId;
  }, [hasTempId, pauseAnimationsWhile])

  // in case it's useful for the caller, too
  return pauseAnimationsWhile;
}

export function useCombinedEnableFns(...enableFns: ((enabled: boolean) => void)[]) {
  return useCallback((enable: boolean) => {
    for (const enableFn of enableFns) {
      try {
        enableFn(enable);
      } catch (err) {
        console.warn(`Caught err calling enableFn`, err, enableFn);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...enableFns]);
}
