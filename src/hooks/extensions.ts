// No import for RefObject needed anymore

export interface ExtensionManifest {
  title?: string;
  import?: string;
  events?: {
    headTask?: boolean;
  };
  externalEvents?: {
    examples: string[];
  };
}

export interface ExtensionState {
  isOpen: boolean;
  isLoaded: boolean;
  isInitialized: boolean;
  iframeEl: HTMLIFrameElement | null;
  manifest: ExtensionManifest;
}

export interface ExtensionStatesMap {
  [key: string]: ExtensionState;
}

export type ExtensionAction =
  | {
      type: 'SET_IFRAME_EL';
      payload: { extensionId: string; element: HTMLIFrameElement | null };
    }
  | { type: 'SET_LOADED'; payload: { extensionId: string } }
  | { type: 'TOGGLE_MODAL'; payload: { extensionId: string; isOpen: boolean } }
  | {
      type: 'SET_EXT_MANIFEST';
      payload: { extensionId: string; manifest: ExtensionManifest };
    };

export const defaultExtensionState: ExtensionState = {
  isOpen: false,
  isLoaded: false,
  isInitialized: false,
  iframeEl: null,
  manifest: {},
};

export const extensionsReducer = (
  state: ExtensionStatesMap,
  action: ExtensionAction,
): ExtensionStatesMap => {
  switch (action.type) {
    case 'SET_IFRAME_EL':
      return {
        ...state,
        [action.payload.extensionId]: {
          ...(state[action.payload.extensionId] || defaultExtensionState),
          iframeEl: action.payload.element,
          isLoaded: false,
          isInitialized: false,
          manifest: {},
        },
      };
    case 'SET_LOADED':
      return {
        ...state,
        [action.payload.extensionId]: {
          ...(state[action.payload.extensionId] || defaultExtensionState),
          isLoaded: true,
        },
      };
    case 'TOGGLE_MODAL':
      return {
        ...state,
        [action.payload.extensionId]: {
          ...(state[action.payload.extensionId] || defaultExtensionState),
          isOpen: action.payload.isOpen,
        },
      };
    case 'SET_EXT_MANIFEST':
      return {
        ...state,
        [action.payload.extensionId]: {
          ...(state[action.payload.extensionId] || defaultExtensionState),
          isInitialized: true,
          manifest: action.payload.manifest,
        },
      };
    default:
      return state;
  }
};
