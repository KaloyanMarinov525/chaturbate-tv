import type { ReactNode } from 'react';

export interface PlayerTemplateProps {
  /** Full-screen video area. */
  stage: ReactNode;
  /** Room info shown over the bottom of the video. */
  overlay: ReactNode;
  /** Connecting/problem panel, drawn above everything else. */
  status: ReactNode;
}
