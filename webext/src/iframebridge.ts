import { findRequiredTags, HardcodedPageRules } from './pagerules.js';
import { TRICKLE_ORIGIN, receiveCallsAsWebext } from './shared.js';
import { getCurrentTask } from './task.js';

receiveCallsAsWebext({
  async Init() {
    console.log('Received init call');
    return {
      version: chrome.runtime.getManifest().version,
      supportedQuestionTypes: Object.keys(this),
    };
  },
  async GetBlockedPage() {
    const url = new URL(location.href).searchParams.get('url') ?? '';
    const requiredTags = findRequiredTags(HardcodedPageRules, url);
    return {
      url,
      requiredTags,
      task: await getCurrentTask(),
    };
  },
});

const trickleUrl = new URL(import.meta.url).searchParams.get('url');
const iframe = document.querySelector('iframe')!;
iframe.src = `${TRICKLE_ORIGIN}/webext${trickleUrl}`;
iframe.onload = () => console.log('iframe loaded!');
iframe.onerror = () => console.log('iframe errored!');
