/**
 * LifeSpan - Material You (M3) Design System
 * 
 * Dynamic Color System based on asset health status:
 * - Emerald (#10b981): All Clear / Healthy (>50% life)
 * - Amber (#f59e0b): Attention needed (10-50% life)
 * - Deep Terracotta (#dc2626): Overdue / Critical (<10% life)
 */

import { Platform } from 'react-native';

// ============================================
// DYNAMIC COLOR PALETTES (Tonal System)
// ============================================

export const StatusColors = {
    // Healthy State - Emerald Tonal Palette
    healthy: {
        primary: '#10b981',
        primaryContainer: 'rgba(16, 185, 129, 0.12)',
        onPrimary: '#ffffff',
        onPrimaryContainer: '#064e3b',
        gradient: ['#10b981', '#14b8a6'] as [string, string],
        glow: 'rgba(16, 185, 129, 0.3)',
    },

    // Warning State - Amber Tonal Palette
    warning: {
        primary: '#f59e0b',
        primaryContainer: 'rgba(245, 158, 11, 0.12)',
        onPrimary: '#ffffff',
        onPrimaryContainer: '#78350f',
        gradient: ['#f59e0b', '#f97316'] as [string, string],
        glow: 'rgba(245, 158, 11, 0.3)',
    },

    // Critical State - Deep Terracotta Tonal Palette
    critical: {
        primary: '#dc2626',
        primaryContainer: 'rgba(220, 38, 38, 0.12)',
        onPrimary: '#ffffff',
        onPrimaryContainer: '#7f1d1d',
        gradient: ['#dc2626', '#ef4444'] as [string, string],
        glow: 'rgba(220, 38, 38, 0.4)',
    },
} as const;

export type StatusType = keyof typeof StatusColors;

// ============================================
// MATERIAL YOU SHAPE SYSTEM
// ============================================

export const Shapes = {
    // Extra-large corner radius for bento-box feel
    containerRadius: 28,
    // Full rounding for buttons
    buttonRadius: 9999,
    // Medium radius for smaller elements
    smallRadius: 16,
    // Pill shape
    pillRadius: 24,
} as const;

// ============================================
// SURFACE COMPOSITION (Elevation System)
// ============================================

export const SurfaceComposition = {
    // Using tonal fills rather than heavy shadows
    level0: 'transparent',
    level1: {
        light: 'rgba(255, 255, 255, 0.8)',
        dark: 'rgba(28, 28, 30, 0.8)',
    },
    level2: {
        light: 'rgba(255, 255, 255, 0.9)',
        dark: 'rgba(24, 24, 27, 0.9)',
    },
    level3: {
        light: '#ffffff',
        dark: '#18181b',
    },
} as const;

// ============================================
// DESIGN TOKENS
// ============================================

export const DesignTokens = {
    // Typography
    fontSizes: {
        displayLarge: 57,
        displayMedium: 45,
        displaySmall: 36,
        headlineLarge: 32,
        headlineMedium: 28,
        headlineSmall: 24,
        titleLarge: 22,
        titleMedium: 16,
        titleSmall: 14,
        bodyLarge: 16,
        bodyMedium: 14,
        bodySmall: 12,
        labelLarge: 14,
        labelMedium: 12,
        labelSmall: 11,
    },

    fontWeights: {
        regular: '400' as const,
        medium: '500' as const,
        semibold: '600' as const,
        bold: '700' as const,
        extrabold: '800' as const,
        black: '900' as const,
    },

    // Spacing (8pt grid)
    spacing: {
        xs: 4,
        sm: 8,
        md: 16,
        lg: 24,
        xl: 32,
        xxl: 48,
    },

    // Animation
    animation: {
        scaleDown: 0.98,
        duration: {
            fast: 100,
            normal: 200,
            slow: 300,
        },
    },

    // Shadows (subtle, not heavy)
    shadows: {
        subtle: {
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.05,
            shadowRadius: 4,
            elevation: 1,
        },
        medium: {
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.1,
            shadowRadius: 8,
            elevation: 2,
        },
        prominent: {
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 8 },
            shadowOpacity: 0.15,
            shadowRadius: 16,
            elevation: 4,
        },
    },
} as const;

// ============================================
// HELPER FUNCTIONS
// ============================================

/**
 * Get status color based on life percentage
 */
export function getStatusColor(percentage: number): StatusType {
    if (percentage <= 10) return 'critical';
    if (percentage <= 50) return 'warning';
    return 'healthy';
}

/**
 * Get status colors object based on percentage
 */
export function getStatusColors(percentage: number) {
    return StatusColors[getStatusColor(percentage)];
}

/**
 * Get overall health status from asset list
 */
export function getOverallHealthStatus(assets: { lastLogDate: string; frequencyDays: number }[]): StatusType {
    if (assets.length === 0) return 'healthy';

    // Find the most critical asset
    const criticalCount = assets.filter(a => {
        const daysPassed = Math.floor((Date.now() - new Date(a.lastLogDate).getTime()) / (1000 * 60 * 60 * 24));
        const percentage = Math.max(0, 100 - (daysPassed / a.frequencyDays) * 100);
        return percentage <= 10;
    }).length;

    const warningCount = assets.filter(a => {
        const daysPassed = Math.floor((Date.now() - new Date(a.lastLogDate).getTime()) / (1000 * 60 * 60 * 24));
        const percentage = Math.max(0, 100 - (daysPassed / a.frequencyDays) * 100);
        return percentage > 10 && percentage <= 50;
    }).length;

    if (criticalCount > 0) return 'critical';
    if (warningCount > 0) return 'warning';
    return 'healthy';
}

/**
 * Calculate overall health percentage
 */
export function calculateOverallHealth(assets: { lastLogDate: string; frequencyDays: number }[]): number {
    if (assets.length === 0) return 100;

    const totalPercentage = assets.reduce((sum, a) => {
        const daysPassed = Math.floor((Date.now() - new Date(a.lastLogDate).getTime()) / (1000 * 60 * 60 * 24));
        const percentage = Math.max(0, 100 - (daysPassed / a.frequencyDays) * 100);
        return sum + percentage;
    }, 0);

    return Math.round(totalPercentage / assets.length);
}
