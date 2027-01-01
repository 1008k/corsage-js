# CorsageJS

![CorsageJS：既存のメタデータから共有・購読・言語切替のUIを構成](https://raw.githubusercontent.com/1008k/happas_jp/main/src/assets/corsage-js/brand/eyecatch.webp)

[English](README.md) · 日本語

サイトに、ひと束の便利を。

既存のメタデータとブラウザ標準機能から、UIの二重管理を増やさずに共有・購読・フォロー・言語切替などを自動構成する軽量JavaScriptライブラリ。

- **メタデータから自動構成:** 共有、URLコピー、RSS/Atomフィード、言語切替（`hreflang`）、SNSフォロー（11サービス対応）、お問い合わせ、プライバシーポリシー、利用規約。
- **任意機能:** サイト内検索フォーム、外観切替（ライト/ダーク/自動）。
- **柔軟な配置:** 1つのメニュー、既存ボタンのトリガー化、`data-corsage` による直接配置。
- **外観調整:** Shadow DOMの既定スタイルをCSS変数とShadow Partsで上書き可能。

*Little utilities, naturally gathered.*

**[製品サイト](https://corsage-js.happas.jp/)** · [ライブデモ・カスタマイザー](https://corsage-js.happas.jp/playground/) · [変更履歴](CHANGELOG.md)

## 導入

安定版v1.0.0を導入するには、サイト共通のHTMLに次のタグを追加する。

```html
<script src="https://cdn.jsdelivr.net/gh/1008k/corsage-js@v1.0.0/dist/corsage.js" defer></script>
```

画面右下のボタンから利用可能な機能を開ける。ランタイム依存・外部SDK・本体のアクセス計測はない。自己ホストでは[GitHub Releases](https://github.com/1008k/corsage-js/releases)から取得した配布資産一式を同じ構成で配置する。入口と内部モジュールは同じバージョンを使用する。

## ドキュメント

[導入ガイド](https://corsage-js.happas.jp/guide/) · [カスタマイズ](https://corsage-js.happas.jp/customize/) · [設定リファレンス](https://corsage-js.happas.jp/reference/) · [Playground](https://corsage-js.happas.jp/playground/)

## 軽量性

初期読み込みは約5 KB（gzip、`corsage.js`）。既存のメタデータを再利用し、表示用モジュールは直接配置がある場合を除き操作時に読み込む。外観連携・メタデータ解析も必要な場合に限る。配布資産と明示された外部設定以外に、表示・検出のための外部通信は行わない。

## AIエージェントで導入

[導入用プロンプト](docs/install-with-ai.md)をコーディングエージェントに渡して導入を依頼できる。

## 開発・貢献

[開発・貢献ガイド](CONTRIBUTING.md) · [仕様](docs/project-spec.md) · [デザイン](DESIGN.md) · [アーキテクチャ](ARCHITECTURE.md) · [サイト公開手順](website/README.md)

## ライセンス

[MIT](LICENSE)。アイコンは[Tabler Icons](https://github.com/tabler/tabler-icons)（MIT）。ブランドマークはリンク先の識別に用い、提携や推奨を示すものではない。

脆弱性は[セキュリティポリシー](https://github.com/1008k/.github/blob/main/SECURITY.md)に従って非公開で報告する。
