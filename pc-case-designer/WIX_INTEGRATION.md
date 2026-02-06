# Wix埋め込み手順

## 1. アプリのデプロイ

### Vercelでのデプロイ
```bash
# ビルド
npm run build

# Vercel CLIでデプロイ（初回）
npx vercel

# 本番デプロイ
npx vercel --prod
```

デプロイ後のURL例: `https://pc-case-designer.vercel.app`

### Cloudflare Pagesでのデプロイ
1. GitHubにリポジトリをプッシュ
2. Cloudflare Pagesで新規プロジェクト作成
3. ビルドコマンド: `npm run build`
4. 出力ディレクトリ: `dist`

---

## 2. Wixサイトへの埋め込み

### 2.1 HTML要素の追加

1. Wixエディタで埋め込みたいページを開く
2. 左メニューから「追加」→「埋め込みコード」→「HTML iframe」を選択
3. キャンバスに配置
4. サイズ調整（推奨: 幅1200px、高さ800px）

### 2.2 iframe設定

HTML要素をクリックし、「設定」から以下のコードを入力:

```html
<iframe
  id="caseDesigner"
  src="https://pc-case-designer.vercel.app"
  width="100%"
  height="800"
  frameborder="0"
  allow="clipboard-read; clipboard-write"
  style="border: none; display: block;"
></iframe>
```

### 2.3 postMessage受信コード（Velo）

Wixの「開発者ツール」→「Velo」を有効化し、ページコードに以下を追加:

```javascript
// ページコード (例: masterPage.js または該当ページのコード)

import wixWindow from 'wix-window';

$w.onReady(function () {
  
  // HTML要素のpostMessageを受信
  $w('#html1').onMessage((event) => {
    
    console.log('Received message from iframe:', event);
    
    // OCS GEAR デザインエクスポートデータの判定
    if (event.data && event.data.type === 'OCS_GEAR_CASE_DESIGN_EXPORT') {
      handleDesignExport(event.data.payload);
    }
  });
  
});

async function handleDesignExport(payload) {
  console.log('Design export received:', payload);
  
  // ペイロードの内容
  const {
    caseId,
    timestamp,
    mockup,      // { dataUrl, width, height }
    panels,      // { panel_front: { dataUrl, width, height }, ... }
    editState    // 再編集用のJSON
  } = payload;
  
  // 例1: モックアップ画像をWixデータベースに保存
  // (Wix Data APIを使用する場合)
  /*
  import wixData from 'wix-data';
  
  await wixData.insert('CaseDesigns', {
    caseId: caseId,
    timestamp: timestamp,
    mockupDataUrl: mockup.dataUrl,
    panelsData: JSON.stringify(panels),
    editStateJson: JSON.stringify(editState)
  });
  */
  
  // 例2: フォームの非表示フィールドに格納
  $w('#mockupImageInput').value = mockup.dataUrl;
  $w('#caseIdInput').value = caseId;
  $w('#editStateInput').value = JSON.stringify(editState);
  
  // 例3: ユーザーに通知
  wixWindow.showMessage('デザインが保存されました！', 'success');
  
  // 例4: 画像をダウンロードリンクとして表示
  displayDownloadLinks(mockup, panels);
}

function displayDownloadLinks(mockup, panels) {
  // モックアップ画像のダウンロードリンクを表示
  $w('#mockupDownloadButton').onClick(() => {
    downloadDataUrl(mockup.dataUrl, 'case-mockup.png');
  });
  
  // 各面の画像ダウンロードリンクを生成
  Object.entries(panels).forEach(([panelId, panelData]) => {
    // 動的にボタンを生成して配置するなど
    console.log(`Panel ${panelId}: ${panelData.width}x${panelData.height}`);
  });
}

function downloadDataUrl(dataUrl, filename) {
  const link = document.createElement('a');
  link.href = dataUrl;
  link.download = filename;
  link.click();
}
```

### 2.4 HTML要素のID設定

Wixエディタで埋め込んだHTML要素を選択し、プロパティパネルで:
- ID: `html1` (上記コードの `$w('#html1')` と一致させる)

---

## 3. データの活用例

### 受信データの構造

```typescript
{
  type: "OCS_GEAR_CASE_DESIGN_EXPORT",
  payload: {
    caseId: "y70_black",
    timestamp: "2025-02-06T10:30:00.000Z",
    mockup: {
      dataUrl: "data:image/png;base64,iVBORw0KG...",
      width: 1024,
      height: 768
    },
    panels: {
      panel_front: {
        dataUrl: "data:image/png;base64,iVBORw0KG...",
        width: 800,
        height: 1200
      },
      panel_side: {
        dataUrl: "data:image/png;base64,iVBORw0KG...",
        width: 700,
        height: 1200
      },
      panel_corner_or_display: {
        dataUrl: "data:image/png;base64,iVBORw0KG...",
        width: 200,
        height: 1200
      }
    },
    editState: { ... } // 再編集用のJSON
  }
}
```

### ユースケース

1. **受注フォーム連携**
   - モックアップ画像をフォームに添付
   - 面ごとの印刷用PNGを製造部門に送信

2. **データベース保存**
   - Wix Dataに顧客デザインを保存
   - 再編集のためにeditStateを保存

3. **メール送信**
   - 画像をメールに添付して顧客に確認メール送信

4. **カート連携**
   - カスタム商品としてカートに追加
   - 製品SKUにデザインデータを紐付け

---

## 4. セキュリティ設定（オプション）

アプリ側（React）で受信originを制限する場合:

```typescript
// src/utils/exportUtils.ts

export const sendToWix = (exportData: ExportData) => {
  const targetOrigin = 'https://yourdomain.wixsite.com'; // Wixサイトのドメイン
  
  if (window.parent && window.parent !== window) {
    window.parent.postMessage(exportData, targetOrigin);
  }
};
```

---

## 5. トラブルシューティング

### メッセージが受信できない場合

1. ブラウザのコンソールで確認
   - iframe内で `postMessage` が実行されているか
   - Wix側で `onMessage` イベントが発火しているか

2. HTML要素のIDを確認
   - `$w('#html1')` のIDが正しいか

3. Veloコードが有効か確認
   - Wixエディタで「開発モード」がONになっているか

### 画像が大きすぎる場合

- バックエンド保存モードの実装を検討（別途サーバーレス関数でS3/R2に保存）

---

## 6. 推奨設定

- **iframe幅**: 1200px以上
- **iframe高さ**: 800px以上
- **モバイル対応**: レスポンシブ設定を有効化（Wixのモバイルエディタで調整）

---

## 完成イメージ

```
┌─────────────────────────────────┐
│  Wixサイト (商品ページ)         │
│  ┌───────────────────────────┐  │
│  │ PCケース デザインツール   │  │
│  │ (iframe埋め込み)          │  │
│  │                           │  │
│  │  [ケース選択] [面選択]    │  │
│  │  [画像アップロード]       │  │
│  │  [プレビュー]             │  │
│  │  [書き出しボタン] ───→    │  │
│  └───────────────────────────┘  │
│         ↓ postMessage           │
│  ┌───────────────────────────┐  │
│  │ Velo コード (受信処理)    │  │
│  │ - データベース保存        │  │
│  │ - フォーム連携            │  │
│  │ - カート追加              │  │
│  └───────────────────────────┘  │
└─────────────────────────────────┘
```
