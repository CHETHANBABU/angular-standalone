/**
 * Generic, type-safe debounce: delays calling `fn` until `waitMs` has passed
 * since the LAST call. Typical use: search box, window resize, autosave.
 */
export interface Debounced<A extends unknown[]> {
  (...args: A): void;
  cancel(): void;
  flush(): void;
}

export function debounce<A extends unknown[]>(
  fn: (...args: A) => void,
  waitMs = 300,
  options: { leading?: boolean } = {},
): Debounced<A> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  let lastArgs: A | undefined;

  const debounced = ((...args: A) => {
    lastArgs = args;
    const callNow = options.leading && timer === undefined;
    clearTimeout(timer);
    timer = setTimeout(() => {
      timer = undefined;
      if (!options.leading && lastArgs) fn(...lastArgs);
      lastArgs = undefined;
    }, waitMs);
    if (callNow) fn(...args);
  }) as Debounced<A>;

  debounced.cancel = () => { clearTimeout(timer); timer = undefined; lastArgs = undefined; };
  debounced.flush = () => {
    if (timer !== undefined && lastArgs) {
      clearTimeout(timer); timer = undefined;
      const args = lastArgs; lastArgs = undefined;
      fn(...args);
    }
  };
  return debounced;
}

/** Throttle = call at most once per interval (compare with debounce). */
export function throttle<A extends unknown[]>(fn: (...args: A) => void, intervalMs = 300) {
  let last = 0;
  return (...args: A) => {
    const now = Date.now();
    if (now - last >= intervalMs) { last = now; fn(...args); }
  };
}
