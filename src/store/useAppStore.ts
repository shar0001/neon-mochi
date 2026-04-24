import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

export interface SavingsRecord {
  id: string;
  amount: number;
  category: string;
  note: string;
  savedAt: number;
}

export interface WishItem {
  id: string;
  name: string;
  description: string;
  amount: number;
  url: string;
  createdAt: number;
}

interface AppState {
  totalCoins: number;
  totalSavings: number;
  monthlyTargetAmount: number;
  currentStreak: number;
  longestStreak: number;
  lastSavedDate: string | null;
  savingsHistory: SavingsRecord[];
  wishList: WishItem[];

  addCoins: (amount: number) => void;
  spendCoins: (amount: number) => boolean;
  setMonthlyTarget: (amount: number) => void;
  addSaving: (record: Omit<SavingsRecord, 'id' | 'savedAt'>) => void;
  updateStreak: () => void;
  addWish: (item: Omit<WishItem, 'id' | 'createdAt'>) => void;
  removeWish: (id: string) => void;
  resetState: () => void;
}

const DEFAULT_STATE = {
  totalCoins: 0,
  totalSavings: 0,
  monthlyTargetAmount: 10000,
  currentStreak: 0,
  longestStreak: 0,
  lastSavedDate: null as string | null,
  savingsHistory: [] as SavingsRecord[],
  wishList: [] as WishItem[],
};

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      ...DEFAULT_STATE,

      addCoins: (amount) =>
        set((s) => ({ totalCoins: s.totalCoins + amount })),

      spendCoins: (amount) => {
        if (get().totalCoins < amount) return false;
        set((s) => ({ totalCoins: s.totalCoins - amount }));
        return true;
      },

      setMonthlyTarget: (amount) => set({ monthlyTargetAmount: amount }),

      addSaving: (record) => {
        const newRecord: SavingsRecord = {
          ...record,
          id: `${Date.now()}-${Math.random()}`,
          savedAt: Date.now(),
        };
        set((s) => ({
          totalSavings: s.totalSavings + record.amount,
          savingsHistory: [newRecord, ...s.savingsHistory],
        }));
      },

      updateStreak: () => {
        const today = new Date().toDateString();
        const { lastSavedDate, currentStreak, longestStreak } = get();

        if (lastSavedDate === today) return;

        const yesterday = new Date(Date.now() - 86400000).toDateString();
        const newStreak = lastSavedDate === yesterday ? currentStreak + 1 : 1;

        set({
          currentStreak: newStreak,
          longestStreak: Math.max(newStreak, longestStreak),
          lastSavedDate: today,
        });
      },

      addWish: (item) => {
        const newItem: WishItem = {
          ...item,
          id: `${Date.now()}-${Math.random()}`,
          createdAt: Date.now(),
        };
        set((s) => ({ wishList: [...s.wishList, newItem] }));
      },

      removeWish: (id) =>
        set((s) => ({ wishList: s.wishList.filter((w) => w.id !== id) })),

      resetState: () => set(DEFAULT_STATE),
    }),
    {
      name: 'neon-mochi-app',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);
