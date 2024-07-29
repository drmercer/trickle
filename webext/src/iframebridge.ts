import { TRICKLE_ORIGIN, receiveCallsAsWebext } from './shared.js';
import { reducerMessageHandler } from './reducer/reducer.js';

receiveCallsAsWebext({
  ReducerAction: reducerMessageHandler,
  HelloWorld: async ({ message }) => {
    console.log('Received test message: ' + message);
    return message.length;
  },
});

const trickleUrl = new URL(import.meta.url).searchParams.get('url');
const iframe = document.querySelector('iframe')!;
iframe.src = `${TRICKLE_ORIGIN}/webext${trickleUrl}`;
iframe.onload = () => console.log('iframe loaded!');
iframe.onerror = () => console.log('iframe errored!');
