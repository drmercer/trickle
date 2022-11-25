import { TRICKLE_ORIGIN, TricklePopupMessage, TricklePopupResult, receiveCallsAsWebext } from './shared.js';
import { registerContentScriptsForOrigin, requestPermissionForOrigin } from "./permission.js";

receiveCallsAsWebext(handleMessage);

const iframe = document.querySelector('iframe')!;
iframe.src = `${TRICKLE_ORIGIN}/webext/popup`;
iframe.onload = () => console.log('iframe loaded!');
iframe.onerror = () => console.log('iframe errored!');

async function handleMessage(msg: TricklePopupMessage): Promise<TricklePopupResult> {
  if (msg.action === 'AddSite') {
    const origin: string = msg.origin;
    try {
      console.log(`Requesting permission for: ${origin}\n`);
      const hasPermission = await requestPermissionForOrigin(origin);
      console.log(`Has permission: ${hasPermission}\n`);
      if (hasPermission) {
        await registerContentScriptsForOrigin(origin);
        console.log(`Registered content scripts: ${origin}\n`);
      }
      return { action: msg.action, added: true };
    } catch (err) {
      console.error(`Caught error: ${err}\n`);
      return { action: msg.action, added: false };
    }
  } else if (msg.action === 'SaveGrant') {
    throw new Error('not yet implemented');
  } else {
    throw new Error('Unrecognized action type: ' + (msg as any).action);
  }
}
