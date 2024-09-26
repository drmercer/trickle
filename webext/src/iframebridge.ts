import { findRequiredTags, getPageRules, setPageRules } from './pagerules.js';
import { TRICKLE_ORIGIN, receiveCallsFromIframeToWebext } from './shared.js';
import { getCurrentTask } from './task.js';

receiveCallsFromIframeToWebext({
  async Init() {
    console.log('Received init call');
    return {
      version: chrome.runtime.getManifest().version,
      supportedQuestionTypes: Object.keys(this),
    };
  },
  async GetBlockedPage() {
    const url = new URL(location.href).searchParams.get('url') ?? '';
    const pageRules = await getPageRules();
    const requiredTags = findRequiredTags(pageRules, url);
    return {
      url,
      requiredTags,
      task: await getCurrentTask(),
    };
  },
  async GetSettings() {
    return {
      rules: await getPageRules(),
    };
  },
  async SetPageRules({ rules }) {
    await setPageRules(rules);
  },
});

const trickleUrl = new URL(import.meta.url).searchParams.get('url');
const iframe = document.querySelector('iframe')!;
iframe.src = `${TRICKLE_ORIGIN}/webext${trickleUrl}`;
iframe.onload = () => console.log('iframe loaded!');
iframe.onerror = () => console.log('iframe errored!');
