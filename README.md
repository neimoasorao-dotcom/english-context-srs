# ContextSRS

英語長文の抜粋1文ベースで単語・表現を高速復習するためのWebアプリ（GitHub Pages + Google Sheets / GAS連携）。

## URL
- **App**: https://neimoasorao-dotcom.github.io/english-context-srs/

## Google Sheets (GAS) 連携手順
1. スプレッドシート（シート名 `cards`）を開き、メニューの「拡張機能」→「Apps Script」を開く。
2. `gas/Code.gs` の内容を貼り付け、先頭の `API_TOKEN` を任意の合言葉に変更して保存。
3. 「デプロイ」→「新しいデプロイ」→ 種類「ウェブアプリ」→ アクセスできるユーザー「全員」でデプロイ。
4. 発行されたURLと `API_TOKEN` を、アプリ右上の歯車アイコン（設定）に入力して「設定を保存して同期」を押す。
