import { useReducer } from 'react';

export const INITIAL_POST_STATE = {
  title: '',
  content: '',
  excerpt: '',
  categories: '',
  tags: '',
  status: 'draft',
  publishedAt: '',
  coverUrl: '',
  coverPublicId: '',
  isFeatured: false,
  saving: false,
  uploadingImage: false,
  activeTab: 'split',
  zenMode: false,
};

export function postReducer(state, action) {
  switch (action.type) {
    case 'SET_FIELD':
      return {
        ...state,
        [action.field]: action.value,
      };

    case 'LOAD_POST':
      return {
        ...state,
        ...action.payload,
      };

    case 'SET_SAVING':
      return {
        ...state,
        saving: action.payload,
      };

    case 'SET_UPLOADING':
      return {
        ...state,
        uploadingImage: action.payload,
      };

    case 'TOGGLE_ZEN_MODE':
      return {
        ...state,
        zenMode: !state.zenMode,
      };

    case 'SET_TAB':
      return {
        ...state,
        activeTab: action.payload,
      };

    case 'RESET':
      return INITIAL_POST_STATE;

    default:
      return state;
  }
}

/**
 * Custom Hook using useReducer for state management
 */
export function usePostReducer(initialOverrides = {}) {
  const [state, dispatch] = useReducer(postReducer, {
    ...INITIAL_POST_STATE,
    ...initialOverrides,
  });

  const setField = (field, value) => {
    dispatch({ type: 'SET_FIELD', field, value });
  };

  return { state, dispatch, setField };
}

export default usePostReducer;
