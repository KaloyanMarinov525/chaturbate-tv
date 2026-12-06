export interface UsePlayerLibraryOptions {
  username: string;
  /** True once the current stream shows its first frame. */
  hasStartedPlaying: boolean;
  /** Changes per stream lookup, so a re-opened or re-resolved room is recorded again. */
  playbackKey: string;
}

export interface PlayerLibrary {
  isFavourite: boolean;
  toggleFavourite: () => void;
}
