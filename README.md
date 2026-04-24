# 🍡 Neon Mochi（ちりつも）

> **「ガマンをエンタメに」** — 次世代型貯金エンターテインメントアプリ

## 🚀 クイックスタート

### 前提条件
- Node.js v18+ (推奨: v25.9.0)
- npm v9+
- Expo Go アプリ (iOS/Android)

### セットアップ

```bash
# 1. プロジェクトディレクトリに移動
cd /Users/shar/Documents/アンチグラビティ/neon-mochi

# 2. 依存関係をインストール
npm install

# 3. Expo開発サーバーを起動
npx expo start
```

### 実機で確認
1. iOS/Androidの **Expo Go** アプリをインストール
2. ターミナルに表示されるQRコードをスキャン
3. アプリが実機に読み込まれます

### iOS Simulatorで確認
```bash
npx expo start --ios
```

### Android Emulatorで確認
```bash
npx expo start --android
```

## 📁 プロジェクト構造

```
neon-mochi/
├── app/                    # Expo Router (画面)
│   ├── (tabs)/             # タブナビゲーション
│   │   ├── index.tsx       # ホーム（討伐）
│   │   ├── jar.tsx         # 福びん（ガチャ）
│   │   ├── mochi.tsx       # Mochiペット
│   │   ├── ranking.tsx     # ランキング
│   │   └── profile.tsx     # プロフィール
│   ├── battle/[id].tsx     # バトル詳細
│   └── shop/index.tsx      # ショップ
├── src/
│   ├── components/ui/      # UI部品
│   ├── engine/             # ゲームロジック
│   ├── hooks/              # カスタムフック
│   ├── shaders/            # Skia SkSLシェーダー
│   ├── store/              # Zustand状態管理
│   ├── theme/              # デザインシステム
│   └── utils/              # ユーティリティ
└── assets/                 # アセット
```

## 🎮 コアループ

1. **支出入力** → 金額とカテゴリーを入力
2. **モンスター生成** → 支出がモンスター化
3. **スワイプ討伐** → 左右スワイプで撃破
4. **コイン獲得** → 報酬コインを取得
5. **福びん蓄積** → コインが瓶に貯まる
6. **Mochi成長** → XPでペットが進化

## 🎨 デザイン言語
- **Neo-Zen × Tactile Minimalism**
- カラー: セージグリーン / オフホワイト / チャコールグレー
- アクセント: エレクトリック・ミント (#00E5A0)
- 質感: セラミック / マット樹脂 / Liquid Glass
