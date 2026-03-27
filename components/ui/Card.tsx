import React from 'react';
import { View, StyleSheet, ViewProps } from 'react-native';
import { Shapes, DesignTokens, SurfaceComposition } from '../../constants/theme';
import { useThemeColors } from '../../utils/theme/getThemeColors';

type CardVariant = 'surface' | 'glass' | 'transparent';

export interface CardProps extends ViewProps {
  variant?: CardVariant;
  bordered?: boolean;
  shadow?: 'none' | 'subtle' | 'medium';
  backgroundColor?: string;
}

export function Card({
  children,
  style,
  variant = 'surface',
  bordered = true,
  shadow = 'subtle',
  backgroundColor,
  ...rest
}: CardProps) {
  const colors = useThemeColors();
  const isGlass = variant === 'glass';

  const computedBg =
    backgroundColor ??
    (variant === 'transparent'
      ? 'transparent'
      : isGlass
        ? // Glass surfaces should follow the current color scheme.
          (colors.isDark ? SurfaceComposition.level2.dark : SurfaceComposition.level2.light)
        : colors.surface);

  const computedBorderColor = colors.border;
  const elevation =
    shadow === 'none'
      ? undefined
      : shadow === 'medium'
        ? DesignTokens.shadows.medium
        : DesignTokens.shadows.subtle;

  return (
    <View
      {...rest}
      style={[
        styles.base,
        {
          backgroundColor: computedBg,
          borderRadius: Shapes.containerRadius,
          borderWidth: bordered ? 1 : 0,
          borderColor: computedBorderColor,
          overflow: 'hidden',
          ...(elevation
            ? {
                shadowColor: elevation.shadowColor,
                shadowOffset: elevation.shadowOffset,
                shadowOpacity: elevation.shadowOpacity,
                shadowRadius: elevation.shadowRadius,
                elevation: elevation.elevation,
              }
            : {}),
        },
        style,
      ]}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    flexGrow: 0,
  },
});

