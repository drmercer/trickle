import { useCallback } from 'react';
import { delay } from '../utils/async';

export function usePauseAnimationsWhile(
  enableAutoAnimate: (enabled: boolean) => void,
): (f: () => void | Promise<unknown>) => void {
  return useCallback(
    (f) => {
      enableAutoAnimate(false);
      Promise.resolve(f())
        .then(() => delay(0)) // give React time to update the DOM
        .then(() => enableAutoAnimate(true));
    },
    [enableAutoAnimate],
  );
}

export function useCombinedEnableFns(
  ...enableFns: ((enabled: boolean) => void)[]
) {
  return useCallback(
    (enable: boolean) => {
      for (const enableFn of enableFns) {
        try {
          enableFn(enable);
        } catch (err) {
          console.warn('Caught err calling enableFn', err, enableFn);
        }
      }
      // eslint-disable-next-line react-hooks/exhaustive-deps
    },
    [...enableFns],
  );
}
