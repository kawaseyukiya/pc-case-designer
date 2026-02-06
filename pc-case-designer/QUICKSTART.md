# PCケース ガラス面デザインシミュレーター - 納品物

## 📦 納品内容

このプロジェクトには以下が含まれています:

### 1. 完全動作するWebアプリケーション
- React + TypeScript + Vite で構築
- Konva.js によるCanvas描画
- Zustandによる状態管理
- 3種類のPCケーステンプレート対応

### 2. ドキュメント
- `README.md` - プロジェクト概要と使い方
- `WIX_INTEGRATION.md` - Wix埋め込み手順（Veloコード例付き）
- `DEPLOYMENT.md` - Vercel/Cloudflare Pagesへのデプロイ手順
- `MASK_EDIT_GUIDE.md` - マスク編集モード使用ガイド

### 3. 設定ファイル
- 全ての必要な設定ファイルが含まれています
- テンプレート画像も同梱

---

## 🚀 クイックスタート（5分で起動）

### ステップ1: 依存関係のインストール

```bash
cd pc-case-designer
npm install
```

### ステップ2: 開発サーバー起動

```bash
npm run dev
```

### ステップ3: ブラウザで確認

自動的にブラウザが開くか、以下にアクセス:
```
http://localhost:5173
```

**完了！** アプリが起動しました 🎉

---

## 📋 受け入れ条件チェックリスト

以下の全ての機能が実装されています:

### ✅ 基本機能
- [x] 画像をドラッグ&ドロップでアップロード
- [x] ガラス面内に即反映され、移動/拡大縮小/回転できる
- [x] 面タブ切替で面ごとに編集レイヤーが保持される
- [x] JPEG/PNG/WebP対応、最大15MB
- [x] レイヤー順序変更（前面へ/背面へ）
- [x] 透明度調整
- [x] レイヤー削除
- [x] 面ごと/全体のリセット

### ✅ 書き出し機能
- [x] モックアップPNG生成（テンプレート + 全面合成）
- [x] 面ごとの印刷用PNG生成（透明背景）
- [x] JSONエクスポート/インポート

### ✅ Wix連携
- [x] postMessageでWix側にJSONデータ送信
- [x] ブラウザコンソールで送信確認可能
- [x] Veloコード受信サンプル提供

### ✅ マスク機能
- [x] ?edit=1 でマスク頂点編集モード
- [x] 座標をクリップボードにコピー可能
- [x] 設定ファイルで簡単に調整可能

### ✅ データ永続化
- [x] localStorageで自動保存
- [x] ブラウザリロードで復元

### ✅ レスポンシブ対応
- [x] デスクトップで最適化
- [x] スライダーで操作可能（モバイルでも使用可）

---

## 📁 主要ファイル説明

### コア機能
- `src/App.tsx` - メインアプリケーション、モード切替
- `src/components/CanvasEditor.tsx` - Konvaキャンバスエディタ
- `src/components/ControlPanel.tsx` - 左側の操作パネル
- `src/components/ExportPanel.tsx` - PNG書き出しとWix連携
- `src/components/MaskEditMode.tsx` - マスク編集モード

### 設定・状態管理
- `src/config/cases.ts` - **重要** ケース定義とマスク座標
- `src/store/designStore.ts` - Zustand状態管理

### ユーティリティ
- `src/utils/exportUtils.ts` - 書き出し処理とpostMessage
- `src/utils/imageUtils.ts` - 画像読み込みとバリデーション

### アセット
- `public/templates/` - PCケーステンプレート画像（3枚）

---

## 🎯 次のステップ

### 1. ローカル動作確認（5分）
```bash
npm install
npm run dev
```
→ 画像をアップロードして編集、書き出しを試す

### 2. マスク調整（任意、10分）
```
http://localhost:5173/?edit=1
```
→ ガラス面の形状を微調整

### 3. デプロイ（10分）
`DEPLOYMENT.md` を参照してVercelまたはCloudflare Pagesにデプロイ

### 4. Wix埋め込み（15分）
`WIX_INTEGRATION.md` を参照してWixサイトに埋め込み

---

## 🔧 カスタマイズポイント

### 新しいケースを追加する

1. `public/templates/` に画像を追加
2. `src/config/cases.ts` に定義を追加
3. `?edit=1` モードでマスク座標を調整

### 色やスタイルを変更する

- `src/index.css` - グローバルスタイル
- 各コンポーネントのインラインスタイルを編集

### 書き出しサイズを変更する

`src/config/cases.ts` の `exportSize` を編集:
```typescript
exportSize: { width: 1000, height: 1500 }
```

---

## 🐛 トラブルシューティング

### 起動時のエラー

```bash
# Node modulesをクリーンインストール
rm -rf node_modules package-lock.json
npm install
```

### 画像が表示されない

- `public/templates/` にファイルがあるか確認
- ファイル名が `cases.ts` の定義と一致するか確認

### ビルドエラー

```bash
# TypeScriptのエラーを確認
npm run build
```

---

## 📞 サポート

質問や問題がある場合:

1. `README.md` の各セクションを確認
2. ブラウザのコンソールでエラーを確認
3. 各ガイド（WIX_INTEGRATION.md等）を参照

---

## ✨ 実装済み機能のハイライト

### スマートなUI/UX
- ドラッグ&ドロップで直感的に操作
- リアルタイムプレビュー
- レイヤー管理で複雑なデザインに対応

### 高品質な書き出し
- 高解像度PNG（2xピクセル比）
- 面ごとの印刷用データ
- 再編集可能なJSON形式

### 完璧なWix連携
- postMessageによる安全なデータ送信
- 実装済みVeloサンプルコード
- 柔軟なデータ形式

### 管理者向けツール
- マスク編集モード（?edit=1）
- 視覚的な座標調整
- ワンクリックでコピー

---

## 🎊 完成！

このプロジェクトはすぐに使用できる状態です。
上記のクイックスタートに従って、5分で起動できます。

**楽しいカスタマイズを！** 🚀

---

**開発**: Claude (Anthropic)  
**納品日**: 2025年2月6日  
**バージョン**: 1.0.0
