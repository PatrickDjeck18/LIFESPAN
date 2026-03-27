import Purchases, { LOG_LEVEL, PurchasesPackage } from 'react-native-purchases';
import { Platform } from 'react-native';

const API_KEYS = {
  apple: 'appl_TVdAUjFJAqQXgyOvHcvkKZRGrWO',
  google: process.env.EXPO_PUBLIC_RC_ANDROID_KEY || 'goog_placeholder'
};

export const initializePurchases = async () => {
  try {
    if (!Purchases || typeof Purchases.setLogLevel !== 'function') {
      console.warn('[RevenueCat] Purchases native module not available.');
      return;
    }

    await Purchases.setLogLevel(LOG_LEVEL.DEBUG);
    
    if (Platform.OS === 'ios') {
      Purchases.configure({ apiKey: API_KEYS.apple });
    }
    // Android is disabled to hide subscription features
  } catch (e) {
    console.warn('[RevenueCat] Error initializing purchases:', e);
  }
};

export const getOfferings = async () => {
  try {
    if (!Purchases || typeof Purchases.getOfferings !== 'function') return null;
    const offerings = await Purchases.getOfferings();
    return offerings.all['lifespan'] || offerings.current;
  } catch (e) {
    console.warn('[RevenueCat] Error getting offerings:', e);
    return null;
  }
};

export const purchasePackage = async (pack: PurchasesPackage) => {
  try {
    if (!Purchases || typeof Purchases.purchasePackage !== 'function') return false;
    const { customerInfo } = await Purchases.purchasePackage(pack);
    return typeof customerInfo.entitlements.active['pro'] !== 'undefined';
  } catch (e: any) {
    if (!e?.userCancelled) {
      console.warn('[RevenueCat] Purchase error:', e);
    }
    return false;
  }
};

export const restorePurchases = async () => {
  try {
    if (!Purchases || typeof Purchases.restorePurchases !== 'function') return false;
    const customerInfo = await Purchases.restorePurchases();
    return typeof customerInfo.entitlements.active['pro'] !== 'undefined';
  } catch (e) {
    console.warn('[RevenueCat] Restore error:', e);
    return false;
  }
};

export const checkEntitlement = async () => {
  try {
    if (!Purchases || typeof Purchases.getCustomerInfo !== 'function') return false;
    const customerInfo = await Purchases.getCustomerInfo();
    return typeof customerInfo.entitlements.active['pro'] !== 'undefined';
  } catch (e) {
    // Suppress console error in dev to avoid noise if module is missing
    return false;
  }
};
