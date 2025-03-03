// NO IMPORTS in this file! This file is symlinked in both the main project and the webext project.

// export const TRICKLE_ORIGIN: string = 'https://trickle.danmercer.net'
export const TRICKLE_ORIGIN = 'http://trickle.localhost:3000';

export const WEBEXT_ORIGIN =
  'chrome-extension://bcdemhnkaemmkgegkhiahghbogecpiij';

export async function makeCall<
  QS extends { [question: string]: (arg: any) => any },
  Q extends keyof QS & string,
>(
  kind: string,
  target: Window,
  origin: string,
  type: Q,
  question: Parameters<QS[Q]>[0],
): Promise<ReturnType<QS[Q]>> {
  const messageId = Math.random().toString(36).slice(2);
  const resultPromise = new Promise<ReturnType<QS[Q]>>((res, rej) => {
    const listener = (e: MessageEvent) => {
      if (e.data.messageId === messageId && e.data.kind === kind + '_reply') {
        if (e.data.success) {
          res(e.data.answer);
        } else {
          console.error(`Error returned from ${type} call`, e.data);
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
      type,
      messageId,
      question,
    },
    origin,
  );
  return await resultPromise;
}

export function receiveCalls<
  QS extends { [question: string]: (arg: any) => any },
>(
  kind: string,
  origin: string,
  handlers: {
    [questionType in keyof QS]: (
      arg: Parameters<QS[questionType]>[0],
    ) => Promise<ReturnType<QS[questionType]>>;
  },
): () => void {
  const prototypeLessHandlers: typeof handlers = Object.assign(
    Object.create(null),
    handlers,
  );
  const listener = async (e: MessageEvent) => {
    if (e.origin === origin && e.data?.kind === kind) {
      console.log(`Recieved ${kind} message from ${e.origin}`, e.data);
      const messageId: string = e.data.messageId;
      try {
        const type = e.data.type as keyof QS & string;
        const question = e.data.question as Parameters<QS[typeof type]>[0];
        if (!(type in prototypeLessHandlers)) {
          console.error('Unknown question', type, question);
          throw new Error(`Unknown question type: ${type}`);
        }
        console.log('Handling question', type, question);
        const answer = await prototypeLessHandlers[type](question);
        (e.source as Window)?.postMessage(
          {
            kind: kind + '_reply',
            messageId,
            success: true,
            answer,
          },
          origin,
        );
      } catch (err) {
        (e.source as Window)?.postMessage(
          {
            kind: kind + '_reply',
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

// ======= Webext-Iframe to Webext =========

export async function makeCallFromIframeToWebext<
  Q extends keyof WebextIframeApi,
>(
  questionType: Q,
  question: Parameters<WebextIframeApi[Q]>[0],
): Promise<ReturnType<WebextIframeApi[Q]>> {
  return await makeCall<WebextIframeApi, Q>(
    'TrickleWebextMessage',
    window.parent,
    WEBEXT_ORIGIN,
    questionType,
    question,
  );
}

export function receiveCallsFromIframeToWebext(handlers: {
  [questionType in keyof WebextIframeApi]: (
    ...q: Parameters<WebextIframeApi[questionType]>
  ) => Promise<ReturnType<WebextIframeApi[questionType]>>;
}) {
  return receiveCalls('TrickleWebextMessage', TRICKLE_ORIGIN, handlers);
}

export interface BlockedPageData {
  url: string;
  task:
    | {
        text: string;
        _id: string;
      }
    | undefined;
  requiredTags: string[];
}

export interface PageRules {
  tag: string;
  allowedUrls: string[];
}

export interface ExtensionSettings {
  rules: PageRules[];
  neverCloseUrls: string[];
}

export type WebextIframeApi = {
  Init: (q: {}) => {
    version: string;
    supportedQuestionTypes: string[];
  };
  GetBlockedPage: (q: {}) => BlockedPageData;
  GetSettings: (q: {}) => ExtensionSettings;
  SetPageRules: (q: { rules: PageRules[] }) => void;
  SetNeverCloseUrls: (q: { neverCloseUrls: string[] }) => void;
};

// ======= Trickle to Webext =========

export async function makeCallFromTrickleToWebext<
  Q extends keyof WebextTrickleApi,
>(
  questionType: Q,
  question: Parameters<WebextTrickleApi[Q]>[0],
): Promise<ReturnType<WebextTrickleApi[Q]>> {
  return await makeCall<WebextTrickleApi, Q>(
    'TrickleToWebext',
    // webext listens on our own window (via a content script)
    window,
    window.location.origin,
    questionType,
    question,
  );
}

export function receiveCallsFromTrickleToWebext(handlers: {
  [questionType in keyof WebextTrickleApi]: (
    ...q: Parameters<WebextTrickleApi[questionType]>
  ) => Promise<ReturnType<WebextTrickleApi[questionType]>>;
}) {
  return receiveCalls('TrickleToWebext', TRICKLE_ORIGIN, handlers);
}

export type WebextTrickleApi = {
  Init: (q: {}) => { canOpenUrls?: true };
  OpenUrls: (q: { urls: string[]; ifNotExists?: boolean }) => {};
};
