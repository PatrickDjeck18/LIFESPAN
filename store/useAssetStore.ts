import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  scheduleNotificationForAsset,
  cancelNotificationForAsset,
  cancelAllNotifications,
  scheduleNotificationsForAllAssets
} from '../utils/notifications';

export type Category = 'Home' | 'Health' | 'Auto' | 'Pets' | 'Other' | 'Tech' | 'Kitchen' | 'Garden' | 'Self-Care' | 'Sports' | 'Clothes' | 'Bills';

export type ThemePreference = 'light' | 'dark' | 'system';

export interface MaintenanceLog {
  id: string;
  date: string;
  note?: string;
  cost?: number;
  photoUri?: string; // For the "Visual Timeline" / filmstrip
}

export interface Asset {
  id: string;
  name: string;
  category: Category;
  icon?: string; // Emoji or Lucide icon name
  frequencyDays: number;
  lastLogDate: string;
  history: MaintenanceLog[];
  replacementUrl?: string;
  createdAt: string;
}

interface NotificationSettings {
  enabled: boolean;
  reminderDaysBefore: number; // Days before due date to send reminder
}

interface RateUsSettings {
  firstLaunchDate: string | null;
  rateUsShown: boolean;
  rated: boolean;
  dismissed: boolean;
}

interface AssetStore {
  assets: Asset[];
  notifications: NotificationSettings;
  rateUs: RateUsSettings;
  theme: ThemePreference;
  addAsset: (asset: Omit<Asset, 'id' | 'createdAt' | 'history'>) => void;
  updateAsset: (id: string, updates: Partial<Asset>) => void;
  deleteAsset: (id: string) => void;
  logMaintenance: (id: string, date?: string, note?: string, cost?: number, photoUri?: string) => void;
  deleteLog: (assetId: string, logId: string) => void;
  clearAllData: () => void;
  setNotificationSettings: (settings: Partial<NotificationSettings>) => void;
  refreshNotifications: () => Promise<void>;
  setRateUsStatus: (rated: boolean, dismissed: boolean) => void;
  checkAndShowRateUs: () => boolean;
  setTheme: (theme: ThemePreference) => void;
}

export const useAssetStore = create<AssetStore>()(
  persist(
    (set, get) => ({
      assets: [],
      theme: 'dark',
      notifications: {
        enabled: true,
        reminderDaysBefore: 3,
      },
      rateUs: {
        firstLaunchDate: null,
        rateUsShown: false,
        rated: false,
        dismissed: false,
      },

      addAsset: (assetData) => set((state) => {
        const newAsset = {
          ...assetData,
          id: Math.random().toString(36).substring(7),
          createdAt: new Date().toISOString(),
          history: [{ id: Math.random().toString(36).substring(7), date: assetData.lastLogDate }]
        };

        // Schedule notification if notifications are enabled
        if (state.notifications.enabled) {
          scheduleNotificationForAsset(newAsset, state.notifications.reminderDaysBefore);
        }

        return {
          assets: [...state.assets, newAsset]
        };
      }),

      updateAsset: (id, updates) => set((state) => {
        const newAssets = state.assets.map((a) => a.id === id ? { ...a, ...updates } : a);
        const updatedAsset = newAssets.find(a => a.id === id);

        if (updatedAsset && state.notifications.enabled) {
          scheduleNotificationForAsset(updatedAsset, state.notifications.reminderDaysBefore);
        }

        return { assets: newAssets };
      }),

      deleteAsset: (id) => set((state) => {
        // Cancel notification for this asset
        cancelNotificationForAsset(id);
        return {
          assets: state.assets.filter((a) => a.id !== id)
        };
      }),

      logMaintenance: (id, date = new Date().toISOString(), note, cost, photoUri) => set((state) => {
        const updatedAssets = state.assets.map((a) => {
          if (a.id === id) {
            const newLog: MaintenanceLog = { id: Math.random().toString(36).substring(7), date, note, cost, photoUri };
            const updatedAsset = {
              ...a,
              lastLogDate: date,
              history: [newLog, ...a.history]
            };

            // Reschedule notification after logging maintenance
            if (state.notifications.enabled) {
              scheduleNotificationForAsset(updatedAsset, state.notifications.reminderDaysBefore);
            }

            return updatedAsset;
          }
          return a;
        });
        return { assets: updatedAssets };
      }),

      deleteLog: (assetId, logId) => set((state) => {
        const updatedAssets = state.assets.map((a) => {
          if (a.id === assetId) {
            const newHistory = a.history.filter((log) => log.id !== logId);
            const lastLogDate = newHistory.length > 0 ? newHistory[0].date : a.createdAt;
            const updatedAsset = {
              ...a,
              lastLogDate,
              history: newHistory,
            };

            // Reschedule notification after deleting log
            if (state.notifications.enabled) {
              scheduleNotificationForAsset(updatedAsset, state.notifications.reminderDaysBefore);
            }

            return updatedAsset;
          }
          return a;
        });
        return { assets: updatedAssets };
      }),

      clearAllData: () => {
        cancelAllNotifications();
        set({ assets: [] });
      },

      setNotificationSettings: (settings) => set((state) => {
        const newSettings = { ...state.notifications, ...settings };

        // If enabling notifications, schedule all notifications
        if (newSettings.enabled && !state.notifications.enabled) {
          scheduleNotificationsForAllAssets(state.assets, newSettings.reminderDaysBefore);
        }

        // If disabling notifications, cancel all
        if (!newSettings.enabled && state.notifications.enabled) {
          cancelAllNotifications();
        }

        // If reminder days changed, reschedule all notifications
        if (newSettings.reminderDaysBefore !== state.notifications.reminderDaysBefore && newSettings.enabled) {
          scheduleNotificationsForAllAssets(state.assets, newSettings.reminderDaysBefore);
        }

        return { notifications: newSettings };
      }),

      refreshNotifications: async () => {
        const state = get();
        if (state.notifications.enabled) {
          await scheduleNotificationsForAllAssets(state.assets, state.notifications.reminderDaysBefore);
        }
      },

      setRateUsStatus: (rated, dismissed) => set((state) => ({
        rateUs: {
          ...state.rateUs,
          rateUsShown: true,
          rated,
          dismissed,
        }
      })),

      checkAndShowRateUs: () => {
        const state = get();
        const now = new Date();

        // Initialize first launch date if not set
        if (!state.rateUs.firstLaunchDate) {
          set({
            rateUs: {
              ...state.rateUs,
              firstLaunchDate: now.toISOString(),
            }
          });
          return false;
        }

        // Check if already rated, dismissed, or shown
        if (state.rateUs.rated || state.rateUs.dismissed || state.rateUs.rateUsShown) {
          return false;
        }

        // Check if 3 days have passed since first launch
        const firstLaunch = new Date(state.rateUs.firstLaunchDate);
        const daysSinceFirstLaunch = Math.floor((now.getTime() - firstLaunch.getTime()) / (1000 * 60 * 60 * 24));

        return daysSinceFirstLaunch >= 3;
      },
      
      setTheme: (theme) => set({ theme }),
    }),
    {
      name: 'lifespan-storage',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        assets: state.assets,
        notifications: state.notifications,
        rateUs: state.rateUs,
        theme: state.theme,
      }),
    }
  )
);
