import { Platform } from 'react-native';
import { InterstitialAd, AdEventType, TestIds } from 'react-native-google-mobile-ads';

const adUnitId = __DEV__ ? TestIds.INTERSTITIAL : Platform.select({
  ios: 'ca-app-pub-4253750298784159/1841382667',
  android: 'ca-app-pub-4253750298784159/8826112934',
  default: '',
});

let interstitial: InterstitialAd | null = null;

if (Platform.OS !== 'web' && adUnitId) {
  try {
    interstitial = InterstitialAd.createForAdRequest(adUnitId, {
      requestNonPersonalizedAdsOnly: true,
    });
    
    interstitial.addAdEventListener(AdEventType.CLOSED, () => {
      interstitial?.load();
    });

    interstitial.load();
  } catch (e) {
    console.warn('Ad initialization failed', e);
  }
}

export const showInterstitial = (onClosed?: () => void) => {
  if (Platform.OS === 'web' || !interstitial) {
    onClosed?.();
    return;
  }

  if (interstitial.loaded) {
    const subscription = interstitial.addAdEventListener(AdEventType.CLOSED, () => {
      subscription.remove();
      onClosed?.();
    });
    interstitial.show();
  } else {
    interstitial.load();
    onClosed?.();
  }
};

export const isAdLoaded = () => {
  return interstitial?.loaded ?? false;
};
