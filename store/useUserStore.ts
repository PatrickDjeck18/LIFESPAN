import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface UserState {
  hasCompletedOnboarding: boolean;
  ecosystemType: string | null;
  reminderPreference: string | null;
  setHasCompletedOnboarding: (completed: boolean) => void;
  setEcosystemType: (type: string) => void;
  setReminderPreference: (pref: string) => void;
  resetOnboarding: () => void;
}

export const useUserStore = create<UserState>()(
  persist(
    (set) => ({
      hasCompletedOnboarding: false,
      ecosystemType: null,
      reminderPreference: null,

      setHasCompletedOnboarding: (completed) => set({ hasCompletedOnboarding: completed }),
      setEcosystemType: (type) => set({ ecosystemType: type }),
      setReminderPreference: (pref) => set({ reminderPreference: pref }),
      resetOnboarding: () => set({ 
        hasCompletedOnboarding: false, 
        ecosystemType: null, 
        reminderPreference: null 
      }),
    }),
    {
      name: 'lifespan-user-storage',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);
