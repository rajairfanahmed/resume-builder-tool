/**
 * ResumeContext — Central State Management
 *
 * Provides the single source of truth for all resume data.
 * Uses React Context + useReducer for predictable state updates.
 *
 * Actions:
 *   SET_PERSONAL_INFO  — Update a personal info field
 *   SET_SUMMARY        — Update the professional summary
 *   SET_SETTINGS       — Update settings (mode toggle)
 *   ADD_ITEM           — Add an item to an array section
 *   UPDATE_ITEM        — Update a specific item in an array section
 *   REMOVE_ITEM        — Remove an item from an array section
 *   REORDER_ITEMS      — Reorder items in an array section
 *   RESET_ALL          — Reset to empty state
 *   LOAD_STATE         — Load a complete state (for sample data)
 */

import { createContext, useContext, useReducer, useMemo } from 'react';
import { createEmptyResume } from '../constants/resumeDefaults';
import {
  loadPersistedState,
  useLocalStoragePersistence,
  clearPersistedState,
} from '../hooks/useLocalStoragePersistence';

/* -----------------------------------------------------------------------
   Reducer
   ----------------------------------------------------------------------- */

const resumeReducer = (state, action) => {
  switch (action.type) {
    case 'SET_PERSONAL_INFO':
      return {
        ...state,
        personalInfo: {
          ...state.personalInfo,
          [action.field]: action.value,
        },
      };

    case 'SET_SUMMARY':
      return {
        ...state,
        summary: action.value,
      };

    case 'SET_JOB_DESCRIPTION':
      return {
        ...state,
        jobDescription: action.value,
      };

    case 'SET_SETTINGS':
      return {
        ...state,
        settings: {
          ...state.settings,
          [action.field]: action.value,
        },
      };

    case 'ADD_ITEM':
      return {
        ...state,
        [action.section]: [...state[action.section], action.item],
      };

    case 'UPDATE_ITEM':
      return {
        ...state,
        [action.section]: state[action.section].map((item) =>
          item.id === action.id ? { ...item, ...action.updates } : item
        ),
      };

    case 'REMOVE_ITEM':
      return {
        ...state,
        [action.section]: state[action.section].filter(
          (item) => item.id !== action.id
        ),
      };

    case 'REORDER_ITEMS': {
      const items = [...state[action.section]];
      const [moved] = items.splice(action.fromIndex, 1);
      items.splice(action.toIndex, 0, moved);
      return {
        ...state,
        [action.section]: items,
      };
    }

    case 'RESET_ALL':
      clearPersistedState();
      return createEmptyResume();

    case 'LOAD_STATE':
      return { ...action.state };

    default:
      return state;
  }
};

/* -----------------------------------------------------------------------
   Context
   ----------------------------------------------------------------------- */

const ResumeContext = createContext(null);

/**
 * ResumeProvider — Wraps the app and provides resume state + dispatch.
 */
export function ResumeProvider({ children }) {
  const [state, dispatch] = useReducer(
    resumeReducer,
    null,
    () => loadPersistedState() || createEmptyResume(),
  );

  const lastSavedAt = useLocalStoragePersistence(state);

  const value = useMemo(
    () => ({ state, dispatch, lastSavedAt }),
    [state, dispatch, lastSavedAt],
  );

  return (
    <ResumeContext.Provider value={value}>
      {children}
    </ResumeContext.Provider>
  );
}

/**
 * useResume — Hook to access resume state and dispatch.
 * Must be used within a ResumeProvider.
 */
export function useResume() {
  const context = useContext(ResumeContext);
  if (!context) {
    throw new Error('useResume must be used within a ResumeProvider');
  }
  return context;
}

export default ResumeContext;
