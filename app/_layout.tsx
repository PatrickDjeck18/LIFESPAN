import React, { useEffect, useState } from 'react';
import '../global.css';
import { Stack } from 'expo-router';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { AppState, useColorScheme as useSystemColorScheme, Platform } from 'react-native';
import { useColorScheme } from 'nativewind';
import { requestNotificationPermissions } from '../utils/notifications';
import { useAssetStore } from '../store/useAssetStore';
import { RateUsModal } from '../components/RateUsModal';
import { FakeSplashScreen } from '../components/FakeSplashScreen';
import * as SplashScreen from 'expo-splash-screen';
import '../utils/i18n';
import i18n from '../utils/i18n';
import { updateLanguage } from '../utils/i18n';
import AsyncStorage from '@react-native-async-storage/async-storage';
import mobileAds, { InterstitialAd, AdEventType, TestIds } from 'react-native-google-mobile-ads';

// Initialize mobile ads
mobileAds().initialize();

const adUnitId = Platform.select({
  ios: 'ca-app-pub-4253750298784159/1841382667',
  android: 'ca-app-pub-4253750298784159/8826112934',
})!;

const interstitial = InterstitialAd.createForAdRequest(adUnitId, {
  requestNonPersonalizedAdsOnly: true,
});

// Prevent the splash screen from auto-hiding before asset loading is complete.
SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const refreshNotifications = useAssetStore((state) => state.refreshNotifications);
  const checkAndShowRateUs = useAssetStore((state) => state.checkAndShowRateUs);
  const setRateUsStatus = useAssetStore((state) => state.setRateUsStatus);
  const assets = useAssetStore((state) => state.assets);
  const [showRateUs, setShowRateUs] = useState(false);
  const [showFakeSplash, setShowFakeSplash] = useState(true);
  const themePreference = useAssetStore((state) => state.theme);
  const { colorScheme, setColorScheme } = useColorScheme();
  const systemColorScheme = useSystemColorScheme() ?? 'light';

  // Apply theme on mount and when preference changes
  useEffect(() => {
    if (themePreference === 'system') {
      setColorScheme(systemColorScheme as 'light' | 'dark' | 'system');
    } else {
      setColorScheme(themePreference);
    }
  }, [themePreference, systemColorScheme, setColorScheme]);

  // Check if we should show rate us dialog on app start
  useEffect(() => {
    // Hide the native splash screen quickly so we can show our animated fake splash
    setTimeout(() => {
      SplashScreen.hideAsync();
    }, 100);

    const shouldShowRateUs = checkAndShowRateUs();
    if (shouldShowRateUs) {
      // Delay so it doesn't overlap with our fake splash
      setTimeout(() => {
        setShowRateUs(true);
      }, 4500);
    }
  }, []);

  const handleRate = () => {
    setRateUsStatus(true, false);
    setShowRateUs(false);
  };

  const handleLater = () => {
    setRateUsStatus(false, false);
    setShowRateUs(false);
  };

  const handleDismiss = () => {
    setRateUsStatus(false, true);
    setShowRateUs(false);
  };



  useEffect(() => {
    requestNotificationPermissions();
  }, []);

  // Refresh notifications when app comes to foreground
  useEffect(() => {
    const subscription = AppState.addEventListener('change', (nextAppState) => {
      if (nextAppState === 'active') {
        refreshNotifications();
        updateLanguage();
      }
    });

    return () => {
      subscription.remove();
    };
  }, [refreshNotifications]);

  // Interstitial Ad logic (every 2 minutes)
  useEffect(() => {
    let adInterval: NodeJS.Timeout;

    const loadAd = () => {
      interstitial.load();
    };

    const showAd = () => {
      if (interstitial.loaded) {
        interstitial.show();
      } else {
        loadAd();
      }
    };

    const listener = interstitial.addAdEventListener(AdEventType.CLOSED, () => {
      loadAd();
    });

    loadAd();

    // Show ad every 2 minutes (120000ms)
    adInterval = setInterval(() => {
      showAd();
    }, 120000);

    return () => {
      listener();
      clearInterval(adInterval);
    };
  }, []);

  return (
    <SafeAreaProvider>
      <StatusBar style={colorScheme === 'dark' ? 'light' : 'dark'} />
      <RateUsModal
        visible={showRateUs}
        onClose={handleDismiss}
        onRate={handleRate}
        onLater={handleLater}
        onDismiss={handleDismiss}
      />
      
      <Stack>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="(modal)/add" options={{ presentation: 'modal', headerShown: false }} />
        <Stack.Screen name="asset" options={{ headerShown: false }} />
        <Stack.Screen name="privacy-policy" options={{ headerShown: false }} />
        <Stack.Screen name="terms" options={{ headerShown: false }} />
      </Stack>

      {showFakeSplash && (
        <FakeSplashScreen onComplete={() => setShowFakeSplash(false)} />
      )}
    </SafeAreaProvider>
  );
}
