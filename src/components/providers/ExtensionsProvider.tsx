import React, {
  useReducer,
  useMemo,
  useRef,
  createContext,
  useContext,
} from 'react';
import type { Dispatch } from 'react';
import { useExtensions } from '../../db/hooks/extensions';
import { Modal } from '../ui/Modal';
import {
  extensionsReducer,
  defaultExtensionState,
} from '../../hooks/extensions';
import type { ExtensionAction, ExtensionState } from '../../hooks/extensions';
// Removed: import { Extension } from '../../db/models/extension';

// Assuming Extension type is implicitly defined by the return type of useExtensions()
// and we'll use that to build ExtensionWithState.
// We might need to explicitly define Extension if type inference isn't enough.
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

  const handleClose = (extensionId: string) => {
    dispatch({ type: 'TOGGLE_MODAL', payload: { extensionId, isOpen: false } });
  };

  // Callback ref function to set the iframe element in state
  const iframeCallbackRef =
    (extensionId: string) => (element: HTMLIFrameElement | null) => {
      dispatch({ type: 'SET_IFRAME_EL', payload: { extensionId, element } });
    };

  // onLoad event handler for the iframe
  const handleIframeOnLoad = (extensionId: string) => {
    dispatch({ type: 'SET_LOADED', payload: { extensionId } });
  };

  return (
    <ExtensionsStateContext.Provider value={extensionStatesList}>
      <ExtensionsDispatchContext.Provider value={dispatch}>
        {children}
        {extensionStatesList.map((ext) => (
          <Modal
            key={ext._id}
            open={ext.state.isOpen}
            onEscape={() => handleClose(ext._id)}
          >
            <iframe
              ref={iframeCallbackRef(ext._id)}
              src={ext.url}
              style={{ width: '100%', height: '100%', border: 'none' }}
              title={`Extension ${ext._id}`}
              onLoad={() => handleIframeOnLoad(ext._id)}
            />
          </Modal>
        ))}
      </ExtensionsDispatchContext.Provider>
    </ExtensionsStateContext.Provider>
  );
}
