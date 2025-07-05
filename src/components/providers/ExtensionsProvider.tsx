import React, {
  useReducer,
  useMemo,
  useRef,
  createContext,
  useContext,
  useCallback,
  useEffect,
} from 'react';
import type { Dispatch } from 'react';

// Define the IncomingMessage type
export type IncomingMessage =
  | { type: 'init'; manifest: { import?: string[] } }
  | { type: 'import'; action: any }
  | { type: 'invalid'; reason: string; originalMessage?: any }
  | { type: 'ignored'; originalMessage?: any };

// Define the OnMessageFromExtension callback type
export type OnMessageFromExtension = (m: IncomingMessage) => void;

import { useConfiguredExtensionList } from '../../db/hooks/extensions';
import { Modal } from '../ui/Modal';
import {
  extensionsReducer,
  defaultExtensionState,
} from '../../hooks/extensions';
import type { ExtensionAction, ExtensionState } from '../../hooks/extensions';
import { validateExtensionUrl } from '../../fn/extensionfns';

type ExtensionList = NonNullable<ReturnType<typeof useConfiguredExtensionList>>;
type Extension = ExtensionList[number];

interface ExtensionsProviderProps {
  children: React.ReactNode;
}

export interface ExtensionWithState extends Extension {
  state: ExtensionState;
}

// Context for the list of extensions with their states
const ExtensionsStateContext = createContext<ExtensionWithState[] | undefined>(
  undefined,
);

// Context for the dispatch function
const ExtensionsDispatchContext = createContext<
  Dispatch<ExtensionAction> | undefined
>(undefined);

export function useExtensionsState() {
  const context = useContext(ExtensionsStateContext);
  if (context === undefined) {
    throw new Error(
      'useExtensionsState must be used within an ExtensionsProvider',
    );
  }
  return context;
}

export function useExtensionsDispatch() {
  const context = useContext(ExtensionsDispatchContext);
  if (context === undefined) {
    throw new Error(
      'useExtensionsDispatch must be used within an ExtensionsProvider',
    );
  }
  return context;
}

export function ExtensionsProvider({ children }: ExtensionsProviderProps) {
  const rawExtensions = useConfiguredExtensionList() ?? [];
  const extensions = rawExtensions?.filter(
    (ext) => validateExtensionUrl(ext.url).valid,
  );
  const [extensionStatesMap, dispatch] = useReducer(extensionsReducer, {});

  const extensionStatesList: ExtensionWithState[] = useMemo(() => {
    return extensions.map((e) => ({
      ...e,
      state: extensionStatesMap[e._id] ?? defaultExtensionState,
    }));
  }, [extensions, extensionStatesMap]);

  // This is the central handler for messages from extensions
  const handleMessageFromExtension: OnMessageFromExtension = useCallback(
    (message) => {
      // TODO: Implement actual message processing logic here based on message type
      console.log('Message received in ExtensionsProvider:', message);
      if (message.type === 'init') {
        // Example: dispatch an action or update state based on init message
      } else if (message.type === 'import') {
        // Example: handle import action
      }
    },
    [], // Add dependencies if needed, e.g., dispatch
  );

  return (
    <ExtensionsStateContext.Provider value={extensionStatesList}>
      <ExtensionsDispatchContext.Provider value={dispatch}>
        {children}
        {extensionStatesList.map((ext) => (
          <ExtensionModal
            key={ext._id}
            extension={ext}
            dispatch={dispatch}
            onMessage={handleMessageFromExtension}
          />
        ))}
      </ExtensionsDispatchContext.Provider>
    </ExtensionsStateContext.Provider>
  );
}

interface ExtensionModalProps {
  extension: ExtensionWithState;
  dispatch: Dispatch<ExtensionAction>;
  onMessage: OnMessageFromExtension;
}

function ExtensionModal({
  extension,
  dispatch,
  onMessage,
}: ExtensionModalProps) {
  const handleClose = () => {
    dispatch({
      type: 'TOGGLE_MODAL',
      payload: { extensionId: extension._id, isOpen: false },
    });
  };

  return (
    <Modal open={extension.state.isOpen} onEscape={handleClose}>
      <ExtensionIframe
        extension={extension}
        dispatch={dispatch}
        onMessage={onMessage} // Pass the onMessage prop down
      />
    </Modal>
  );
}

interface ExtensionIframeProps {
  extension: ExtensionWithState;
  dispatch: Dispatch<ExtensionAction>;
  onMessage: OnMessageFromExtension;
}

function ExtensionIframe({
  extension,
  dispatch,
  onMessage,
}: ExtensionIframeProps) {
  const iframeCallbackRef = useCallback(
    (element: HTMLIFrameElement | null) => {
      dispatch({
        type: 'SET_IFRAME_EL',
        payload: { extensionId: extension._id, element },
      });
    },
    [dispatch, extension._id],
  );

  const handleIframeOnLoad = () => {
    dispatch({ type: 'SET_LOADED', payload: { extensionId: extension._id } });
  };

  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      if (!extension.state.iframeEl?.contentWindow) {
        return;
      }

      if (event.source !== extension.state.iframeEl.contentWindow) {
        return;
      }

      try {
        const extensionOrigin = new URL(extension.url).origin;
        if (event.origin !== extensionOrigin) {
          onMessage({
            type: 'invalid',
            reason: `Extension message origin mismatch. Expected ${extensionOrigin}, got ${event.origin}`,
            originalMessage: event.data,
          });
          return;
        }
      } catch (e) {
        onMessage({
          type: 'invalid',
          reason: `Invalid extension URL for origin check: ${extension.url}`,
          originalMessage: event.data,
        });
        return;
      }

      let data;
      if (typeof event.data === 'string') {
        try {
          data = JSON.parse(event.data);
        } catch (e) {
          onMessage({
            type: 'invalid',
            reason: 'Non-JSON message data',
            originalMessage: event.data,
          });
          return;
        }
      } else if (typeof event.data === 'object' && event.data !== null) {
        data = event.data;
      } else {
        onMessage({
          type: 'invalid',
          reason: 'Non-object message data',
          originalMessage: event.data,
        });
        return;
      }

      if (data && data.trickleAction === 'init') {
        dispatch({
          type: 'SET_EXT_MANIFEST',
          payload: {
            extensionId: extension._id,
            manifest: { import: data.import },
          },
        });
        onMessage({
          type: 'init',
          manifest: { import: data.import },
        });
      } else if (data && data.trickleAction === 'import') {
        onMessage({ type: 'import', action: data });
      } else {
        onMessage({ type: 'ignored', originalMessage: data });
      }
    };

    window.addEventListener('message', handleMessage);

    return () => {
      window.removeEventListener('message', handleMessage);
    };
  }, [
    dispatch,
    extension._id,
    extension.url,
    extension.state.iframeEl,
    onMessage,
  ]);

  return (
    <iframe
      ref={iframeCallbackRef}
      src={extension.url}
      style={{ width: '100%', height: '100%', border: 'none' }}
      title={`Extension ${extension._id}`}
      onLoad={handleIframeOnLoad}
    />
  );
}
