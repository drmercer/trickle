export function mapValues<K extends string, V1, V2>(
  o: Record<K, V1>,
  f: (v: V1, k: K) => V2,
) {
  return Object.fromEntries(
    Object.entries<V1>(o).map(([k, v]) => [k, f(v, k as K)]),
  );
}

export function recordEntries<K extends string, V>(
  o: Record<K, V>,
): [k: K, v: V][] {
  return Object.entries(o) as [K, V][];
}
