export interface ToastMessage {
  /** Increments per toast so the same text shown twice still restarts the timer. */
  id: number;
  text: string;
}

export interface ToastState {
  current: ToastMessage | null;
  showToast: (text: string) => void;
  dismissToast: (id: number) => void;
}
