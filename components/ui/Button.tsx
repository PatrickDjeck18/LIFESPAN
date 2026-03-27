import React from 'react';
import { Pressable, StyleSheet, StyleProp, ViewStyle } from 'react-native';
import { Shapes } from '../../constants/theme';
import { useThemeColors } from '../../utils/theme/getThemeColors';
import { Text as UiText } from './Text';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost';
export type ButtonSize = 'md' | 'lg';

export interface ButtonProps {
  onPress?: () => void;
  disabled?: boolean;
  variant?: ButtonVariant;
  size?: ButtonSize;
  title?: string;
  children?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

export function Button({
  onPress,
  disabled,
  variant = 'primary',
  size = 'md',
  title,
  children,
  style,
  accessibilityLabel,
  leftIcon,
  rightIcon,
}: ButtonProps) {
  const colors = useThemeColors();
  const isDisabled = !!disabled;

  const paddingY = size === 'lg' ? 16 : 12;
  const paddingX = size === 'lg' ? 20 : 16;

  const backgroundColor =
    variant === 'primary'
      ? colors.accentPrimary
      : variant === 'secondary'
        ? 'transparent'
        : 'transparent';

  const borderColor =
    variant === 'secondary' ? colors.border : variant === 'ghost' ? 'transparent' : 'transparent';

  const textTone = variant === 'primary' ? 'primary' : variant === 'secondary' ? 'primary' : 'accent';

  const textColor =
    variant === 'primary' ? '#ffffff' : variant === 'secondary' ? colors.textPrimary : colors.accentPrimary;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? title}
      onPress={onPress}
      disabled={isDisabled}
      style={({ pressed }) => [
        styles.base,
        {
          backgroundColor,
          borderColor,
          paddingVertical: paddingY,
          paddingHorizontal: paddingX,
          opacity: isDisabled ? 0.55 : pressed ? 0.92 : 1,
        },
        style,
      ]}
    >
      {leftIcon ? <>{leftIcon}</> : null}
      {title ? (
        <UiText tone={textTone} style={[styles.text, { color: textColor }]}>
          {title}
        </UiText>
      ) : (
        <>{children}</>
      )}
      {rightIcon ? <>{rightIcon}</> : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    borderRadius: Shapes.buttonRadius ?? 20,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 10,
    borderWidth: 1,
  },
  text: {
    fontWeight: '800',
    letterSpacing: -0.2,
  },
});

