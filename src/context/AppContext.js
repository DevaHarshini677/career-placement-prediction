import React, { createContext, useContext, useReducer } from 'react';

const AppContext = createContext();

const initialState = {
  savedPredictions: [],
  theme: 'light',
  loading: false,
  notifications: []
};

const appReducer = (state, action) => {
  switch (action.type) {
    case 'SAVE_PREDICTION':
      return { 
        ...state, 
        savedPredictions: [...state.savedPredictions, action.payload]
      };
    case 'REMOVE_PREDICTION':
      return {
        ...state,
        savedPredictions: state.savedPredictions.filter(p => p.id !== action.payload)
      };
    case 'TOGGLE_THEME':
      return { ...state, theme: state.theme === 'light' ? 'dark' : 'light' };
    case 'SET_LOADING':
      return { ...state, loading: action.payload };
    default:
      return state;
  }
};

export const AppProvider = ({ children }) => {
  const [state, dispatch] = useReducer(appReducer, initialState);

  return (
    <AppContext.Provider value={{ state, dispatch }}>
      {children}
    </AppContext.Provider>
  );
};

export const useAppContext = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useAppContext must be used within AppProvider');
  }
  return context;
};