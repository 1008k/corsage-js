# CorsageJS

サイトに、ひと束の便利を。

既存のWebサイトのメタデータとブラウザ標準機能を活用し、共有・購読・フォロー・言語切替などの便利機能をコンパクトなダイアログにまとめる軽量JavaScriptライブラリ。

*Little utilities, naturally gathered.*

## 導入イメージ

仕様策定段階。以下は初期実装の仕様であり、まだ利用できる配布物はない。

スクリプトを読み込むだけで、画面右下に三点リーダーのボタンが表示される。

```html
<script src="/corsage.js" defer></script>
```

一部の機能を除外する場合:

```html
<script src="/corsage.js" defer data-exclude="rss share"></script>
```

サイトがhtmlのdata-theme属性によるライト・ダーク切替と、属性なしでのOS設定への追従に対応している場合:

```html
<script src="/corsage.js" defer data-theme="attribute:data-theme"></script>
```

クラスやCSS color-schemeによる切替にも対応する。サイトの外観管理をCorsageJSに委ねる場合に指定する。

ヘッダーやフッターなどに配置し、独自機能を追加する場合:

```html
<script src="/corsage.js" defer></script>
<web-corsage>
  <button type="button" data-item="privacy" id="privacy-settings">
    プライバシー設定
  </button>
</web-corsage>
```

独自ボタンの処理はサイト側で実装する。配置、表示順、検出対象などの詳細は[プロジェクト仕様](docs/project-spec.md)を参照。

## スタイルのカスタマイズ

通常版はデフォルトスタイルを同梱する。CSS変数とShadow Parts（`::part()`）でサイト側から上書きできる。

```html
<script src="/corsage.js" defer></script>
<link rel="stylesheet" href="/custom.css">
```

デフォルトの装飾を使用しない場合はCore版を使う。

```html
<script src="/corsage-core.js" defer></script>
<link rel="stylesheet" href="/my-skin.css">
```

デフォルトスタイルだけを別途読み込む場合は、Core版と `corsage.css` を組み合わせる。スタイルの公開インターフェースは[DESIGN.md](DESIGN.md)を参照。

## 特徴

- HTMLメタデータを二重管理せず、利用可能な機能を自動構成する。
- CMSやフレームワークに依存しない。
- 表示や検出のために外部通信・計測を行わない。

## 開発文書

- [プロジェクト仕様](docs/project-spec.md)
- [デザイン方針](DESIGN.md)
- [アーキテクチャ](ARCHITECTURE.md)
- [設計判断の履歴](docs/project-history.md)

開発時の参照先は[policy-index.yaml](docs/policy-index.yaml)および[AGENTS.md](AGENTS.md)に従う。実装追加時にセットアップ・テスト・ビルド手順を追記する。
