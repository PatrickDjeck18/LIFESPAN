import React, { useEffect, useRef } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, useColorScheme, Animated } from 'react-native';
import * as Haptics from 'expo-haptics';
import { useRouter } from 'expo-router';
import { Sparkles, Plus } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';

interface EmptyStateProps {
  title?: string;
  subtitle?: string;
  actionLabel?: string;
}

export function EmptyState({ title, subtitle, actionLabel }: EmptyStateProps) {
  const { t } = useTranslation();
  const router = useRouter();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  const displayTitle = title || t('dashboard.emptyState.title');
  const displaySubtitle = subtitle || t('dashboard.emptyState.subtitle');
  const displayActionLabel = actionLabel || t('dashboard.emptyState.actionLabel');

  // Floating animation
  const floatAnim = useRef(new Animated.Value(0)).current;
  const glowAnim = useRef(new Animated.Value(0.6)).current;
  const entranceAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Entrance
    Animated.spring(entranceAnim, { toValue: 1, friction: 6, tension: 40, useNativeDriver: true }).start();

    // Float loop
    Animated.loop(
      Animated.sequence([
        Animated.timing(floatAnim, { toValue: -10, duration: 2000, useNativeDriver: true }),
        Animated.timing(floatAnim, { toValue: 0, duration: 2000, useNativeDriver: true }),
      ])
    ).start();

    // Glow pulse
    Animated.loop(
      Animated.sequence([
        Animated.timing(glowAnim, { toValue: 1, duration: 2000, useNativeDriver: true }),
        Animated.timing(glowAnim, { toValue: 0.6, duration: 2000, useNativeDriver: true }),
      ])
    ).start();
  }, []);

  const accent = '#10b981';
  const accentSoft = isDark ? 'rgba(16,185,129,0.12)' : 'rgba(16,185,129,0.07)';
  const accentBorder = isDark ? 'rgba(16,185,129,0.20)' : 'rgba(16,185,129,0.14)';
  const bgColor = isDark ? '#0a0a0b' : '#f8fffe';
  const textMain = isDark ? '#f1f5f9' : '#0f172a';
  const textMuted = isDark ? '#94a3b8' : '#64748b';

  const handlePress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    router.push('/(modal)/add');
  };

  return (
    <Animated.View
      style={[
        styles.container,
        { backgroundColor: bgColor },
        {
          opacity: entranceAnim,
          transform: [{ scale: entranceAnim.interpolate({ inputRange: [0, 1], outputRange: [0.9, 1] }) }],
        }
      ]}
    >
      {/* Ambient background glow */}
      <Animated.View
        style={[styles.ambientGlow, { backgroundColor: isDark ? 'rgba(16,185,129,0.07)' : 'rgba(16,185,129,0.05)', opacity: glowAnim }]}
      />

      {/* Floating illustration */}
      <Animated.View style={[styles.illustrationWrap, { transform: [{ translateY: floatAnim }] }]}>
        {/* Outermost ring */}
        <View style={[styles.ring3, { borderColor: accentBorder }]} />
        {/* Middle ring */}
        <View style={[styles.ring2, { borderColor: accentBorder }]} />
        {/* Inner filled circle */}
        <View style={[styles.iconCircle, { backgroundColor: accentSoft, borderColor: accentBorder }]}>
          <Sparkles size={52} color={accent} strokeWidth={1.5} />
        </View>
      </Animated.View>

      {/* Text */}
      <Text style={[styles.title, { color: textMain }]}>{displayTitle}</Text>
      <Text style={[styles.subtitle, { color: textMuted }]}>{displaySubtitle}</Text>

      {/* CTA Button */}
      <TouchableOpacity
        onPress={handlePress}
        activeOpacity={0.82}
        style={styles.button}
      >
        <Plus size={20} color="#ffffff" strokeWidth={2.5} />
        <Text style={styles.buttonText}>{displayActionLabel}</Text>
      </TouchableOpacity>

      {/* Subtle hint */}
      <Text style={[styles.hint, { color: isDark ? 'rgba(148,163,184,0.5)' : 'rgba(100,116,139,0.5)' }]}>
        Long-press any card to log instantly
      </Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 36,
    paddingVertical: 56,
    overflow: 'hidden',
  },
  ambientGlow: {
    position: 'absolute',
    width: 360,
    height: 360,
    borderRadius: 180,
    top: '10%',
  },
  illustrationWrap: {
    width: 180,
    height: 180,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 40,
    position: 'relative',
  },
  ring3: {
    position: 'absolute',
    width: 180,
    height: 180,
    borderRadius: 90,
    borderWidth: 1,
    opacity: 0.4,
  },
  ring2: {
    position: 'absolute',
    width: 145,
    height: 145,
    borderRadius: 73,
    borderWidth: 1,
    opacity: 0.65,
  },
  iconCircle: {
    width: 116,
    height: 116,
    borderRadius: 36,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    shadowColor: '#10b981',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 20,
    elevation: 8,
  },
  title: {
    fontSize: 26,
    fontWeight: '800',
    textAlign: 'center',
    marginBottom: 10,
    letterSpacing: -0.7,
  },
  subtitle: {
    fontSize: 15,
    textAlign: 'center',
    lineHeight: 23,
    marginBottom: 36,
    fontWeight: '400',
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 17,
    paddingHorizontal: 32,
    borderRadius: 99,
    gap: 10,
    backgroundColor: '#10b981',
    shadowColor: '#10b981',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.35,
    shadowRadius: 18,
    elevation: 8,
  },
  buttonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: -0.2,
  },
  hint: {
    marginTop: 20,
    fontSize: 12,
    fontWeight: '500',
    letterSpacing: 0.1,
  },
});
