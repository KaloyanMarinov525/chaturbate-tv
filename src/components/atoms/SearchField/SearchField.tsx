import { useState } from 'react';
import { TextInput } from 'react-native';

import { IS_TVOS } from '@/theme/platform.constants';
import { colors } from '@/theme/theme';

import { styles } from './SearchField.styles';

import type { SearchFieldProps } from './SearchField.types';

/**
 * Text field driven by the system on-screen keyboard. On Android it takes focus when the screen
 * opens, so the keyboard is up straight away; Done closes it and Down moves to the results. On tvOS
 * OK on the field opens the keyboard.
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
      // Menu on the tvOS keyboard cancels: the field goes back to its old text without a change event.
      onEndEditing={(event) => {
        onChangeText(event.nativeEvent.text);
      }}
      // On tvOS this would start editing without moving focus here, and closing the keyboard then
      // crashes the app. The field is the first item on the screen, so it gets focus anyway.
      autoFocus={!IS_TVOS}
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
