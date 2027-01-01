# 製品サイトの確認

`content/` に日本語、`content/en/` に英語のページを置く。Playgroundは `/playground/` と `/en/playground/` に置く。操作部分は `demo/index.html` と `demo/en.html` のマーカーで囲んだHTMLをビルド時に再利用する。プレビューのiframe、設定JSONと配布ファイルは従来の公開パスを使い、旧デモページも残す。

CorsageJSのリポジトリから次を実行すると、文書と既存デモ、ビルド済みの配布ファイルを新規ディレクトリへまとめられる。CorsageJS本体のビルドは `package.json` 指定のBunで行う。Starlight Kitの依存関係は製品リポジトリに追加しない。

```sh
bash scripts/prepare-website.sh /tmp/corsage-website
```

生成したディレクトリをStarlight Kitのプレビューまたはビルドに指定する。 共通素材は `assets/` に配置し、`demo/` と `dist/` の公開パスは従来どおりとし、既存の設定JSONも同じ場所に配信する。

## 公開手順

[Pagesワークフロー](../.github/workflows/pages.yml)はStarlight Kitの共通ワークフローを参照する。PRではビルドのみ行う。

GitHub PagesのSourceをGitHub Actionsに設定し、Actionsの「CorsageJS GitHub Pages」をmainから手動実行する。公開後は日英のトップ・ガイド・リファレンス、Playgroundのプレビューとコード生成、従来のデモ・配布資産のURLを確認する。
