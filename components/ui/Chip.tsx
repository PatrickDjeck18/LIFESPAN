import React from 'react';
import { Pressable, StyleSheet, TextStyle, View, ViewStyle } from 'react-native';
import { Shapes } from '../../constants/theme';
import { useThemeColors } from '../../utils/theme/getThemeColors';
import { Text as UiText } from './Text';

export interface ChipProps {
  label: string;
  selected?: boolean;
  onPress?: () => void;
  left?: React.ReactNode;
  style?: ViewStyle;
  labelStyle?: TextStyle;
}

export function Chip({ label, selected, onPress, left, style, labelStyle }: ChipProps) {
  const colors = useThemeColors();

  const selectedBg = colors.accentContainer;
  const selectedTextTone = 'accent' as const;
  const unselectedTextTone = 'secondary' as const;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={({ pressed }) => [
        styles.base,
        {
          borderColor: colors.border,
          backgroundColor: 'transparent',
          opacity: pressed ? 0.9 : 1,
        },
        selected && {
          backgroundColor: selectedBg,
          borderColor: selectedBg,
        },
        style,
      ]}
    >
      <View style={styles.inner}>
        {left ? <View style={styles.leftWrap}>{left}</View> : null}
        <UiText tone={selected ? selectedTextTone : unselectedTextTone} style={[styles.label, labelStyle]}>
          {label}
        </UiText>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    height: 36,
    paddingHorizontal: 14,
    borderRadius: Shapes.pillRadius,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  inner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  leftWrap: {
    marginRight: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    fontSize: 12,
    fontWeight: '700',
  },
});

