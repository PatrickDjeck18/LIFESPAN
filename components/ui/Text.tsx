import React from 'react';
import { Text as RNText, TextProps as RNTextProps } from 'react-native';
import { useThemeColors } from '../../utils/theme/getThemeColors';

export type UiTextTone = 'primary' | 'secondary' | 'accent';

export interface TextProps extends RNTextProps {
  tone?: UiTextTone;
}

export function Text({ tone = 'primary', style, ...rest }: TextProps) {
  const colors = useThemeColors();
  const color =
    tone === 'primary' ? colors.textPrimary : tone === 'secondary' ? colors.textSecondary : colors.accentPrimary;

  return <RNText {...rest} style={[{ color }, style]} />;
}

