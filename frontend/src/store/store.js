import { configureStore } from '@reduxjs/toolkit';
import authReducer from './slices/authSlice';
import studentReducer from './slices/studentSlice';
import facultyReducer from './slices/facultySlice';
import adminReducer from './slices/adminSlice';

/**
 * Redux store configuration
 * Contains all application state slices
 */
export const store = configureStore({
  reducer: {
    auth: authReducer,
    student: studentReducer,
    faculty: facultyReducer,
    admin: adminReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: ['auth/login/fulfilled'],
      },
    }),
});

