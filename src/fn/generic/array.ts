import { getOrSetDefault } from "./map";
import { Truthy } from "../../utils/guards";

export function* range(start: number, end: number, step?: number): Generator<number, void, unknown> {
  step = step ?? 1; // for Bangle support
  for (let i = start; i < end; i += step) {
    yield i;
  }
}

export function rangeArr(start: number, end: number, step?: number): number[] {
  return Array.from(range(start, end, step));
}

export const isNotIn = <T>(arr: readonly T[]) => (el: T) => !arr.includes(el);

export function arrayEqual<T>(a: readonly T[], b: readonly T[]) {
  const aLength = a.length;
  if (aLength !== b.length) {
    return false;
  }
  for (let i = 0; i < a.length; i++) {
    if (a[i] !== b[i]) {
      return false;
    }
  }
  return true;
}

/**
 * Roughly equivalent to this syntax, if this was allowed:
 * ```ts
 * const [...init, last] = a;
 * ```
 */
export function last<T>(a: readonly T[]): [init: T[], last: T | undefined] {
  const init = a.slice(0, -1);
  const last = a[a.length - 1];
  return [init, last];
}

export function partition<T, U>(a: readonly (T | U)[], p: (e: T | U) => e is T): [trueEls: T[], falseEls: U[]]
export function partition<T>(a: readonly T[], p: (t: T) => boolean): [trueEls: T[], falseEls: T[]] {
  const tru: T[] = [];
  const fals: T[] = [];
  for (const t of a) {
    if (p(t)) {
      tru.push(t);
    } else {
      fals.push(t);
    }
  }
  return [tru, fals];
}

export function groupBy<T, K>(a: readonly T[], f: (t: T) => K): Map<K, T[]> {
  const grouped = new Map<K, T[]>();
  for (const t of a) {
    const k = f(t);
    const group = getOrSetDefault(grouped, k, () => []);
    group.push(t);
  }
  return grouped;
}

export function toMap<T, K>(a: readonly T[], f: (t: T) => K): Map<K, T> {
  const grouped = new Map<K, T>();
  for (const t of a) {
    const k = f(t);
    grouped.set(k, t);
  }
  return grouped;
}

export function takeWhile<T>(a: readonly T[], p: (t: T) => boolean): T[] {
  const result: T[] = [];
  let i = 0;
  while (i < a.length && p(a[0])) {
    result.push(a[0]);
    i++;
  }
  return result;
}

export function dropWhile<T>(a: readonly T[], p: (t: T) => boolean): T[] {
  return [...dropWhileIter<T>(a, p)];
}

export function* dropWhileIter<T>(a: readonly T[], p: (t: T) => boolean): Generator<T, void> {
  let found = false;
  for (const t of a) {
    if (found || !p(t)) {
      found = true;
      yield t;
    }
  }
}

export function headIfArray<T>(t: T[] | T | undefined): T | undefined {
  if (Array.isArray(t)) {
    return t[0];
  } else {
    return t;
  }
}

export function findTruthy<T, R>(ts: T[], f: (t: T) => R): Truthy<R> | undefined {
  for (const t of ts) {
    const r = f(t);
    if (r) {
      return r as Truthy<R>;
    }
  }
  return undefined;
}
