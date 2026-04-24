# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm start          # Start Expo dev server (scan QR with Expo Go)
npm run ios        # Start with iOS simulator
npm run android    # Start with Android emulator
npm run web        # Start web version
npm run lint       # Run Expo linter
npx expo-doctor    # Diagnose environment/dependency issues
```

There is no test suite configured.

## What This App Is

**Neon Mochi (ちりつも)** — a gamified savings app. The core loop:

1. User logs a wasteful expense → becomes a "monster" (ムダヅカイ魔)
2. User swipes left/right in a battle screen to defeat the monster
3. Victory rewards coins proportional to spending amount/difficulty
4. Coins accumulate in a glass jar (福びん) visualization
5. A Mochi pet gains XP and evolves through 5 forms (Egg → Baby → Teen → Adult → Legend)

The app is fully offline — no backend, no API, no auth. All state persists via AsyncStorage.

## Architecture

### Routing (Expo Router — file-based)

```
app/
  _layout.tsx          # Root stack + SafeAreaProvider + GestureHandlerRootView
  (tabs)/              # Tab group: Home, Mochi pet, Ranking, Profile
    index.tsx          # Home: spawn/view monsters, stats overview
    mochi.tsx          # Pet screen: gyro parallax, care actions, evolution display
    ranking.tsx        # Achievements/leaderboard
    profile.tsx        # User stats history
  battle/[id].tsx      # Full-screen battle: gesture swipes, HP bar, victory
  shop/index.tsx       # Shop/gacha modal
```

### State (Zustand with AsyncStorage persistence)

Five stores, each single-responsibility:

| Store | Responsibility | Persist key |
|-------|---------------|-------------|
| `useAppStore` | Coins, total savings, streaks, battle history | `neon-mochi-app` |
| `useBattleStore` | Current monster, active battle state | `neon-mochi-battle` |
| `useMochiStore` | Pet form, XP, hunger, happiness, energy, mood | `neon-mochi-mochi` |
| `useJarStore` | Jar animation/visualization state | — |
| `useSettingsStore` | Haptics toggle, currency, theme | — |

No global React context — all stores are accessed directly via hooks.

### Engine (`src/engine/`)

- `monsterGenerator.ts` — 10 spending category templates (`CATEGORY_INFO`), each with a difficulty (1–5). `generateMonster(amount, category)` returns a typed monster object.
- `mochiEvolution.ts` — XP thresholds for each of the 5 evolution forms; `checkEvolution(xp)` returns current form.

### UI Components (`src/components/ui/`)

Four reusable atomic components: `NeoButton` (primary/secondary/danger, 3 sizes), `GlassCard` (4 glass-morphism variants), `ProgressRing` (circular progress), `LiquidGlassJar` (Skia-based animated jar).

### Theme (`src/theme/index.ts`)

Single source of truth for all design tokens. Uses 8px spacing baseline. Named text styles: `screenTitle`, `sectionTitle`, `body`, `label`, `amount`. Electric mint (`#00FFB2`) is the primary accent. Dark mode only — no light theme.

### Animation Patterns

- **React Native Reanimated 4** worklets for gesture-driven animations (battle swipes, jar fill)
- **Gesture Handler** `GestureDetector` for swipe attacks in battle screen
- **Expo Sensors** gyroscope for pet parallax on the Mochi screen (optional, gracefully degrades)
- **Skia** (`src/shaders/liquidGlass.ts`) SkSL shader for liquid jar effect

## Key Conventions

- Path alias `@/` maps to `src/` (configured in `babel.config.js` and `tsconfig.json`)
- Currency formatting: use `formatCurrency(amount, currency)` from `src/utils/helpers.ts` — supports JPY/USD/EUR/KRW with locale-aware formatting
- Haptic feedback: use `useHaptics()` from `src/hooks/useHaptics.ts`; check `settingsStore.hapticsEnabled` before firing
- All UI text with monetary values should go through `formatCurrency`; never hardcode `¥` symbols
