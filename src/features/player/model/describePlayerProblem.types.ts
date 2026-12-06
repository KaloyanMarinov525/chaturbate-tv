import type { PlayableStream, StreamResolution } from '@/services/streamResolver.types';

export interface PlayerProblem {
  title: string;
  message: string;
  canRetry: boolean;
  /** The room itself is the problem, so jumping to the next one is the useful action. */
  suggestNextRoom: boolean;
}

export type ProblemResolution = Exclude<StreamResolution, PlayableStream>;
