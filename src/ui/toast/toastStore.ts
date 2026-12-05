import { create } from 'zustand';

export interface ToastMessage {
  /** Increments per toast so the same text shown twice still restarts the timer. */
  id: number;
  text: string;
}

interface ToastState {
  current: ToastMessage | null;
  showToast: (text: string) => void;
  dismissToast: (id: number) => void;
}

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
