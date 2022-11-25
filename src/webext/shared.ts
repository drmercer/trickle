// NO IMPORTS in this file! This file is symlinked in both the main (Next.js) project and the webext project.

export const TRICKLE_ORIGIN: string = 'https://trickle.danmercer.net'
// export const TRICKLE_ORIGIN = 'http://localhost:3000'

export const WEBEXT_ORIGIN = 'chrome-extension://cllecnkeahciifeolbdbnhjiffocpbfa';

const kind = 'TricklePopupMessage';

export interface DataStore {
  sites: {
    [origin: string]: {
      contentScriptsActive: boolean,
    }
  }
}

export async function makeCall(
  target: Window,
  origin: string,
  question: unknown,
): Promise<any> {
  const messageId = Math.random().toString(36).slice(2);
  const resultPromise = new Promise<unknown>((res, rej) => {
    const listener = (e: MessageEvent) => {
      if (e.data.messageId === messageId) {
        if (e.data.success) {
          res(e.data.answer);
        } else {
          rej(new Error(e.data.answer))
        }
        window.removeEventListener('message', listener);
      }
    };
    window.addEventListener('message', listener);
  })
  target.postMessage({
    kind,
    messageId,
    question,
  }, origin);
  return await resultPromise;
}

export function receiveCalls(
  origin: string,
  handler: (question: any) => Promise<any>,
): () => void {
  const listener = async (e: MessageEvent) => {
    console.log('Recieved message from ' + e.origin, e.data);
    if (e.origin === origin && e.data?.kind === kind) {
      const messageId: string = e.data.messageId;
      try {
        const answer = await handler(e.data.question);
        (e.source as Window)?.postMessage({
          messageId,
          success: true,
          answer,
        }, origin);
      } catch (err) {
        (e.source as Window)?.postMessage({
          messageId,
          success: false,
          answer: String(err),
        }, origin);
      }
    }
  };
  window.addEventListener('message', listener);
  return () => window.removeEventListener('message', listener);
}

// Trickle to webext

export async function makeCallAsTrickle(
  question: TricklePopupMessage,
): Promise<TricklePopupResult> {
  return await makeCall(
    window.parent,
    WEBEXT_ORIGIN,
    question,
  );
}

export function receiveCallsAsWebext(
  handler: (question: TricklePopupMessage) => Promise<TricklePopupResult>,
) {
  receiveCalls(
    TRICKLE_ORIGIN,
    handler,
  );
}

export type TricklePopupMessage =
  | { action: 'AddSite', origin: string }
  | { action: 'GetCurrentSite' }
  | { action: 'GetStore' }
  | { action: 'UpdateStore', patch: Partial<DataStore> }

export type TricklePopupResult =
  | { action: 'AddSite' }
  | { action: 'GetCurrentSite', origin: string }
  | { action: 'GetStore', store: DataStore }
  | { action: 'UpdateStore', updatedStore: DataStore }

// Webext to Trickle

export async function makeCallAsWebext(
  target: Window,
  question: WebextMessage,
): Promise<WebextMessageResult> {
  return await makeCall(
    target,
    TRICKLE_ORIGIN,
    question,
  );
}

export function receiveCallsAsTrickle(
  handler: (question: WebextMessage) => Promise<WebextMessageResult>,
): () => void {
  return receiveCalls(
    WEBEXT_ORIGIN,
    handler,
  );
}

export type WebextMessage =
  | { action: 'NotifyStoreChanged', updatedStore: DataStore }

export type WebextMessageResult =
  | { action: 'NotifyStoreChanged' }
