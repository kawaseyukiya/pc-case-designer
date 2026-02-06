# デプロイ手順

## 1. Vercelへのデプロイ

### 前提条件
- Vercelアカウント（https://vercel.com）
- GitHubリポジトリ（推奨）

### 方法A: GitHub連携（推奨）

1. GitHubにリポジトリを作成してプッシュ
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git remote add origin https://github.com/YOUR_USERNAME/pc-case-designer.git
   git push -u origin main
   ```

2. Vercelダッシュボードにログイン
   - https://vercel.com/dashboard

3. 「New Project」をクリック

4. GitHubリポジトリをインポート

5. ビルド設定（自動検出されるはず）:
   - Framework Preset: `Vite`
   - Build Command: `npm run build`
   - Output Directory: `dist`

6. 「Deploy」をクリック

7. デプロイ完了後、URLが発行される（例: `https://pc-case-designer.vercel.app`）

### 方法B: Vercel CLI

```bash
# Vercel CLIのインストール（初回のみ）
npm install -g vercel

# ログイン
vercel login

# プロジェクトディレクトリで実行
cd pc-case-designer

# デプロイ（プレビュー）
vercel

# 本番デプロイ
vercel --prod
```

---

## 2. Cloudflare Pagesへのデプロイ

### 前提条件
- Cloudflareアカウント
- GitHubリポジトリ

### 手順

1. GitHubにリポジトリを作成してプッシュ（Vercel方法Aと同じ）

2. Cloudflareダッシュボードにログイン
   - https://dash.cloudflare.com

3. 「Pages」→「Create a project」

4. GitHubアカウントを連携してリポジトリを選択

5. ビルド設定:
   - Production branch: `main`
   - Build command: `npm run build`
   - Build output directory: `dist`

6. 「Save and Deploy」をクリック

7. デプロイ完了後、URLが発行される（例: `https://pc-case-designer.pages.dev`）

---

## 3. カスタムドメインの設定

### Vercel

1. プロジェクトダッシュボードで「Settings」→「Domains」
2. カスタムドメインを追加
3. DNSレコードを設定（A/CNAMEレコード）

### Cloudflare Pages

1. プロジェクト設定で「Custom domains」
2. ドメインを追加
3. Cloudflare DNSで自動設定される

---

## 4. 環境変数の設定（必要に応じて）

### Vercel

1. プロジェクト設定で「Environment Variables」
2. キーと値を追加（例: `VITE_WIX_ORIGIN=https://yourdomain.wixsite.com`）

### Cloudflare Pages

1. プロジェクト設定で「Environment variables」
2. Production/Preview環境ごとに設定

---

## 5. デプロイ後の確認

### チェックリスト

- [ ] アプリが正常に表示されるか
- [ ] 画像アップロードが動作するか
- [ ] PNG書き出しが動作するか
- [ ] postMessageが送信されるか（ブラウザコンソールで確認）
- [ ] マスク編集モード（`?edit=1`）が動作するか
- [ ] localStorageでの自動保存が機能するか

### デバッグ方法

ブラウザのDevToolsを開いて:

1. **Console**タブで以下を確認:
   ```
   📤 Data sent to Wix (parent window): {...}
   ```

2. **Network**タブで画像の読み込みを確認

3. **Application**タブ → **Local Storage**でデータ保存を確認

---

## 6. Wixへの埋め込み

デプロイURLが確定したら、`WIX_INTEGRATION.md` の手順に従ってWixサイトに埋め込みます。

```html
<iframe
  src="https://YOUR_DEPLOYED_URL.vercel.app"
  width="100%"
  height="800"
  frameborder="0"
></iframe>
```

---

## 7. 更新デプロイ

### GitHub連携の場合

```bash
# コード変更後
git add .
git commit -m "Update: 機能追加"
git push
```

→ 自動的にVercel/Cloudflare Pagesが再デプロイ

### Vercel CLI の場合

```bash
# 変更後
vercel --prod
```

---

## トラブルシューティング

### ビルドエラー

```bash
# ローカルでビルドテスト
npm run build

# エラーがあれば修正してから再デプロイ
```

### 画像が表示されない

- `public/templates/` に画像ファイルが存在するか確認
- ビルド時に `public` フォルダが `dist` にコピーされているか確認

### postMessageが動作しない

- iframe のsrcが正しいか確認
- ブラウザのCORS設定を確認
- Wix側の受信コードが正しいか確認

---

**完了！** 🎉

デプロイが完了したら、URLをチームに共有してテストしてください。
