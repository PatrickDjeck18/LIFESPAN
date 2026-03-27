import React, { useEffect, useRef } from 'react';
import { View, useColorScheme, Animated, StyleSheet } from 'react-native';
import { getStatusColors } from '../constants/theme';

interface LinearProgressProps {
    percentage: number;
    height?: number;
    showIndicator?: boolean;
    animated?: boolean;
}

export function LinearProgress({
    percentage,
    height = 8,
    showIndicator = true,
    animated = true,
}: LinearProgressProps) {
    const colorScheme = useColorScheme();
    const isDark = colorScheme === 'dark';
    const progressAnim = useRef(new Animated.Value(0)).current;
    const statusColors = getStatusColors(percentage);

    useEffect(() => {
        if (animated) {
            Animated.timing(progressAnim, {
                toValue: percentage,
                duration: 800,
                useNativeDriver: false,
            }).start();
        } else {
            progressAnim.setValue(percentage);
        }
    }, [percentage, animated]);

    const widthInterpolated = progressAnim.interpolate({
        inputRange: [0, 100],
        outputRange: ['0%', '100%'],
    });

    const trackColor = isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.06)';

    return (
        <View style={styles.container}>
            <View
                style={[
                    styles.track,
                    {
                        height,
                        backgroundColor: trackColor,
                        borderRadius: height / 2,
                    },
                ]}
            >
                <Animated.View
                    style={[
                        styles.indicator,
                        {
                            height,
                            backgroundColor: statusColors.primary,
                            borderRadius: height / 2,
                            width: widthInterpolated,
                            shadowColor: statusColors.primary,
                            shadowOpacity: 0.4,
                            shadowRadius: 4,
                            shadowOffset: { width: 0, height: 2 },
                        },
                    ]}
                />
            </View>
            {showIndicator && (
                <View style={styles.labelContainer}>
                    <Animated.Text
                        style={[
                            styles.label,
                            { color: statusColors.primary },
                        ]}
                    >
                        {Math.round(percentage)}%
                    </Animated.Text>
                </View>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        width: '100%',
    },
    track: {
        width: '100%',
        overflow: 'hidden',
    },
    indicator: {
        position: 'absolute',
        left: 0,
        top: 0,
    },
    labelContainer: {
        marginTop: 4,
        alignItems: 'flex-end',
    },
    label: {
        fontSize: 12,
        fontWeight: '700',
    },
});
