import { useColorScheme } from 'nativewind';
import { DesignTokens, Shapes, StatusColors, SurfaceComposition } from '../../constants/theme';

export type ColorScheme = 'light' | 'dark';

export interface ThemeColors {
  isDark: boolean;
  // Surfaces
  bg: string;
  surface: string;
  surface2: string;
  border: string;
  // Typography
  textPrimary: string;
  textSecondary: string;
  // Accent
  accentPrimary: string;
  accentContainer: string;
  // Metadata (useful for components)
  borderRadius: number;
  pillRadius: number;
  spacing: typeof DesignTokens.spacing;
}

export function getThemeColors(colorScheme: ColorScheme): ThemeColors {
  const isDark = colorScheme === 'dark';

  // Prefer tonal surfaces from constants/theme.ts; fall back to app-picked dark/light values.
  const bg = isDark ? SurfaceComposition.level3.dark : SurfaceComposition.level3.light ?? '#ffffff';
  const surface2 = isDark ? SurfaceComposition.level2.dark : SurfaceComposition.level2.light ?? 'rgba(255,255,255,0.9)';

  return {
    isDark,
    bg,
    surface: surface2,
    surface2,
    border: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.06)',
    textPrimary: isDark ? '#f4f4f5' : '#0f172a',
    textSecondary: isDark ? '#94a3b8' : '#64748b',
    accentPrimary: StatusColors.healthy.primary,
    accentContainer: StatusColors.healthy.primaryContainer,
    borderRadius: Shapes.containerRadius,
    pillRadius: Shapes.pillRadius,
    spacing: DesignTokens.spacing,
  };
}

export function useThemeColors(): ThemeColors {
  const { colorScheme } = useColorScheme();
  const scheme: ColorScheme = colorScheme === 'dark' ? 'dark' : 'light';
  return getThemeColors(scheme);
}

