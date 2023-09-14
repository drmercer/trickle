// NO IMPORTS in this file! This file is symlinked in both the main (Next.js) project and the webext project.

// export const TRICKLE_ORIGIN: string = 'https://trickle.danmercer.net'
export const TRICKLE_ORIGIN = 'http://localhost:3000';

export const WEBEXT_ORIGIN =
  'chrome-extension://cllecnkeahciifeolbdbnhjiffocpbfa';

const kind = 'TricklePopupMessage';

export interface DataStore {
  currentSite: string | null;
  storage: {
    siteSettings: {
      [origin: string]: {
        // TODO nothing here yet
      };
    };
  };
  sitesWithContentScripts: string[];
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
          rej(new Error(e.data.answer));
        }
        window.removeEventListener('message', listener);
      }
    };
    window.addEventListener('message', listener);
  });
  target.postMessage(
    {
      kind,
      messageId,
      question,
    },
    origin,
  );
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
        (e.source as Window)?.postMessage(
          {
            messageId,
            success: true,
            answer,
          },
          origin,
        );
      } catch (err) {
        (e.source as Window)?.postMessage(
          {
            messageId,
            success: false,
            answer: String(err),
          },
          origin,
        );
      }
    }
  };
  window.addEventListener('message', listener);
  return () => window.removeEventListener('message', listener);
}

export async function makeCallAsTrickle(
  question: WebextAction,
): Promise<WebextActionResult> {
  try {
    return await makeCall(window.parent, WEBEXT_ORIGIN, question);
  } catch (err) {
    console.error(`Error dispatching ${question.action} action`, err);
    return {
      success: false,
    };
  }
}

export function receiveCallsAsWebext(
  handler: (question: WebextAction) => Promise<WebextActionResult>,
) {
  receiveCalls(TRICKLE_ORIGIN, handler);
}

export type WebextAction =
  | { action: 'GetStore' }
  | { action: 'AddSite'; origin: string };

export interface WebextActionResult {
  updatedStore?: DataStore;
  success: boolean;
  // TODO add failure message
}
