# CorsageJS

![CorsageJS：既存のメタデータから共有・購読・言語切替のUIを構成](https://raw.githubusercontent.com/1008k/happas_jp/main/src/assets/corsage-js/brand/eyecatch.webp)

[English](README.md) · 日本語

サイトに、ひと束の便利を。

既存のメタデータとブラウザ標準機能から、共有・購読・フォロー・言語切替などを自動構成する軽量JavaScriptライブラリ。

*Little utilities, naturally gathered.*

**[ライブデモを試す](https://corsage-js.happas.jp/playground/)** · [English demo](https://corsage-js.happas.jp/en/playground/) · [AIエージェントで導入](#aiエージェントで導入)

ブラウザ上で配置・表示項目・メタデータ・CSSを変更し、プレビューを確認しながら導入コードを生成できる。

## 導入

安定版v0.5.0を導入するには、サイト共通のHTMLに次のタグを追加する。

```html
<script src="https://cdn.jsdelivr.net/gh/1008k/corsage-js@v0.5.0/dist/corsage.js" defer></script>
```

画面右下のボタンから利用可能な機能を開ける。ランタイム依存・外部SDK・本体のアクセス計測はない。自己ホストでは[GitHub Releases](https://github.com/1008k/corsage-js/releases)から取得した配布資産一式を同じ構成で配置する。

## ドキュメント

[導入ガイド](https://corsage-js.happas.jp/guide/) · [カスタマイズ](https://corsage-js.happas.jp/customize/) · [v1設定リファレンス](https://corsage-js.happas.jp/reference/) · [Playground](https://corsage-js.happas.jp/playground/) · [変更履歴](CHANGELOG.md)

## 軽量性

既存のメタデータを再利用し、表示用モジュールは直接配置がある場合を除き操作時に読み込む。外観連携・メタデータ解析も必要な場合に限る。配布資産と明示された外部設定以外に、表示・検出のための外部通信は行わない。

## AIエージェントで導入

[導入用プロンプト](docs/install-with-ai.md)をコーディングエージェントに渡して導入を依頼できる。

## 開発・貢献

[CONTRIBUTING.md](CONTRIBUTING.md) · [仕様](docs/project-spec.md) · [デザイン](DESIGN.md) · [アーキテクチャ](ARCHITECTURE.md) · [サイト公開手順](website/README.md)

## ライセンス

[MIT](LICENSE)。アイコンは[Tabler Icons](https://github.com/tabler/tabler-icons)（MIT）。ブランドマークはリンク先の識別に用い、提携や推奨を示すものではない。

脆弱性は[セキュリティポリシー](https://github.com/1008k/.github/blob/main/SECURITY.md)に従って非公開で報告する。
