import { create } from 'zustand';

import type { ToastState } from './toastStore.types';

export const useToastStore = create<ToastState>()((setState) => ({
  current: null,
  showToast: (text) => {
    setState((state) => ({ current: { id: (state.current?.id ?? 0) + 1, text } }));
  },
  dismissToast: (id) => {
    setState((state) => (state.current?.id === id ? { current: null } : state));
  },
}));

/** Callable outside React (e.g. from event handlers that are not components). */
export function showToast(text: string): void {
  useToastStore.getState().showToast(text);
}
