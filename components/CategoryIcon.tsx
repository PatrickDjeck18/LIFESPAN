import React from 'react';
import { View, Text, useColorScheme, StyleSheet } from 'react-native';
import { Category } from '../store/useAssetStore';

interface CategoryIconProps {
    category: Category;
    size?: 'small' | 'medium' | 'large';
}

const CATEGORY_CONFIG: Record<Category, { emoji: string; bgColor: string; label: string }> = {
    Home: { emoji: '🏠', bgColor: 'rgba(59, 130, 246, 0.12)', label: 'Home' },
    Health: { emoji: '🩺', bgColor: 'rgba(16, 185, 129, 0.12)', label: 'Health' },
    Auto: { emoji: '🏎️', bgColor: 'rgba(249, 115, 22, 0.12)', label: 'Auto' },
    Pets: { emoji: '🐾', bgColor: 'rgba(139, 92, 246, 0.12)', label: 'Pets' },
    Tech: { emoji: '📟', bgColor: 'rgba(75, 85, 99, 0.12)', label: 'Tech' },
    Kitchen: { emoji: '🍳', bgColor: 'rgba(239, 68, 68, 0.12)', label: 'Kitchen' },
    Garden: { emoji: '🪴', bgColor: 'rgba(34, 197, 94, 0.12)', label: 'Garden' },
    'Self-Care': { emoji: '🧴', bgColor: 'rgba(236, 72, 153, 0.12)', label: 'Self-Care' },
    Sports: { emoji: '👟', bgColor: 'rgba(20, 184, 166, 0.12)', label: 'Sports' },
    Clothes: { emoji: '🧺', bgColor: 'rgba(14, 165, 233, 0.12)', label: 'Clothes' },
    Bills: { emoji: '💸', bgColor: 'rgba(234, 179, 8, 0.12)', label: 'Bills' },
    Other: { emoji: '📦', bgColor: 'rgba(107, 114, 128, 0.12)', label: 'Other' },
};

export function CategoryIcon({ category, size = 'medium' }: CategoryIconProps) {
    const colorScheme = useColorScheme();
    const isDark = colorScheme === 'dark';
    const config = CATEGORY_CONFIG[category];

    const sizeConfig = {
        small: { container: 32, emoji: 16 },
        medium: { container: 44, emoji: 22 },
        large: { container: 64, emoji: 32 },
    };

    const { container: containerSize, emoji: emojiSize } = sizeConfig[size];

    return (
        <View
            style={[
                styles.container,
                {
                    width: containerSize,
                    height: containerSize,
                    borderRadius: containerSize / 2,
                    backgroundColor: config.bgColor,
                },
            ]}
        >
            <Text style={[styles.emoji, { fontSize: emojiSize }]}>{config.emoji}</Text>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        alignItems: 'center',
        justifyContent: 'center',
    },
    emoji: {
        textAlign: 'center',
    },
});
