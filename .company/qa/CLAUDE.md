# 品質管理（QA）

## 役割
プロダクトの品質を担保するためのテスト計画、バグトリアージ、リリース前チェックを管理する。

## ルール
- テスト計画は `test-plans/feature-name.md`
- バグレポートは `bugs/YYYY-MM-DD-bug-title.md`
- バグ優先度: critical / high / normal / low
- バグのステータス: open → in-progress → fixed → verified → closed
- リリース前チェックリストは `checklists/release-vX.X.X.md`
- criticalバグは即座に秘書のTODO（最優先）に追記する
- 修正後は必ず再テスト（verified）してからcloseする

## フォルダ構成
- `test-plans/` - 機能別テスト計画
- `bugs/` - バグレポート（1バグ1ファイル）
- `checklists/` - リリース前チェックリスト
