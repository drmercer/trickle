import React, {
  useReducer,
  useMemo,
  createContext,
  useContext,
  useCallback,
  useEffect,
} from 'react';
import type { Dispatch } from 'react';
import {
  useRawValidExtensions,
  type ValidExtension,
} from '../../db/hooks/extensions';
import { Modal } from '../ui/Modal';
import {
  extensionsReducer,
  defaultExtensionState,
} from '../../hooks/extensions';
import type {
  ExtensionAction,
  ExtensionManifest,
  ExtensionState,
} from '../../hooks/extensions';
import { useDeviceId } from '../../hooks/auth';

export interface ExtensionWithState {
  record: ValidExtension;
  state: ExtensionState;
}

export type IncomingExtensionMessagePayload =
  | { type: 'init'; manifest: ExtensionManifest }
  | { type: 'import'; tasks: string[] }
  | { type: 'emitExternalEvent'; eventText: string }
  | { type: 'invalid'; reason: string; originalMessage?: any }
  | { type: 'ignored'; originalMessage?: any };

export interface IncomingExtensionMessage {
  extension: ExtensionWithState;
  dispatchAction: Dispatch<ExtensionAction>;
  message: IncomingExtensionMessagePayload;
}

export type OnMessageFromExtension = (m: IncomingExtensionMessage) => void;

const ExtensionsStateContext = createContext<ExtensionWithState[] | undefined>(
  undefined,
);

const ExtensionsDispatchContext = createContext<
  Dispatch<ExtensionAction> | undefined
>(undefined);

export function useExtensions(): [
  ExtensionWithState[] | undefined,
  Dispatch<ExtensionAction> | undefined,
] {
  return [
    useContext(ExtensionsStateContext),
    useContext(ExtensionsDispatchContext),
  ];
}

export function useExtensionMessageHandler(handler: OnMessageFromExtension) {
  const [extensions, dispatchAction] = useExtensions();
  // Handles authenticating the source, parsing the raw MessageEvent, and handing the parsed message to the handler
  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      const extension = extensions?.find(
        (ext) => ext.state.iframeEl?.contentWindow === event.source,
      );
      if (!extension || !dispatchAction) {
        return;
      }

      const onMessage = (message: IncomingExtensionMessagePayload) => {
        handler({
          extension,
          dispatchAction,
          message,
        });
      };

      if (event.origin !== extension.record.url.origin) {
        onMessage({
          type: 'invalid',
          reason: `Extension message origin mismatch. Expected ${extension.record.url.origin}, got ${event.origin}`,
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
        onMessage({
          type: 'init',
          manifest: data,
        });
      } else if (data && data.trickleAction === 'import') {
        onMessage({ type: 'import', tasks: data.tasks });
      } else if (data && data.trickleAction === 'emitExternalEvent') {
        onMessage({
          type: 'emitExternalEvent',
          eventText: data.eventText,
        });
      } else {
        onMessage({ type: 'ignored', originalMessage: data });
      }
    };

    window.addEventListener('message', handleMessage);

    return () => {
      window.removeEventListener('message', handleMessage);
    };
  }, [handler, extensions, dispatchAction]);
}

interface ExtensionsProviderProps {
  children: React.ReactNode;
}

export function ExtensionsProvider({ children }: ExtensionsProviderProps) {
  const rawExtensions = useRawValidExtensions();
  const deviceId = useDeviceId();
  const extensionsForThisDevice = rawExtensions?.filter(
    (ext) => !ext.deviceId || ext.deviceId === deviceId,
  );
  const [extensionStatesMap, dispatch] = useReducer(extensionsReducer, {});

  const extensionStatesList: ExtensionWithState[] = useMemo(() => {
    return (
      extensionsForThisDevice?.map((e) => ({
        record: e,
        state: extensionStatesMap[e._id] ?? defaultExtensionState,
      })) ?? []
    );
  }, [extensionsForThisDevice, extensionStatesMap]);

  return (
    <ExtensionsStateContext.Provider value={extensionStatesList}>
      <ExtensionsDispatchContext.Provider value={dispatch}>
        {children}
        {extensionStatesList.map((ext) => (
          <ExtensionModal
            key={ext.record._id}
            extension={ext}
            dispatch={dispatch}
          />
        ))}
      </ExtensionsDispatchContext.Provider>
    </ExtensionsStateContext.Provider>
  );
}

interface ExtensionModalProps {
  extension: ExtensionWithState;
  dispatch: Dispatch<ExtensionAction>;
}

function ExtensionModal({ extension, dispatch }: ExtensionModalProps) {
  const handleClose = () => {
    dispatch({
      type: 'TOGGLE_MODAL',
      payload: { extensionId: extension.record._id, isOpen: false },
    });
  };

  return (
    <Modal open={extension.state.isOpen} onEscape={handleClose}>
      <ExtensionIframe extension={extension} dispatch={dispatch} />
    </Modal>
  );
}

interface ExtensionIframeProps {
  extension: ExtensionWithState;
  dispatch: Dispatch<ExtensionAction>;
}

function ExtensionIframe({ extension, dispatch }: ExtensionIframeProps) {
  const iframeCallbackRef = useCallback(
    (element: HTMLIFrameElement | null) => {
      dispatch({
        type: 'SET_IFRAME_EL',
        payload: { extensionId: extension.record._id, element },
      });
    },
    [dispatch, extension.record._id],
  );

  const handleIframeOnLoad = () => {
    dispatch({
      type: 'SET_LOADED',
      payload: { extensionId: extension.record._id },
    });
  };

  const updateManifest = useMutation(api.extensions.updateManifest);
  const emitEvent = useMutation(api.extensions.emitEvent);

  useExtensionMessageHandler(({ extension, message }) => {
    console.log('Extension message received:', message);
    if (message.type === 'init') {
      dispatch({
        type: 'SET_EXT_MANIFEST',
        payload: {
          extensionId: extension.record._id,
          manifest: message.manifest,
        },
      });

      // Update manifest in DB if it changed
      if (
        JSON.stringify(extension.record.manifest) !==
        JSON.stringify(message.manifest)
      ) {
        updateManifest({
          id: extension.record._id,
          manifest: message.manifest,
        }).catch((err) =>
          console.error('Failed to update extension manifest:', err),
        );
      }
    } else if (message.type === 'emitExternalEvent') {
      emitEvent({
        extensionId: extension.record._id,
        eventText: message.eventText,
      }).catch((err) =>
        console.error('Failed to emit external event:', err),
      );
    }
  });

  return (
    <iframe
      ref={iframeCallbackRef}
      src={extension.record.url.url}
      style={{ width: '100%', height: '100%', border: 'none' }}
      title={`Extension ${extension.record._id}`}
      onLoad={handleIframeOnLoad}
    />
  );
}
