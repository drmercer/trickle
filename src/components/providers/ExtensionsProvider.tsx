import React, {
  useReducer,
  useMemo,
  useRef,
  createContext,
  useContext,
  useCallback,
  useEffect, // Added
} from 'react';
import type { Dispatch } from 'react';
import { useExtensions } from '../../db/hooks/extensions';
import { Modal } from '../ui/Modal';
import {
  extensionsReducer,
  defaultExtensionState,
} from '../../hooks/extensions';
import type { ExtensionAction, ExtensionState } from '../../hooks/extensions';

type ExtensionList = NonNullable<ReturnType<typeof useExtensions>>;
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
  const rawExtensions = useExtensions();
  const extensions = useMemo(() => rawExtensions || [], [rawExtensions]);
  const [extensionStatesMap, dispatch] = useReducer(extensionsReducer, {});

  const extensionStatesList: ExtensionWithState[] = useMemo(() => {
    return extensions.map((e) => ({
      ...e,
      state: extensionStatesMap[e._id] ?? defaultExtensionState,
    }));
  }, [extensions, extensionStatesMap]);

  return (
    <ExtensionsStateContext.Provider value={extensionStatesList}>
      <ExtensionsDispatchContext.Provider value={dispatch}>
        {children}
        {extensionStatesList.map((ext) => (
          <ExtensionModal key={ext._id} extension={ext} dispatch={dispatch} />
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
      payload: { extensionId: extension._id, isOpen: false },
    });
  };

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
      // Ensure the iframe element is available
      if (!extension.state.iframeEl?.contentWindow) {
        return;
      }

      // Check if the message is from the correct iframe content window
      if (event.source !== extension.state.iframeEl.contentWindow) {
        return;
      }

      // Check origin
      try {
        const extensionOrigin = new URL(extension.url).origin;
        if (event.origin !== extensionOrigin) {
          console.warn(
            `Extension message origin mismatch. Expected ${extensionOrigin}, got ${event.origin}`,
          );
          return;
        }
      } catch (e) {
        console.error('Invalid extension URL for origin check:', extension.url);
        return;
      }

      const { data } = event;
      if (data && data.trickleAction === 'init') {
        dispatch({
          type: 'SET_EXT_MANIFEST',
          payload: {
            extensionId: extension._id,
            manifest: { import: data.import },
          },
        });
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
    extension.state.iframeEl, // Depend on iframeEl to ensure it's available
  ]);

  return (
    <Modal open={extension.state.isOpen} onEscape={handleClose}>
      <iframe
        ref={iframeCallbackRef}
        src={extension.url}
        style={{ width: '100%', height: '100%', border: 'none' }}
        title={`Extension ${extension._id}`}
        onLoad={handleIframeOnLoad}
      />
    </Modal>
  );
}
