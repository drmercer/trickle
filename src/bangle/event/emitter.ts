export function emitter<
  Listeners extends Record<string, (...args: unknown[]) => void>,
>() {
  const listeners: {
    [E in keyof Listeners]?: Listeners[E][];
  } = {};

  function on<E extends keyof Listeners & string>(
    event: E,
    listener: Listeners[E],
  ): Listeners[E] {
    if (!listeners[event]) {
      listeners[event] = [];
    }
    listeners[event]?.push(listener);
    return listener;
  }

  function off<E extends keyof Listeners & string>(
    event: E,
    listener: Listeners[E],
  ): void {
    listeners[event] = listeners[event]?.filter((l) => l !== listener);
  }

  function dispatch<E extends keyof Listeners & string>(
    event: E,
    args: Parameters<Listeners[E]>,
  ) {
    // Don't use for-const-of because Bangle makes the const a let (so it mutates each time the loop loops)
    listeners[event]?.forEach((l) => {
      try {
        const result = l.apply(null, args);
        Promise.resolve(result).catch((err) => {
          console.log(`Caught async error in '${event}' listener`, err);
        });
      } catch (err) {
        console.log(`Caught error in '${event}' listener`, err);
      }
    });
  }

  return {
    on,
    off,
    dispatch,
  };
}
