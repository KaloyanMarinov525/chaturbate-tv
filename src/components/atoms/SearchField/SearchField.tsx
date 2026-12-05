import { useState } from 'react';
import { TextInput } from 'react-native';

import { colors } from '../../../theme/theme';

import { styles } from './SearchField.styles';

import type { SearchFieldProps } from './SearchField.types';

/**
 * Text field driven by the system on-screen keyboard. It takes focus when the screen opens, so
 * the keyboard is up straight away; Done closes it and Down moves to the results.
 */
export const SearchField = ({ value, onChangeText }: SearchFieldProps) => {
  const [isFocused, setIsFocused] = useState(false);

  return (
    <TextInput
      value={value}
      onChangeText={onChangeText}
      onFocus={() => {
        setIsFocused(true);
      }}
      onBlur={() => {
        setIsFocused(false);
      }}
      autoFocus
      autoCapitalize="none"
      autoCorrect={false}
      spellCheck={false}
      returnKeyType="search"
      placeholder="Username or #tag"
      placeholderTextColor={colors.textMuted}
      selectionColor={colors.accent}
      cursorColor={colors.accent}
      style={[styles.field, isFocused && styles.fieldFocused]}
      accessibilityLabel="Search rooms"
    />
  );
};
