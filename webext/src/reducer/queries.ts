import { normalizeOrigin } from '../permission.js';

export async function getCurrentSite(): Promise<string | null> {
  const [tab] = await chrome.tabs.query({
    active: true,
    currentWindow: true,
  });
  const url = tab?.url;
  if (!url) {
    console.warn('No tab URL', { tab });
    return null;
  }
  const origin = normalizeOrigin(url);
  if (!origin.startsWith('http')) {
    console.info('Ignoring active tab site ' + origin);
    return null;
  }
  return origin;
}
