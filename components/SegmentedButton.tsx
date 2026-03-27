import React, { useState, useRef, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, useColorScheme, Animated } from 'react-native';
import * as Haptics from 'expo-haptics';

interface SegmentOption {
  id: string;
  label: string;
  icon?: React.ReactNode;
}

interface SegmentedButtonProps {
  options: SegmentOption[];
  onSelect: (id: string) => void;
  defaultSelected?: string;
}

export function SegmentedButton({ options, onSelect, defaultSelected }: SegmentedButtonProps) {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const [selectedId, setSelectedId] = useState(defaultSelected || options[0]?.id);
  const [containerWidth, setContainerWidth] = useState(0);

  const slideAnim = useRef(new Animated.Value(0)).current;
  const selectedIndex = options.findIndex((o) => o.id === selectedId);

  useEffect(() => {
    if (containerWidth === 0) return;
    const segmentWidth = (containerWidth - 8) / options.length;
    Animated.spring(slideAnim, {
      toValue: selectedIndex * segmentWidth,
      friction: 10,
      tension: 100,
      useNativeDriver: true,
    }).start();
  }, [selectedIndex, containerWidth]);

  const handlePress = (id: string) => {
    Haptics.selectionAsync();
    setSelectedId(id);
    onSelect(id);
  };

  const bgColor = isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.05)';
  const pillBg = isDark ? 'rgba(255,255,255,0.10)' : '#ffffff';
  const textInactive = isDark ? '#71717a' : '#9ca3af';
  const textActive = isDark ? '#ffffff' : '#0f172a';
  const borderColor = isDark ? 'rgba(255,255,255,0.07)' : 'rgba(0,0,0,0.05)';

  const segmentWidth = containerWidth > 0 ? (containerWidth - 8) / options.length : 0;

  return (
    <View
      style={[styles.container, { backgroundColor: bgColor, borderColor }]}
      onLayout={(e) => setContainerWidth(e.nativeEvent.layout.width)}
    >
      {/* Animated sliding pill */}
      {containerWidth > 0 && (
        <Animated.View
          style={[
            styles.slidingPill,
            {
              width: segmentWidth,
              backgroundColor: pillBg,
              transform: [{ translateX: slideAnim }],
              shadowColor: '#000',
              shadowOffset: { width: 0, height: 2 },
              shadowOpacity: isDark ? 0.3 : 0.08,
              shadowRadius: 6,
              elevation: 3,
            },
          ]}
        />
      )}

      {options.map((option) => {
        const isSelected = selectedId === option.id;
        return (
          <TouchableOpacity
            key={option.id}
            onPress={() => handlePress(option.id)}
            activeOpacity={0.7}
            style={styles.segment}
          >
            {option.icon && (
              <View style={styles.iconContainer}>{option.icon}</View>
            )}
            <Text
              style={[
                styles.label,
                { color: isSelected ? textActive : textInactive },
                isSelected && styles.labelActive,
              ]}
            >
              {option.label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    borderRadius: 14,
    padding: 4,
    borderWidth: 1,
    position: 'relative',
  },
  slidingPill: {
    position: 'absolute',
    top: 4,
    left: 4,
    bottom: 4,
    borderRadius: 10,
  },
  segment: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 9,
    paddingHorizontal: 12,
    gap: 6,
    zIndex: 1,
  },
  iconContainer: {
    marginRight: 1,
  },
  label: {
    fontSize: 13,
    fontWeight: '500',
    letterSpacing: 0.1,
  },
  labelActive: {
    fontWeight: '700',
  },
});
