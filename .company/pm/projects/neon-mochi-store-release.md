---
created: "2026-04-17"
project: "Neon Mochi ストアリリース"
status: in-progress
tags: [ios, android, release, eas]
---

# プロジェクト: Neon Mochi — iOS / Android ストアリリース

## 概要
ちりつも（neon-mochi）をApp Store / Google Play Storeに公開する。
Expo EAS Buildを使ってネイティブバイナリを生成し、両ストアへ提出する。

## 現状スナップショット（2026-04-17）
- **Expo SDK**: 54 / React Native 0.81.5
- **EAS Project ID**: `e1457a1c-61b8-4223-96bb-b404bf690763`（設定済み）
- **Bundle ID**: `com.neonmochi.app`（iOS/Android共通）
- **バージョン**: 1.0.0 / buildNumber 1 / versionCode 1
- **eas.json**: `preview` プロファイルのみ。`production` プロファイルが未設定
- **アイコン・スプラッシュ**: assets/images/ に配置済み（内容要確認）
- **テストスイート**: なし

---

## ゴール
- App Store と Google Play Store 両方にバージョン 1.0.0 を公開する
- ストア審査を1回で通過する
- リリース後のクラッシュ率を初週 < 1% に抑える

---

## マイルストーン

| # | マイルストーン | 期限 | 状態 |
|---|-------------|------|------|
| 1 | 機能完成・バグゼロ確認 | — | 未着手 |
| 2 | ストア素材・法的文書 準備完了 | — | 未着手 |
| 3 | EAS production ビルド成功 | — | 未着手 |
| 4 | 内部テスト完了（TestFlight / Internal Testing） | — | 未着手 |
| 5 | ストア審査提出 | — | 未着手 |
| 6 | 公開 | — | 未着手 |

---

## Phase 1: 機能完成・バグ修正

### チェックリスト
- [ ] 全画面の動作確認（Home / Mochi / Battle / Shop / Ranking / Profile）
- [ ] ショップ画面：ガチャ機能が正常動作するか
- [ ] ランキング画面：表示内容が空でないか、初回起動時の状態を確認
- [ ] バトル画面：スワイプ連打・高速操作でのクラッシュがないか
- [ ] AsyncStorage：アプリ再起動後にデータが正しく復元されるか
- [ ] Skia液体ジャー：低スペック端末（Android）でのパフォーマンス確認
- [ ] ジャイロスコープ：センサーなし端末でのグレースフルデグレード確認
- [ ] ダークモード固定の表示崩れなし
- [ ] 縦向き固定（orientation: portrait）の動作確認

### QA連携
→ バグは `.company/qa/bugs/` にレポートを起票すること

---

## Phase 2: ストア素材・法的文書

### App Store（iOS）
- [ ] **アプリアイコン**: 1024×1024px PNG（透過なし）→ `assets/images/icon.png` の品質確認
- [ ] **スクリーンショット**（必須サイズ）:
  - 6.9インチ（iPhone 16 Pro Max相当）: 1320×2868px — 最低3枚
  - 6.5インチ（iPhone 14 Plus相当）: 1284×2778px — 最低3枚
- [ ] **アプリ名**: "Neon Mochi" または "ちりつも" — 30文字以内
- [ ] **サブタイトル**: 30文字以内
- [ ] **説明文**: 4000文字以内（日本語）
- [ ] **キーワード**: 100文字以内（カンマ区切り）例: 節約,貯金,ゲーム,家計簿,もち
- [ ] **プライバシーポリシーURL**: Apple必須。静的ページでOK（GitHub PagesやNotionでも可）
- [ ] **年齢レーティング**: 4+ 想定（暴力表現なし、課金なし）
- [ ] **価格**: 無料 or 有料（要決定）

