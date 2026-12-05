import { useState } from 'react';
import { StyleSheet, TextInput } from 'react-native';

import { colors, radii, spacing, typography } from '../../../ui/theme';

export interface SearchFieldProps {
  value: string;
  onChangeText: (text: string) => void;
}

/**
 * Text field driven by the system on-screen keyboard. It takes focus when the screen opens, so
 * the keyboard is up straight away; Done closes it and Down moves to the results.
 */
export function SearchField({ value, onChangeText }: SearchFieldProps) {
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
}

const styles = StyleSheet.create({
  field: {
    ...typography.subheading,
    minWidth: 420,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderRadius: radii.md,
    borderWidth: 2,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    color: colors.textPrimary,
  },
  fieldFocused: {
    borderColor: colors.focusRing,
  },
});
