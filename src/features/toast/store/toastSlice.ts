import { createSlice } from '@reduxjs/toolkit';

import type { ToastState } from './toastSlice.types';
import type { PayloadAction } from '@reduxjs/toolkit';

const initialState: ToastState = { current: null };

/** The one toast on screen; a new toast replaces the current one. */
export const toastSlice = createSlice({
  name: 'toast',
  initialState,
  reducers: {
    toastShown: (state, action: PayloadAction<string>) => {
      state.current = { id: (state.current?.id ?? 0) + 1, text: action.payload };
    },
    /** Ignored when a newer toast has replaced the one being dismissed. */
    toastDismissed: (state, action: PayloadAction<number>) => {
      if (state.current?.id === action.payload) {
        state.current = null;
      }
    },
  },
  selectors: {
    selectCurrentToast: (state) => state.current,
  },
});

export const { toastShown, toastDismissed } = toastSlice.actions;

export const { selectCurrentToast } = toastSlice.selectors;
