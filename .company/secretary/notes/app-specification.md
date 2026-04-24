---
name: ちりつも アプリ仕様書
description: AIや外部メンバーへのアプリ全体説明ドキュメント。コンセプト・設計・現状を網羅。
type: project
---

# ちりつも — アプリ仕様書

> 作成: 2026-04-17 | 最終更新: 2026-04-18

---

## 1. コアコンセプト

### アプリ名
**ちりつも**（塵も積もれば山となる）

### テーマ：「我慢エンタメ」

> 「小さな我慢が大きなものになって、お得になっていると錯覚して楽しい気分になってほしい。我慢をエンタメにしたい。」

**普通の節約アプリとの違い：**

| 普通の節約アプリ | ちりつも |
|----------------|---------|
| 使わなかったお金を「節約した」と記録 | 「ゲットした！」と感じさせる |
| 管理・記録がゴール | 記録の瞬間が報酬（ゲーム的快感） |
| 数字の羅列 | もちキャラが感情で反応 |
| 義務感・しんどい | 毎日「今日も稼いだ」と感じるループ |

**競合ポジション：**
- マネーフォワード / Zaim → 「管理」アプリ
- **ちりつも → 「我慢＝エンタメ」アプリ**（ガチャ・ソシャゲのドーパミン設計を参考）

---

## 2. コアループ

```
我慢する
  ↓
「ゲットする！」ボタンを押す
  ↓
ビクトリーオーバーレイ（もちが喜ぶ・+¥金額・等価物表示）
  ↓
もちの状態が変化（ゲット量に応じて5段階）
  ↓
カレンダーに記録が積まれる
  ↓
また我慢したくなる
```

---

## 3. 画面構成

### タブ（4つ）

| タブ | ファイル | 役割 |
|------|---------|------|
| ホーム (`home`) | `app/(tabs)/index.tsx` | メイン。もちキャラ表示・今月のゲット進捗・記録一覧・ゲットするボタン |
| もち (`happy`) | `app/(tabs)/mochi.tsx` | もちの状態詳細・週別ペースグリッド・進捗バー |
| きおく (`calendar`) | `app/(tabs)/calendar.tsx` | 月次カレンダー。日ごとのゲット記録を可視化 |
| わたし (`person`) | `app/(tabs)/profile.tsx` | 累計統計・がんばり記録・設定 |

### モーダル画面

| 画面 | ファイル | 役割 |
|------|---------|------|
| 記録画面 | `app/record.tsx` | 金額入力・カテゴリ選択・ゲット演出 |

### 削除済み
- `app/battle/[id].tsx` — バトル画面（削除）
- `app/shop/index.tsx` — ショップ画面（削除）

---

## 4. もちキャラクター（5状態）

もちは「今月のゲット進捗÷期待ペース」で状態が変わる。

| 状態 | 名前 | 条件 | カラー | 画像ファイル |
|------|------|------|--------|------------|
| `great` | きらきらもち | 月間目標100%達成 | `#FFD84D`（ゴールド） | mochi-great.png |
| `good` | ほかほかもち | 週ペース以上 | `#00C875`（グリーン） | mochi-good.png |
| `neutral` | ふわふわもち | ペース比60〜99% | `#F59E0B`（アンバー） | mochi-neutral.png |
| `bad` | しゅんしゅんもち | ペース比25〜59% | `#EF4444`（レッド） | mochi-bad.png |
| `terrible` | どんよりもち | ペース比0〜24% | `#7C3AED`（パープル） | mochi-terrible.png |

**ペース計算式：**
```
pacingRatio = (今月ゲット合計 / 月間目標) / (現在週 × 0.25)
```

**アニメーション：** 状態ごとに浮遊振幅・速度が異なる。great=大きく弾む、terrible=ゆっくり沈む。2層グロー（外側+内側）で発光演出。

---

## 5. 記録の「ゲット演出」

`app/record.tsx` の保存フロー：

1. 金額入力中 → 等価物ヒント（例：「スタバ1杯分をゲット！」）をリアルタイム表示
2. 「ゲットする！」タップ → Haptic feedback（success）
3. ビクトリーオーバーレイが全画面に出現：
   - もち（great画像）
   - 「ゲット！」テキスト
   - `+¥500`（大きく表示）
   - 等価物テキスト（例：「スタバ1杯分をゲットした！」）
4. 1.4秒後にフェードアウト → ホームへ戻る

**等価物マッピング（`getEquivalent(amount)`）：**
```
≥¥10,000 → ディナーコース1回分
≥¥5,000  → 映画3本分
≥¥3,000  → 映画1本分
≥¥1,500  → スタバ3杯分
≥¥1,000  → ランチ1食分
≥¥600    → スタバ1杯分
≥¥300    → コンビニスイーツ1個分
≥¥100    → 自販機ジュース1本分
```

---

## 6. 状態管理（Zustand + AsyncStorage）

### useAppStore（`src/store/useAppStore.ts`）
メインデータストア。AsyncStorage永続化キー: `neon-mochi-app`

