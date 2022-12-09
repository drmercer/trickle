import { TRICKLE_ORIGIN, receiveCallsAsWebext } from './shared.js';
import { reducerMessageHandler } from './reducer/reducer.js';

receiveCallsAsWebext(reducerMessageHandler);

const trickleUrl = document.querySelector('input')!.value;
const iframe = document.querySelector('iframe')!;
iframe.src = `${TRICKLE_ORIGIN}/webext${trickleUrl}`;
iframe.onload = () => console.log('iframe loaded!');
iframe.onerror = () => console.log('iframe errored!');
