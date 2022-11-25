// NO IMPORTS in this file! This file is symlinked in both the main (Next.js) project and the webext project.

export const TRICKLE_ORIGIN: string = 'https://trickle.danmercer.net'
// export const TRICKLE_ORIGIN = 'http://localhost:3000'

export const WEBEXT_ORIGIN = 'chrome-extension://cllecnkeahciifeolbdbnhjiffocpbfa';

const kind = 'TricklePopupMessage';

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
) {
  window.addEventListener('message', async (e) => {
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
  });
}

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
  | { action: 'SaveGrant', grantKey: string }
  | { action: 'AddSite', origin: string }

export type TricklePopupResult =
  | { action: 'SaveGrant' }
  | { action: 'AddSite', added: boolean }
