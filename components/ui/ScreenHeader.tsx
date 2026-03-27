import React from 'react';
import { View, StyleSheet, ViewStyle } from 'react-native';
import { Text as UiText } from './Text';
import { UiTextTone } from './Text';
import { useThemeColors } from '../../utils/theme/getThemeColors';

export interface ScreenHeaderProps {
  title: string;
  subtitle?: string;
  left?: React.ReactNode;
  right?: React.ReactNode;
  style?: ViewStyle;
  titleTone?: UiTextTone;
  subtitleTone?: UiTextTone;
}

export function ScreenHeader({
  title,
  subtitle,
  left,
  right,
  style,
  titleTone = 'primary',
  subtitleTone = 'secondary',
}: ScreenHeaderProps) {
  const colors = useThemeColors();

  return (
    <View style={[styles.container, { borderBottomColor: colors.border }, style]}>
      <View style={styles.row}>
        <View style={styles.side}>{left}</View>
        <View style={styles.center}>
          <UiText tone={titleTone} style={styles.title}>
            {title}
          </UiText>
          {subtitle ? (
            <UiText tone={subtitleTone} style={styles.subtitle}>
              {subtitle}
            </UiText>
          ) : null}
        </View>
        <View style={styles.side}>{right}</View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 16,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  side: {
    width: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  center: {
    flex: 1,
    alignItems: 'center',
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  subtitle: {
    marginTop: 4,
    fontSize: 14,
    fontWeight: '500',
    textAlign: 'center',
  },
});

