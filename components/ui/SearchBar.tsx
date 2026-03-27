import React from 'react';
import { View, TextInput, StyleSheet, TouchableOpacity } from 'react-native';
import { Search, X } from 'lucide-react-native';
import { useThemeColors } from '../../utils/theme/getThemeColors';

export interface SearchBarProps {
  value: string;
  onChangeText: (next: string) => void;
  placeholder: string;
}

export function SearchBar({ value, onChangeText, placeholder }: SearchBarProps) {
  const colors = useThemeColors();

  return (
    <View style={[styles.container, { backgroundColor: colors.surface2, borderColor: colors.border }]}>
      <Search size={18} color={colors.textSecondary} />
      <TextInput
        style={[styles.input, { color: colors.textPrimary }]}
        placeholder={placeholder}
        placeholderTextColor={colors.textSecondary}
        value={value}
        onChangeText={onChangeText}
        accessibilityRole="search"
        accessibilityLabel={placeholder}
        autoCapitalize="none"
        autoCorrect={false}
        keyboardAppearance={colors.isDark ? 'dark' : 'light'}
      />
      {value.length > 0 ? (
        <TouchableOpacity
          accessibilityRole="button"
          accessibilityLabel="Clear search"
          hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
          onPress={() => onChangeText('')}
        >
          <X size={18} color={colors.textSecondary} />
        </TouchableOpacity>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    height: 50,
    borderRadius: 16,
    borderWidth: 1,
    gap: 12,
  },
  input: {
    flex: 1,
    fontSize: 16,
  },
});

