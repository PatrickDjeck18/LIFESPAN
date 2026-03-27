import React, { useEffect, useRef, useState } from 'react';
import { Animated, View, Text, StyleSheet, useColorScheme } from 'react-native';
import { Zap } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';

interface FakeSplashScreenProps {
  onComplete: () => void;
}

  const { t } = useTranslation();

  const LOADING_STEPS = [
    t('splash.steps.initializing'),
    t('splash.steps.calibrating'),
    t('splash.steps.synchronizing'),
    t('splash.steps.ready'),
  ];

export function FakeSplashScreen({ onComplete }: FakeSplashScreenProps) {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  const fadeAnim = useRef(new Animated.Value(1)).current;
  const logoScale = useRef(new Animated.Value(0.72)).current;
  const logoOpacity = useRef(new Animated.Value(0)).current;
  const ringScale = useRef(new Animated.Value(0.6)).current;
  const ringOpacity = useRef(new Animated.Value(0)).current;
  const textOpacity = useRef(new Animated.Value(0)).current;
  const progressAnim = useRef(new Animated.Value(0)).current;

  const [loadingText, setLoadingText] = useState(LOADING_STEPS[0]);
  const [stepIndex, setStepIndex] = useState(0);

  useEffect(() => {
    // Entrance: ring first, then logo
    Animated.sequence([
      Animated.parallel([
        Animated.timing(ringOpacity, { toValue: 1, duration: 500, useNativeDriver: true }),
        Animated.spring(ringScale, { toValue: 1, friction: 6, tension: 50, useNativeDriver: true }),
      ]),
      Animated.parallel([
        Animated.timing(logoOpacity, { toValue: 1, duration: 400, useNativeDriver: true }),
        Animated.spring(logoScale, { toValue: 1, friction: 5, tension: 40, useNativeDriver: true }),
      ]),
      Animated.timing(textOpacity, { toValue: 1, duration: 300, useNativeDriver: true }),
    ]).start();

    // Progress bar
    Animated.timing(progressAnim, {
      toValue: 1,
      duration: 2800,
      useNativeDriver: false,
    }).start();

    // Text cycling
    const timers = LOADING_STEPS.map((step, i) =>
      setTimeout(() => { setLoadingText(step); setStepIndex(i); }, i * 750)
    );

    const finishTimer = setTimeout(() => {
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 450,
        useNativeDriver: true,
      }).start(() => onComplete());
    }, 3200);

    return () => {
      timers.forEach(clearTimeout);
      clearTimeout(finishTimer);
    };
  }, []);

  const bg = isDark ? '#0a0a0b' : '#f8fffe';
  const accent = '#10b981';
  const accentDim = isDark ? 'rgba(16,185,129,0.12)' : 'rgba(16,185,129,0.08)';
  const accentRing = isDark ? 'rgba(16,185,129,0.22)' : 'rgba(16,185,129,0.15)';
  const textPrimary = isDark ? '#f0fdf4' : '#0f172a';
  const textMuted = isDark ? '#6ee7b7' : '#059669';
  const trackColor = isDark ? 'rgba(255,255,255,0.07)' : 'rgba(0,0,0,0.06)';

  const progressWidth = progressAnim.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] });

  return (
    <Animated.View style={[styles.container, { backgroundColor: bg, opacity: fadeAnim }]}>

      {/* Background ambient glow */}
      <View style={[styles.ambientGlow, { backgroundColor: isDark ? 'rgba(16,185,129,0.06)' : 'rgba(16,185,129,0.04)' }]} />

      {/* Outer ring */}
      <Animated.View
        style={[
          styles.outerRing,
          { borderColor: accentRing, opacity: ringOpacity, transform: [{ scale: ringScale }] }
        ]}
      />

      {/* Inner ring / icon container */}
      <Animated.View
        style={[
          styles.iconWrap,
          { backgroundColor: accentDim, borderColor: accentRing, opacity: logoOpacity, transform: [{ scale: logoScale }] }
        ]}
      >
        <Zap size={42} color={accent} strokeWidth={2} />
      </Animated.View>

      {/* Brand name */}
      <Animated.View style={[styles.brandRow, { opacity: logoOpacity }]}>
        <Text style={[styles.brandText, { color: textPrimary }]}>Life</Text>
        <Text style={[styles.brandTextAccent, { color: accent }]}>Span</Text>
      </Animated.View>

      <Animated.Text style={[styles.tagline, { color: textMuted, opacity: textOpacity }]}>
        {t('splash.tagline')}
      </Animated.Text>

      {/* Progress section */}
      <Animated.View style={[styles.progressSection, { opacity: textOpacity }]}>
        {/* Progress track */}
        <View style={[styles.progressTrack, { backgroundColor: trackColor }]}>
          <Animated.View
            style={[styles.progressFill, { width: progressWidth, backgroundColor: accent }]}
          />
        </View>

        {/* Loading text with dot indicator */}
        <View style={styles.loadingRow}>
          <View style={[styles.statusDot, { backgroundColor: stepIndex === 3 ? accent : '#f59e0b' }]} />
          <Text style={[styles.loadingText, { color: isDark ? '#94a3b8' : '#64748b' }]}>
            {loadingText}
          </Text>
        </View>
      </Animated.View>

    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 9999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ambientGlow: {
    position: 'absolute',
    width: 400,
    height: 400,
    borderRadius: 200,
    top: '20%',
    alignSelf: 'center',
  },
  outerRing: {
    position: 'absolute',
    width: 160,
    height: 160,
    borderRadius: 80,
    borderWidth: 1,
  },
  iconWrap: {
    width: 100,
    height: 100,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 28,
    borderWidth: 1,
    shadowColor: '#10b981',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.25,
    shadowRadius: 20,
    elevation: 10,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginBottom: 8,
  },
  brandText: {
    fontSize: 40,
    fontWeight: '800',
    letterSpacing: -1.5,
  },
  brandTextAccent: {
    fontSize: 40,
    fontWeight: '300',
    letterSpacing: -1.5,
  },
  tagline: {
    fontSize: 14,
    fontWeight: '500',
    letterSpacing: 0.3,
    marginBottom: 64,
  },
  progressSection: {
    position: 'absolute',
    bottom: 80,
    left: 48,
    right: 48,
    gap: 14,
  },
  progressTrack: {
    height: 3,
    borderRadius: 2,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 2,
  },
  loadingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  loadingText: {
    fontSize: 13,
    fontWeight: '500',
  },
});
