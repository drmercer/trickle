// NO IMPORTS in this file! This file is symlinked in both the main project and the webext project.

// export const TRICKLE_ORIGIN: string = 'https://trickle.danmercer.net'
export const TRICKLE_ORIGIN = 'https://localhost:3000';

export const WEBEXT_ORIGIN =
  'chrome-extension://cllecnkeahciifeolbdbnhjiffocpbfa';

const kind = 'TrickleWebextMessage';

// TODO(someday) rip out reducer and move the "store" into the webpage instead of the extension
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
  type: string,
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
      type,
      messageId,
      question,
    },
    origin,
  );
  return await resultPromise;
}

export function receiveCalls(
  origin: string,
  handler: (type: string, question: any) => Promise<any>,
): () => void {
  const listener = async (e: MessageEvent) => {
    console.log('Recieved message from ' + e.origin, e.data);
    if (e.origin === origin && e.data?.kind === kind) {
      const messageId: string = e.data.messageId;
      try {
        const answer = await handler(e.data.type, e.data.question);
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

export async function makeCallAsTrickle<Q extends keyof QuestionTypes>(
  questionType: Q,
  question: Parameters<QuestionTypes[Q]>[0],
): Promise<ReturnType<QuestionTypes[Q]>> {
  try {
    return await makeCall(window.parent, WEBEXT_ORIGIN, questionType, question);
  } catch (err) {
    console.error(`Error dispatching ${questionType} action`, err);
    if (questionType == 'ReducerAction') {
      // Legacy behavior for reducer calls
      // TODO(someday) rip out reducer and move the "store" into the webpage instead of the extension
      return { success: false } as any;
    } else {
      throw err;
    }
  }
}

export function receiveCallsAsWebext(handlers: {
  [questionType in keyof QuestionTypes]: (
    ...q: Parameters<QuestionTypes[questionType]>
  ) => Promise<ReturnType<QuestionTypes[questionType]>>;
}) {
  const prototypeLessHandlers = Object.assign(Object.create(null), handlers);
  receiveCalls(TRICKLE_ORIGIN, async (type, question) => {
    if (type in prototypeLessHandlers) {
      return await prototypeLessHandlers[type](question);
    } else {
      throw new Error(`Unknown question type: ${type}`);
    }
  });
}

export type QuestionTypes = {
  Init: (q: {}) => {
    version: string;
    supportedQuestionTypes: string[];
  };
  // TODO(someday) rip out reducer and just use bare question-answer calls
  ReducerAction: (q: WebextAction) => WebextActionResult;
};

export type WebextAction =
  | { action: 'GetStore' }
  | { action: 'AddSite'; origin: string };

export interface WebextActionResult {
  updatedStore?: DataStore;
  success: boolean;
  // TODO add failure message
}
