import { create } from 'zustand';
import { Platform } from 'react-native';
import { checkEntitlement, initializePurchases, purchasePackage, restorePurchases } from '../utils/purchases';
import { PurchasesPackage } from 'react-native-purchases';

interface SubscriptionState {
  isPremium: boolean;
  isInitialized: boolean;
  initialize: () => Promise<void>;
  checkPremiumStatus: () => Promise<void>;
  purchase: (pack: PurchasesPackage) => Promise<boolean>;
  restore: () => Promise<boolean>;
  canAddAsset: (currentCount: number) => boolean;
}

export const useSubscriptionStore = create<SubscriptionState>((set, get) => ({
  isPremium: false,
  isInitialized: false,
  initialize: async () => {
    if (Platform.OS !== 'ios') return;
    await initializePurchases();
    await get().checkPremiumStatus();
    set({ isInitialized: true });
  },
  checkPremiumStatus: async () => {
    if (Platform.OS !== 'ios') return;
    const isPremium = await checkEntitlement();
    set({ isPremium });
  },
  purchase: async (pack) => {
    if (Platform.OS !== 'ios') return false;
    const success = await purchasePackage(pack);
    if (success) {
      set({ isPremium: true });
    }
    return success;
  },
  restore: async () => {
    if (Platform.OS !== 'ios') return false;
    const success = await restorePurchases();
    if (success) {
      set({ isPremium: true });
    }
    return success;
  },
  canAddAsset: (currentCount: number) => {
    if (Platform.OS !== 'ios') return true;
    if (get().isPremium) return true;
    return currentCount < 2; // Free users on iOS can only add 2 assets
  }
}));
