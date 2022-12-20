export function getOrSetDefault<K, V>(m: Map<K, V>, key: K, def: () => V): V {
  const result = m.get(key);
  if (result !== undefined) {
    return result;
  } else {
    const d = def();
    m.set(key, d);
    return d;
  }
}
