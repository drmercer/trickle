import { TRICKLE_ORIGIN, receiveCallsAsWebext } from './shared.js';
import { reducerMessageHandler } from './reducer/reducer.js';

receiveCallsAsWebext(reducerMessageHandler);

const iframe = document.querySelector('iframe')!;
iframe.src = `${TRICKLE_ORIGIN}/webext/popup`;
iframe.onload = () => console.log('iframe loaded!');
iframe.onerror = () => console.log('iframe errored!');
