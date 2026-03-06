import * as history from './history.js';
import * as pagerules from './pagerules.js';
import { TRICKLE_ORIGIN } from './shared.js';

Object.assign(self, {
  // eslint-disable-next-line no-restricted-syntax
  trickle: Object.assign((self as any)['trickle'] ?? {}, {
    history,
    origin: TRICKLE_ORIGIN,
    pagerules,
  }),
});
console.log('Trickle extension debug tools loaded');

if (TRICKLE_ORIGIN.includes('localhost')) {
  chrome.runtime.onInstalled.addListener(async () => {
    // reload Trickle tabs
    const tabs = await chrome.tabs.query({
      url: TRICKLE_ORIGIN + '/*',
    });
    for (const tab of tabs) {
      if (tab.id) {
        await chrome.tabs.reload(tab.id);
        console.log('Reloaded Trickle tab', tab);
      } else {
        console.warn('Could not reload Trickle tab', tab);
      }
    }
  });
}
