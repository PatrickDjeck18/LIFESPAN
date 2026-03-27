import React from 'react';
import { Tabs } from 'expo-router';
import { Platform, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LayoutDashboard, BarChart3, Box, Settings } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { useThemeColors } from '../../utils/theme/getThemeColors';

export default function TabLayout() {
  const { t } = useTranslation();
  const theme = useThemeColors();
  const isDark = theme.isDark;
  const insets = useSafeAreaInsets();
  const bottomPadding = insets.bottom || (Platform.OS === 'android' ? 16 : 0);

  const activeTint = '#10b981';
  const inactiveTint = isDark ? '#4b5563' : '#9ca3af';
  const tabBarBg = isDark ? 'rgba(13,13,17,0.96)' : 'rgba(255,255,255,0.96)';
  const activePillBg = isDark ? 'rgba(16,185,129,0.14)' : 'rgba(16,185,129,0.10)';

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0,
          height: 64 + bottomPadding,
          paddingBottom: bottomPadding,
          borderTopLeftRadius: 28,
          borderTopRightRadius: 28,
          backgroundColor: tabBarBg,
          borderTopWidth: StyleSheet.hairlineWidth,
          borderTopColor: isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)',
          elevation: 0,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: -8 },
          shadowOpacity: isDark ? 0.3 : 0.07,
          shadowRadius: 20,
          paddingHorizontal: 8,
        },
        tabBarActiveTintColor: activeTint,
        tabBarInactiveTintColor: inactiveTint,
        tabBarLabelStyle: {
          fontSize: 10,
          fontWeight: '700',
          letterSpacing: 0.3,
          marginBottom: Platform.OS === 'android' ? 6 : 2,
          marginTop: -2,
        },
        tabBarIconStyle: {
          marginTop: 8,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: t('common.dashboard').toUpperCase(),
          tabBarIcon: ({ color, focused }) => (
            <View style={[styles.iconWrap, focused && { backgroundColor: activePillBg }]}>
              <LayoutDashboard size={21} color={color} strokeWidth={focused ? 2.5 : 1.8} />
            </View>
          ),
        }}
      />
      <Tabs.Screen
        name="analytics"
        options={{
          title: t('common.insights').toUpperCase(),
          tabBarIcon: ({ color, focused }) => (
            <View style={[styles.iconWrap, focused && { backgroundColor: activePillBg }]}>
              <BarChart3 size={21} color={color} strokeWidth={focused ? 2.5 : 1.8} />
            </View>
          ),
        }}
      />
      <Tabs.Screen
        name="history"
        options={{
          title: t('common.library').toUpperCase(),
          tabBarIcon: ({ color, focused }) => (
            <View style={[styles.iconWrap, focused && { backgroundColor: activePillBg }]}>
              <Box size={21} color={color} strokeWidth={focused ? 2.5 : 1.8} />
            </View>
          ),
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          title: t('common.settings').toUpperCase(),
          tabBarIcon: ({ color, focused }) => (
            <View style={[styles.iconWrap, focused && { backgroundColor: activePillBg }]}>
              <Settings size={21} color={color} strokeWidth={focused ? 2.5 : 1.8} />
            </View>
          ),
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  iconWrap: {
    width: 44,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
