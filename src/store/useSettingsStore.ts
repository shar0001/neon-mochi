/**
 * Neon Mochi - Settings Store
 * アプリ設定（通知・ハプティクス・通貨・言語）の管理
 */

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

export type CurrencyCode = 'JPY' | 'USD' | 'EUR' | 'KRW';
export type LanguageCode = 'ja' | 'en';

interface SettingsState {
  // === 表示 ===
  currency: CurrencyCode;
  language: LanguageCode;

  // === 機能 ===
  hapticsEnabled: boolean;
  notificationsEnabled: boolean;
  showSavingsConfetti: boolean;

  // === Actions ===
  setCurrency: (currency: CurrencyCode) => void;
  setLanguage: (language: LanguageCode) => void;
  toggleHaptics: () => void;
  toggleNotifications: () => void;
  toggleSavingsConfetti: () => void;
  resetSettings: () => void;
}

const DEFAULT_SETTINGS = {
  currency: 'JPY' as CurrencyCode,
  language: 'ja' as LanguageCode,
  hapticsEnabled: true,
  notificationsEnabled: true,
  showSavingsConfetti: true,
};

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      ...DEFAULT_SETTINGS,

      setCurrency: (currency) => set({ currency }),
      setLanguage: (language) => set({ language }),
      toggleHaptics: () => set((s) => ({ hapticsEnabled: !s.hapticsEnabled })),
      toggleNotifications: () =>
        set((s) => ({ notificationsEnabled: !s.notificationsEnabled })),
      toggleSavingsConfetti: () =>
        set((s) => ({ showSavingsConfetti: !s.showSavingsConfetti })),
      resetSettings: () => set(DEFAULT_SETTINGS),
    }),
    {
      name: 'neon-mochi-settings',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);
