import { TRICKLE_ORIGIN, receiveCallsAsWebext } from './shared.js';
import { reducerMessageHandler } from './reducer/reducer.js';

receiveCallsAsWebext({
  ReducerAction: reducerMessageHandler,
  async Init({}) {
    console.log('Received init call');
    return {
      version: chrome.runtime.getManifest().version,
      supportedQuestionTypes: Object.keys(this),
    };
  },
});

const trickleUrl = new URL(import.meta.url).searchParams.get('url');
const iframe = document.querySelector('iframe')!;
iframe.src = `${TRICKLE_ORIGIN}/webext${trickleUrl}`;
iframe.onload = () => console.log('iframe loaded!');
iframe.onerror = () => console.log('iframe errored!');
