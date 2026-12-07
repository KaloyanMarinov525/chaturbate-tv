import { Platform } from 'react-native';

/** Apple TV: React Native reports it as `ios` with `isTV`. */
export const IS_TVOS = Platform.OS === 'ios' && Platform.isTV;
