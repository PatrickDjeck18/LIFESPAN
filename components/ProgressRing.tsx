import React, { useEffect, useRef } from 'react';
import { View, useColorScheme, StyleSheet, Animated } from 'react-native';
import Svg, { Circle, Defs, LinearGradient, Stop } from 'react-native-svg';

interface ProgressRingProps {
  percentage: number;
  size?: number;
  strokeWidth?: number;
  gradientColors?: [string, string];
}

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

export function ProgressRing({
  percentage,
  size = 64,
  strokeWidth = 5,
  gradientColors,
}: ProgressRingProps) {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const progressAnim = useRef(new Animated.Value(0)).current;

  // Determine colors based on health
  const isHealthy = percentage >= 80;
  const isCritical = percentage < 10;

  const defaultColors: [string, string] = isCritical
    ? ['#ef4444', '#fca5a5']
    : isHealthy
      ? ['#10b981', '#34d399']
      : ['#f59e0b', '#fcd34d'];

  const colors = gradientColors ?? defaultColors;

  // Track background: always subtle
  const trackColor = isDark
    ? isCritical ? 'rgba(239,68,68,0.12)' : 'rgba(255,255,255,0.07)'
    : isCritical ? 'rgba(239,68,68,0.08)' : 'rgba(0,0,0,0.06)';

  // Pulse on critical
  useEffect(() => {
    if (isCritical) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, { toValue: 1.12, duration: 900, useNativeDriver: true }),
          Animated.timing(pulseAnim, { toValue: 1, duration: 900, useNativeDriver: true }),
        ])
      ).start();
    } else {
      pulseAnim.stopAnimation();
      pulseAnim.setValue(1);
    }
  }, [isCritical]);

  // Animate progress on mount / change
  useEffect(() => {
    Animated.timing(progressAnim, {
      toValue: percentage,
      duration: 900,
      useNativeDriver: false,
    }).start();
  }, [percentage]);

  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;

  const strokeDashoffset = progressAnim.interpolate({
    inputRange: [0, 100],
    outputRange: [circumference, 0],
  });

  const gradientId = `grad_${size}_${strokeWidth}`;

  return (
    <Animated.View style={[styles.container, { width: size, height: size, transform: [{ scale: pulseAnim }] }]}>
      <Svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <Defs>
          <LinearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="100%">
            <Stop offset="0%" stopColor={colors[0]} />
            <Stop offset="100%" stopColor={colors[1]} />
          </LinearGradient>
        </Defs>

        {/* Track */}
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={trackColor}
          strokeWidth={strokeWidth}
          fill="transparent"
        />

        {/* Progress arc */}
        <AnimatedCircle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={`url(#${gradientId})`}
          strokeWidth={strokeWidth}
          fill="transparent"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset as any}
          strokeLinecap="round"
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      </Svg>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
