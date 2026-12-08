import { StyleSheet } from 'react-native';

export const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
  },
  // The last card of a short row and the empty space after it.
  rowEnd: {
    flex: 1,
    alignItems: 'flex-start',
  },
});
