# 製品サイトの確認

`content/` に日本語、`content/en/` に英語のページを置く。Playgroundは `/playground/` と `/en/playground/` に置く。操作部分は `demo/index.html` と `demo/en.html` のマーカーで囲んだHTMLをビルド時に再利用する。プレビューのiframe、設定JSONと配布ファイルは従来の公開パスを使い、旧デモページも残す。

CorsageJSのリポジトリから次を実行すると、文書と既存デモ、ビルド済みの配布ファイルを新規ディレクトリへまとめられる。CorsageJS本体のビルドは `package.json` 指定のBunで行う。Starlight Kitの依存関係は製品リポジトリに追加しない。

```sh
bash scripts/prepare-website.sh /tmp/corsage-website
```

生成したディレクトリをStarlight Kitのプレビューまたはビルドに指定する。 `demo/` と `dist/` の公開パスは従来どおりとし、既存の設定JSONも同じ場所に配信する。

## 公開手順

[Pagesワークフロー](../.github/workflows/pages.yml)はStarlight KitをコミットSHAで固定する。PRではビルドのみ行う。初回は自動公開を有効にせず、切り替えPRをマージしただけでは公開しない。

1. GitHub PagesのSourceがGitHub Actionsであることを確認し、Actionsの「CorsageJS GitHub Pages」をmainから手動実行する。
2. 実サイトの日英トップ・ガイド・リファレンスと、Playgroundのライブプレビュー・コード生成を確認する。トップは製品概要に変わる。従来の `demo/`、設定JSON、`dist/corsage.js`、`LICENSE` のURLは維持する。
3. 初回の公開を確認してから、対象変更のmainへのpushで自動公開する設定を別PRで追加する。ガイドだけを更新し、実サイトへの自動反映を確認する。

公開を切り戻す場合は、切り替えPRをrevertして旧ワークフローを復元し、「Deploy demo to GitHub Pages」をmainから手動実行する。最初の切り替えに失敗しても、直前のPagesが正常なら公開先の設定は変更しない。
