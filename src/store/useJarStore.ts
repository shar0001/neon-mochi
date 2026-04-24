import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

export interface GachaResult {
  id: string;
  item: string;
  emoji: string;
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
  pulledAt: number;
}

interface JarState {
  jarLevel: number;
  jarXP: number;
  gachaHistory: GachaResult[];

  addToJar: (coins: number) => void;
  pullGacha: () => GachaResult | null;
  resetJar: () => void;
}

const GACHA_POOL: Omit<GachaResult, 'id' | 'pulledAt'>[] = [
  { item: 'スター', emoji: '⭐', rarity: 'common' },
  { item: 'ハート', emoji: '💖', rarity: 'common' },
  { item: 'クローバー', emoji: '🍀', rarity: 'rare' },
  { item: 'ダイヤ', emoji: '💎', rarity: 'epic' },
  { item: '王冠', emoji: '👑', rarity: 'legendary' },
];

export const useJarStore = create<JarState>()(
  persist(
    (set, get) => ({
      jarLevel: 1,
      jarXP: 0,
      gachaHistory: [],

      addToJar: (coins) =>
        set((s) => {
          const newXP = s.jarXP + coins;
          const threshold = s.jarLevel * 500;
          if (newXP >= threshold) {
            return { jarXP: newXP - threshold, jarLevel: s.jarLevel + 1 };
          }
          return { jarXP: newXP };
        }),

      pullGacha: () => {
        const rand = Math.random();
        let item: (typeof GACHA_POOL)[number];
        if (rand < 0.01) {
          item = GACHA_POOL[4]; // legendary
        } else if (rand < 0.08) {
          item = GACHA_POOL[3]; // epic
        } else if (rand < 0.25) {
          item = GACHA_POOL[2]; // rare
        } else {
          item = GACHA_POOL[Math.floor(Math.random() * 2)]; // common
        }

        const result: GachaResult = {
          ...item,
          id: `${Date.now()}`,
          pulledAt: Date.now(),
        };
        set((s) => ({ gachaHistory: [result, ...s.gachaHistory] }));
        return result;
      },

      resetJar: () => set({ jarLevel: 1, jarXP: 0, gachaHistory: [] }),
    }),
    {
      name: 'neon-mochi-jar',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);