```ts
interface AppState {
  totalCoins: number;          // コイン残高
  totalSavings: number;        // 累計ゲット金額
  monthlyTargetAmount: number; // 月間目標（デフォルト¥10,000）
  currentStreak: number;       // 連続記録日数
  longestStreak: number;       // 最長連続記録
  lastSavedDate: string | null;
  savingsHistory: SavingsRecord[];
}

interface SavingsRecord {
  id: string;
  amount: number;
  category: string; // 'food' | 'drink' | 'convenience' | 'snack' | 'shopping' | 'fashion' | 'entertainment' | 'beauty' | 'other'
  note: string;
  savedAt: number; // timestamp
}
```

### その他のストア
| ストア | キー | 役割 |
|--------|-----|------|
| `useMochiStore` | `neon-mochi-mochi` | XP・気分・エネルギー（将来拡張用） |
| `useJarStore` | なし（非永続） | ジャーアニメーション状態 |
| `useSettingsStore` | なし | haptics・通知・通貨設定 |

---

## 7. デザインシステム

**テーマ：** ライトモード固定（ライト/ダーク切替なし）

**カラーパレット（`src/theme/index.ts`）：**
```
colors.ink         = #F9F9F7  (ウォームホワイト — 背景)
colors.offWhite    = #2D2D2D  (チャコールグレー — テキスト)  ← 命名が逆転注意
colors.stone       = #888888  (サブテキスト)
colors.electricMint = #00C875 (プライマリアクセント)
```

> ⚠️ **重要**: `colors.ink` と `colors.offWhite` の命名が直感と逆。`ink`=背景、`offWhite`=テキスト色。

**スペーシング基準:** 4px/8px/12px/16px/20px/28px/36px/48px/64px

**タイポグラフィ:**
- screenTitle: 28px / 800
- sectionTitle: 17px / 700
- body: 15px / 400
- label: 12px / 600 / uppercase

**コンポーネント:**
- `GlassCard` — 4バリアント（default/elevated/dark/subtle）
- `NeoButton` — primary/secondary/danger × 3サイズ
- `MochiCharacter` — 2層グロー、gyro視差、状態別画像
- `ProgressRing` — SVG円形プログレス

---

## 8. 技術スタック

```
Expo SDK 54 / React Native 0.81.5
expo-router (file-based routing)
React Native Reanimated v4 (アニメーション)
React Native Gesture Handler v2
Zustand + AsyncStorage (状態管理・永続化)
lucide-react-native (アイコン)
@expo/vector-icons / Ionicons (タブアイコン)
Expo Sensors (ジャイロスコープ)
TypeScript
```

**重要な設定:**
- `newArchEnabled: true`（New Architecture有効）
- `bundleIdentifier`: `com.neonmochi.app`
- `slug`: `neon-mochi`
- EAS Project ID: `e1457a1c-61b8-4223-96bb-b404bf690763`
- owner: `7nika`

**パスエイリアス:** `@/` → `src/`

---

## 9. ファイル構造（主要部分）

```
app/
├── _layout.tsx              # ルートスタック・SafeAreaProvider・StatusBar
├── record.tsx               # 記録モーダル（ゲット演出付き）
└── (tabs)/
    ├── _layout.tsx          # タブナビゲーション（Ionicons）
    ├── index.tsx            # ホーム画面
    ├── mochi.tsx            # もち詳細画面
    ├── calendar.tsx         # カレンダー記録画面
    ├── profile.tsx          # プロフィール・設定
    └── ranking.tsx          # ランキング（href: null で非表示）

src/
├── components/ui/
│   ├── MochiCharacter.tsx   # もちキャラクターコンポーネント
│   ├── GlassCard.tsx
│   ├── NeoButton.tsx
│   └── ProgressRing.tsx
├── engine/
│   └── mochiEvolution.ts    # もち状態ロジック・MOCHI_IMAGES定義
├── store/
│   ├── useAppStore.ts
│   ├── useMochiStore.ts
│   ├── useJarStore.ts
│   └── useSettingsStore.ts
├── utils/
│   ├── helpers.ts           # formatCurrency()
│   └── categories.ts        # CATEGORY_LABEL / CATEGORY_ICON マップ
├── hooks/
│   └── useHaptics.ts
└── theme/
    └── index.ts

assets/images/
├── mochi-great.png
├── mochi-good.png
├── mochi-neutral.png
├── mochi-bad.png
├── mochi-terrible.png
└── mochi-icon.png
```

---

## 10. 言語・UXコピーの方針

アプリ全体で「節約」という言葉を使わない。**すべて「ゲット」フレームで統一。**

| NG | OK |
|----|----|
| 節約した | ゲットした |
| 記録する | ゲットする！ |
| 今月の節約 | 今月のゲット |
| 累計節約 | 累計ゲット |
| 保存 | ゲット！ |

---

## 11. リリース状況・今後

- **目標:** 今週中にApp Store / Google Playへ提出
- **バックエンド:** なし（完全オフライン・AsyncStorage）
- **認証:** なし
- **課金:** 未実装（将来検討）
- **未実装の優先候補:**
  - マイルストーン達成アニメーション（¥10,000突破など）
  - プッシュ通知（毎日のリマインダー）
  - App Store用スクリーンショット生成
  - ストア説明文（「ゲット」フレームで）
