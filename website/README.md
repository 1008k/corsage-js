# 製品サイトの確認

`content/` に日本語、`content/en/` に英語のページを置く。PlaygroundとJSONサンプルは既存の `demo/` を正本とし、製品サイト用に複製しない。

CorsageJSのリポジトリから次を実行すると、文書と既存デモ、ビルド済みの配布ファイルを新規ディレクトリへまとめられる。CorsageJS本体のビルドは `package.json` 指定のBunで行う。Starlight Kitの依存関係は製品リポジトリに追加しない。

```sh
bash scripts/prepare-website.sh /tmp/corsage-website
```

生成したディレクトリをStarlight Kitのプレビューまたはビルドに指定する。 `demo/` と `dist/` の公開パスは従来どおりとし、既存の設定JSONも同じ場所に配信する。

## PRでの確認と公開

[検証ワークフロー](../.github/workflows/website-check.yml)はStarlight KitのコミットSHAを固定し、PR上でビルドする。現在の手動公開ワークフローはこの段階では変更しない。

公開へ切り替える前に、GitHub Pagesのリポジトリ配下と独自ドメイン直下で、日英の各ページからPlaygroundへ進めること、既存URLでプレビュー・コード生成・サンプルJSONが使えることを確認する。合意後、一回の変更で旧公開処理を置き換える。切り戻す場合は公開処理を置き換えた変更を取り消し、旧ワークフローを手動実行する。
