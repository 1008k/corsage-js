# CorsageJS

サイトに、ひと束の便利を。

既存のWebサイトのメタデータから共有・購読・フォロー・言語切替などの便利機能を自動検出し、コンパクトなダイアログにまとめる軽量JavaScriptライブラリ。

*Little utilities, naturally gathered.*

## 特徴

- 既存のHTMLメタデータとブラウザ標準APIを活用するゼロコンフィグ設計。
- 三点リーダーから必要な機能へアクセスでき、普段の画面を圧迫しない。
- サイト固有のHTMLや操作を追加できる。
- CMSやフレームワークに依存せず、表示や自動検出のための外部通信を行わない。

## 開発状況

仕様策定段階。実装・配布は未開始。

導入イメージ（APIは検討中）:

```html
<script type="module" src="/corsage.js"></script>
<web-corsage></web-corsage>
```

## 開発文書

- [プロジェクト仕様](docs/project-spec.md)
- [デザイン方針](DESIGN.md)
- [アーキテクチャ](ARCHITECTURE.md)
- [設計判断の履歴](docs/project-history.md)

開発時の参照先と読み順は [policy-index.yaml](docs/policy-index.yaml) および [AGENTS.md](AGENTS.md) に従う。
