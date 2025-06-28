// No import for RefObject needed anymore

export interface ExtensionState {
  isOpen: boolean;
  isLoaded: boolean;
  iframeEl: HTMLIFrameElement | null; // Changed from iframeRef
}

export interface ExtensionStatesMap {
  [key: string]: ExtensionState;
}

export type ExtensionAction =
  | {
      type: 'SET_IFRAME_EL';
      payload: { extensionId: string; element: HTMLIFrameElement | null };
    } // Changed from SET_IFRAME_REF
  | { type: 'SET_LOADED'; payload: { extensionId: string } } // Renamed from SET_IS_LOADED_FALSE
  | { type: 'TOGGLE_MODAL'; payload: { extensionId: string; isOpen: boolean } };

export const defaultExtensionState: ExtensionState = {
  isOpen: false,
  isLoaded: false,
  iframeEl: null, // Changed from iframeRef
};

export const extensionsReducer = (
  state: ExtensionStatesMap,
  action: ExtensionAction,
): ExtensionStatesMap => {
  switch (action.type) {
    case 'SET_IFRAME_EL': // Changed from SET_IFRAME_REF
      return {
        ...state,
        [action.payload.extensionId]: {
          ...(state[action.payload.extensionId] || defaultExtensionState),
          iframeEl: action.payload.element, // Changed from ref
          isLoaded: false, // Reset isLoaded when element changes
        },
      };
    case 'SET_LOADED': // Renamed from SET_IS_LOADED_FALSE
      return {
        ...state,
        [action.payload.extensionId]: {
          ...(state[action.payload.extensionId] || defaultExtensionState),
          isLoaded: true, // Set to true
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
    default:
      return state;
  }
};
