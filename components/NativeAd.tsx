import React from 'react';
import { View, Text, StyleSheet, Dimensions, Platform } from 'react-native';
import { BannerAd, BannerAdSize, TestIds } from 'react-native-google-mobile-ads';
import { useThemeColors } from '../utils/theme/getThemeColors';

const { width } = Dimensions.get('window');

// Native ads in react-native-google-mobile-ads are complex to setup with custom layouts.
// A common and reliable alternative for "native-like" ads in lists is a Large Banner or adaptive banner
// styled to look like a card, which is what we'll use here for stability, 
// or we can use the actual NativeAd implementation if the user insists.
// For now, I'll implement a "Native-style" Banner which fits the card aesthetic.

export function NativeAd() {
  const theme = useThemeColors();
  const isDark = theme.isDark;

  return (
    <View style={[styles.container, { backgroundColor: isDark ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.02)', borderColor: theme.surface3 }]}>
      <View style={styles.adBadge}>
        <Text style={styles.adBadgeText}>AD</Text>
      </View>
      <BannerAd
        unitId={Platform.select({
          ios: 'ca-app-pub-4253750298784159/3573786250',
          android: 'ca-app-pub-4253750298784159/9819855748',
        })!}
        size={BannerAdSize.MEDIUM_RECTANGLE}
        requestOptions={{
          requestNonPersonalizedAdsOnly: true,
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: width - 40,
    marginVertical: 12,
    borderRadius: 24,
    padding: 16,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderStyle: 'dashed',
    overflow: 'hidden',
  },
  adBadge: {
    position: 'absolute',
    top: 10,
    left: 10,
    backgroundColor: '#fbbf24',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    zIndex: 10,
  },
  adBadgeText: {
    color: '#000',
    fontSize: 10,
    fontWeight: '800',
  },
});