### Google Play（Android）
- [ ] **アイコン**: 512×512px PNG
- [ ] **フィーチャーグラフィック**: 1024×500px（必須）
- [ ] **スクリーンショット**: 最低2枚（電話カテゴリ）、推奨8枚
- [ ] **アプリ名**: 30文字以内
- [ ] **短い説明**: 80文字以内
- [ ] **詳細な説明**: 4000文字以内
- [ ] **プライバシーポリシーURL**: Google Play必須
- [ ] **コンテンツレーティング**: 問診票に回答（ESRB相当）

### 法的文書
- [ ] プライバシーポリシー作成（オフラインアプリでも必須）
  - 収集データなし、センサー使用の明記
  - URL取得後 app.json の `ios.privacyManifest` に追記

---

## Phase 3: EAS ビルド設定

### eas.json に production プロファイル追加
```json
{
  "build": {
    "production": {
      "autoIncrement": true,
      "ios": {
        "buildConfiguration": "Release"
      },
      "android": {
        "buildType": "app-bundle"
      }
    }
  }
}
```
- [ ] `eas.json` に production プロファイルを追加
- [ ] `eas build --platform ios --profile production` を実行
- [ ] `eas build --platform android --profile production` を実行
- [ ] iOS: `.ipa` を App Store Connect にアップロード（`eas submit` または Transporter）
- [ ] Android: `.aab` を Google Play Console にアップロード

### 事前確認
- [ ] Apple Developer Program 加入済み（$99/年）
- [ ] Google Play デベロッパーアカウント作成済み（$25 初回のみ）
- [ ] EAS CLIにApple/Googleの認証情報を登録（`eas credentials`）

---

## Phase 4: 内部テスト

### iOS — TestFlight
- [ ] App Store Connect でアプリ登録
- [ ] TestFlight 内部テスト（最大100名）でインストール・動作確認
- [ ] クラッシュレポートを Xcode Organizer で確認

### Android — Internal Testing
- [ ] Google Play Console でアプリ作成
- [ ] 内部テストトラックに `.aab` をアップロード
- [ ] テスターにリンク共有して確認

### テスト観点
- [ ] iOS実機（iPhone）での全機能動作
- [ ] Android実機（Pixel or Galaxy）での全機能動作
- [ ] 初回起動フロー（オンボーディング）
- [ ] アプリ終了→再起動後のデータ保持
- [ ] メモリ不足時のクラッシュ耐性（バックグラウンド復帰）

---

## Phase 5: ストア審査提出

### iOS審査
- [ ] App Store Connect でメタデータ入力完了
- [ ] スクリーンショット・アイコンアップロード完了
- [ ] 審査メモ（Review Notes）記載: "オフラインアプリ。アカウント不要。センサーはモーション演出のみ使用。"
- [ ] 審査提出（通常2〜3営業日）

### Androidリリース
- [ ] Google Play Console でストアページ入力完了
- [ ] コンテンツレーティング問診票 回答完了
- [ ] 本番トラックに昇格（審査: 通常1〜3日）

---

## Phase 6: 公開後

- [ ] クラッシュフリーセッション率の確認（目標: > 99%）
- [ ] ストアレビューの初期モニタリング
- [ ] v1.0.1 ホットフィックス対応体制の確認

---

## リスクと対策

| リスク | 影響 | 対策 |
|--------|------|------|
| iOS審査リジェクト（センサー権限） | リリース遅延 | NSMotionUsageDescription を具体的に記載（設定済み） |
| Skia/Reanimated 4 の Native Moduleビルドエラー | ビルド失敗 | preview ビルドで事前確認してからproductionへ |
| Android低スペック端末でのパフォーマンス | UX低下 | Phase 1でSkia描画のFPS確認 |
| プライバシーポリシー未整備による審査落ち | リリース遅延 | Phase 2で必ず先に作成 |

---

## 関連部署
- QA → バグレポート: `.company/qa/bugs/`
- クリエイティブ → スクリーンショット・ストア素材: `.company/creative/briefs/`
- マーケティング → ストア説明文・キーワード最適化: `.company/marketing/content-plan/`
