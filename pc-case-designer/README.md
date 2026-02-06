# PCケース ガラス面デザインシミュレーター

OCS GEAR向けのPCケースガラス面カスタムデザインツールです。ユーザーが画像をアップロードして、ガラス面に配置・編集し、印刷用PNGを書き出せます。

## 🎯 主要機能

- ✅ 3種類のPCケーステンプレート対応（HYTE Y70黒/白、DARKFLASH DS900白）
- ✅ ドラッグ&ドロップで画像アップロード（JPEG/PNG/WebP、最大15MB）
- ✅ 画像の移動・拡大縮小・回転・透明度調整
- ✅ 面ごとの編集レイヤー管理
- ✅ レイヤー順序変更（前面へ/背面へ）
- ✅ リアルタイムプレビュー
- ✅ PNG書き出し（モックアップ + 面ごとの印刷用透明背景PNG）
- ✅ Wix連携（postMessageでデータ送信）
- ✅ localStorageで自動保存（ブラウザリロードで復元）
- ✅ JSON エクスポート/インポート
- ✅ マスク編集モード（`?edit=1`）

## 📦 技術スタック

- **フロントエンド**: React 18 + TypeScript
- **ビルドツール**: Vite
- **Canvas描画**: Konva.js (react-konva)
- **状態管理**: Zustand
- **デプロイ**: Vercel / Cloudflare Pages

## 🚀 セットアップ

### 必要環境

- Node.js 18以上
- npm または yarn

### インストール

```bash
# 依存関係のインストール
npm install

# 開発サーバー起動
npm run dev
```

開発サーバーが起動したら、ブラウザで `http://localhost:5173` を開きます。

### ビルド

```bash
# 本番ビルド
npm run build

# プレビュー
npm run preview
```

## 📁 プロジェクト構成

```
pc-case-designer/
├── public/
│   └── templates/              # テンプレート画像
│       ├── Y70-Black-1.jpg
│       ├── Y70-Snow-White-1-700x700.jpg
│       └── K0001680596.jpg
├── src/
│   ├── components/
│   │   ├── CanvasEditor.tsx    # Konva キャンバスエディタ
│   │   ├── ControlPanel.tsx    # 左側の操作パネル
│   │   ├── ExportPanel.tsx     # 書き出し処理
│   │   └── MaskEditMode.tsx    # マスク編集モード
│   ├── config/
│   │   └── cases.ts            # ケース定義とマスク座標
│   ├── hooks/
│   │   └── useImage.ts         # 画像読み込みフック
│   ├── store/
│   │   └── designStore.ts      # Zustand状態管理
│   ├── types/
│   │   └── index.ts            # TypeScript型定義
│   ├── utils/
│   │   ├── exportUtils.ts      # 書き出しとWix連携
│   │   └── imageUtils.ts       # 画像処理ヘルパー
│   ├── App.tsx                 # メインアプリ
│   ├── main.tsx                # エントリーポイント
│   └── index.css               # グローバルスタイル
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
├── WIX_INTEGRATION.md          # Wix埋め込み手順
└── README.md
```

## 🎨 使い方

### 1. 基本操作

1. **ケース選択**: 左パネルでPCケースを選択
2. **面選択**: 編集したいガラス面（前面/側面/コーナー）を選択
3. **画像追加**: ドラッグ&ドロップ または ファイル選択で画像追加
4. **編集**: 
   - キャンバス上で画像をドラッグして移動
   - スライダーで回転・サイズ・透明度を調整
   - レイヤー順序を変更
5. **書き出し**: 下部の「PNG書き出し & Wixへ送信」ボタンをクリック

### 2. マスク編集モード（管理者用）

ガラス面のマスク座標を調整する場合:

```
http://localhost:5173/?edit=1
```

URLに `?edit=1` を付けてアクセスすると、マスクの頂点を編集できます。

1. 赤い点をドラッグして調整
2. 「座標をコピー」ボタンで正規化座標をクリップボードにコピー
3. `src/config/cases.ts` の該当箇所に貼り付け

### 3. Wix埋め込み

詳細は `WIX_INTEGRATION.md` を参照してください。

**簡易手順:**

1. アプリをVercel/Cloudflare Pagesにデプロイ
2. WixエディタでHTML iframe要素を追加
3. iframeのsrcにデプロイURLを設定
4. Veloコードで `onMessage` イベントを受信

## 📤 エクスポートデータ形式

```typescript
{
  type: "OCS_GEAR_CASE_DESIGN_EXPORT",
  payload: {
    caseId: "y70_black",
    timestamp: "2025-02-06T10:30:00.000Z",
    mockup: {
      dataUrl: "data:image/png;base64,...",  // 完成モックアップ
      width: 1024,
      height: 768
    },
    panels: {
      panel_front: {
        dataUrl: "data:image/png;base64,...",  // 前面の印刷用PNG
        width: 800,
        height: 1200
      },
      // 他の面も同様...
    },
    editState: { ... }  // 再編集用のJSON
  }
}
```

## 🔧 カスタマイズ

### 新しいケースの追加

`src/config/cases.ts` を編集:

```typescript
export const CASES: CaseConfig[] = [
  // 既存のケース...
  {
    id: 'new_case_id',
    label: '新しいケース名',
    templateImagePath: '/templates/new-case.jpg',
    panels: [
      {
        id: 'panel_front',
        label: '前面ガラス',
        polygonNormalizedPoints: [
          0.1, 0.2,  // 左上
          0.9, 0.2,  // 右上
          0.9, 0.8,  // 右下
          0.1, 0.8,  // 左下
        ],
        exportSize: { width: 800, height: 1200 },
        safeMargin: 20,
      },
      // 他の面...
    ],
  },
];
```

### スタイルのカスタマイズ

- `src/index.css`: グローバルスタイル
- 各コンポーネントのインラインスタイルを編集

## 🐛 トラブルシューティング

### 画像が読み込まれない

- ファイルサイズが15MBを超えていないか確認
- 対応形式（JPEG/PNG/WebP）か確認

### Wixでメッセージが受信できない

- ブラウザのコンソールで `postMessage` が実行されているか確認
- Wix側の `onMessage` イベントハンドラが正しく設定されているか確認
- HTML要素のIDが一致しているか確認

### ビルドエラー

```bash
# node_modulesを削除して再インストール
rm -rf node_modules package-lock.json
npm install
```

## 📝 ライセンス

このプロジェクトはOCS GEAR専用です。

## 🙋 サポート

質問や問題がある場合は、開発者に連絡してください。

## 🎯 今後の拡張案

- [ ] スマホ対応の強化（ピンチズーム）
- [ ] テキスト追加機能
- [ ] フィルター・エフェクト
- [ ] テンプレート画像の差し替え機能
- [ ] バックエンド保存（S3/R2連携）
- [ ] ユーザーアカウント機能
- [ ] SNSシェア機能

---

**開発者**: Claude (Anthropic)  
**作成日**: 2025年2月6日
