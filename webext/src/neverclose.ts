import { urlMatches } from './pagerules.js';
import { getValue, NeverCloseUrlsKey, setValue } from './storage.js';

export async function getNeverCloseUrls(): Promise<string[]> {
  return ((await getValue(NeverCloseUrlsKey)) as string[]) ?? [];
}

export async function setNeverCloseUrls(urls: string[]): Promise<void> {
  await setValue(NeverCloseUrlsKey, urls);
}

export function isAllowedToClose(
  neverCloseUrls: string[],
  url: string,
): boolean {
  return !neverCloseUrls.some((pattern) => urlMatches(pattern, url));
}
