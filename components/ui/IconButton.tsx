import React from 'react';
import { Pressable, StyleSheet, ViewStyle } from 'react-native';
import { Shapes } from '../../constants/theme';
import { useThemeColors } from '../../utils/theme/getThemeColors';

export interface IconButtonProps {
  onPress?: () => void;
  icon: React.ReactNode;
  size?: number; // diameter
  accessibilityLabel?: string;
  disabled?: boolean;
  style?: ViewStyle;
  hitSlop?: { top: number; left: number; right: number; bottom: number };
}

export function IconButton({
  onPress,
  icon,
  size = 40,
  accessibilityLabel,
  disabled,
  style,
  hitSlop,
}: IconButtonProps) {
  const colors = useThemeColors();
  const isDisabled = !!disabled;

  const bg = colors.surface;
  const borderColor = colors.border;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      onPress={onPress}
      disabled={isDisabled}
      hitSlop={hitSlop ?? { top: 8, bottom: 8, left: 8, right: 8 }}
      style={({ pressed }) => [
        styles.base,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: bg,
          borderColor,
          opacity: isDisabled ? 0.55 : pressed ? 0.92 : 1,
        },
        style,
      ]}
    >
      {icon}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
});

