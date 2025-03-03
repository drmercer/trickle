export const CurrentTask = 'currentTask';
export const PageRulesKey = 'pageRules';
export const NeverCloseUrlsKey = 'neverCloseUrls';

/**
 * Not shared because the history includes URLs, which are sensitive
 */
export const TaskHistory = 'taskHistory';

export async function setValue(key: string, value: unknown) {
  await chrome.storage.local.set({ [key]: value });
}

export async function getValues(...keys: string[]): Promise<unknown[]> {
  const result = await chrome.storage.local.get(keys);
  return keys.map((key) => result[key]);
}

export async function getValue(
  key: string,
  fallback: unknown = undefined,
): Promise<unknown> {
  const [value] = await getValues(key);
  return value === undefined ? fallback : value;
}
