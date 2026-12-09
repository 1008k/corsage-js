# CorsageJS

サイトに、ひと束の便利機能を。

既存のWebサイトのメタデータとブラウザ標準機能を活用し、共有・購読・フォロー・言語切替などの便利機能を、設定なしでコンパクトなダイアログにまとめる軽量JavaScriptライブラリ。

*Little utilities, naturally gathered.*

**[ライブデモを試す](https://1008k.github.io/corsage-js/)** · [English demo](https://1008k.github.io/corsage-js/demo/en.html)

ブラウザ上で配置・表示項目・メタデータ・CSSを変更し、プレビューを確認しながら導入コードを生成できる。

## 導入イメージ

0.xは初期利用向けのバージョン。1.0まではAPIや外観が変更される可能性がある。

配布資産一式を配置し、スクリプトを読み込むだけで、画面右下に三点リーダーのボタンが表示される。内部モジュールは必要時に自動取得する。

```html
<script src="/corsage.js" defer></script>
```

表示する機能を指定する場合（指定順はグループ内に適用）:

```html
<script src="/corsage.js" defer data-items="share copy rss"></script>
```

サイトがhtmlのdata-theme属性によるライト・ダーク切替と、属性なしでのOS設定への追従に対応している場合:

```html
<script src="/corsage.js" defer data-theme="attribute:data-theme"></script>
```

クラスやCSS color-schemeによる切替にも対応する。サイトの外観管理をCorsageJSに委ねる場合に指定する。

サイトの既存ボタンで開く場合（標準ボタンは表示しない）:

```html
<button type="button" class="site-menu">サイトメニュー</button>
<script src="/corsage.js" defer data-trigger=".site-menu"></script>
```

任意のHTML・SVG要素を複数指定できる。クリックの既定動作は抑止する。入口の見た目やアクセシビリティはサイト側で管理するため、通常はbuttonを推奨する。読み込み中はaria-busy属性で状態を取得できる。[外部トリガーのデモ](https://1008k.github.io/corsage-js/demo/trigger.html)はPagesの更新後に利用できる。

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

## CDN・自己ホスト

[jsDelivr](https://www.jsdelivr.com/)から公開済みのバージョンを固定して読み込む。以下は0.1.0の導入コード（タグ公開後に利用可能）。

```html
<script src="https://cdn.jsdelivr.net/gh/1008k/corsage-js@v0.1.0/dist/corsage.js" defer></script>
```

自己ホストする場合は[GitHub Releases](https://github.com/1008k/corsage-js/releases)からZIPを取得し、`dist/` の構成を維持して配置する。[Changelog](CHANGELOG.md)で変更内容を確認できる。

## 対応ブラウザ

Chrome / Edge / Android Chrome 120以降、Firefox 117以降、Safari / iOS Safari 17.2以降を初期版の設計目標とする。実機確認は公開前に行う。共有・コピーなどはブラウザのAPI対応状況と利用条件に応じて動作する。詳細は[対応ブラウザの仕様](docs/project-spec.md#対応ブラウザ)を参照。

## スタイルのカスタマイズ

通常版はデフォルトスタイルを同梱する。CSS変数とShadow Parts（`::part()`）でサイト側から上書きできる。

```html
<script src="/corsage.js" defer></script>
<link rel="stylesheet" href="/custom.css">
```

初期リリースは通常版のみとし、デフォルトの使い勝手と外観を作り込む。スタイルの公開インターフェースは[DESIGN.md](DESIGN.md)を参照。

## 特徴

- HTMLメタデータを二重管理せず、利用可能な機能を自動構成する。
- CMSやフレームワークに依存しない。
- 初期ロードを小さく保ち、補助機能を必要時に読み込む。
- 自身の配布資産の取得を除き、表示や検出のための外部通信・計測を行わない。

## ローカル開発

Bun 1.4.5以降を使用する。追加パッケージのインストールは不要。

```sh
bun run dev
```

開発サーバー起動時に配布資産をビルドする。ソース変更後は再ビルドしてブラウザを更新する。

| コマンド | 用途 |
| --- | --- |
| `bun run build` | 配布資産の生成・容量表示 |
| `bun run format` | Bun標準フォーマッタによる整形 |
| `bun run check` | 単体テストとビルド |
| `bun run test:browser` | Bun.WebViewによる主要導線の確認（Chrome系ブラウザが必要） |

`bun lint` は使用中の安定版で利用可能と確認できた段階で導入する。`bun check` は型検査であり、現状のJavaScriptプロジェクトでは必須にしない。

`http://127.0.0.1:4173/` でデモを確認する。配布する際は `dist/` 一式を同じディレクトリ構成で配置する。通常の開発ブランチでは生成物をGit管理しない。

## デモの公開

GitHub Pagesの設定（Settings → Pages → Source → GitHub Actions）を有効にし、Actionsの「Deploy demo to GitHub Pages」をmainから手動実行する。公開先は `https://1008k.github.io/corsage-js/`。設定・初回デプロイ前はアクセスできない。

デモは動作確認用で、正式なCDN配布とは分ける。日本語・英語のデモは同じ導入カスタマイザーを使用する。プレビューのheadにある検出用メタデータ（title、meta、対応するlink、JSON-LD）を編集し、機能の自動検出を試せる。headエディターでは実行用スクリプト・スタイルを編集しない。スタイルは別のCSSエディターで編集できる。各CSS変数の役割と標準値をコメントで示し、必要な指定やShadow Partsを有効にするとプレビューと導入コードに反映する。明暗別の配色には `light-dark()` を利用できる。プレビューのSNSリンクは各サービスのサンプルであり、提携を示さない。コードエディターはデモ専用のcode-input.jsとPrismを利用し、ドキュメントサイトへの移行時に撤去できる。本体の配布には含めない。配信対象はデモHTML・CSS・JS・フィード、デモ用ライブラリ、ビルド済みJS、ライセンス。GitHub Pagesの有効化前に公開範囲を確認する。修正後は同じworkflowを再実行する。

公開デモの日英カスタマイザーではGitHub Pages共通のGoogleタグ（`GTM-5BNJZS95`）を読み込む。公開ホストのトップレベルページに限定し、ローカル開発・CI・プレビューiframe・最小構成と外部トリガーの動作例・本体配布資産は計測対象外とする。計測設定はGoogle側で管理する。

## CI

コード・ビルド設定に変更があるPull Requestで `bun run check` と、生成済み配布資産を使ったブラウザスモークテストを実行する。ランナーにはChrome系ブラウザが必要。ビルド成功後はActionsのArtifactsから `corsage-dist`（配布資産一式）を取得できる。開発中の動作確認にも使うためDraftでも実行する。新しい実行が始まると同じPRの古い実行をキャンセルする。手動実行にも対応する。

ランナーはリポジトリ変数 `CI_RUNNER` で変更でき、未設定時は `ubuntu-latest` を使う。CIの成果物は検証用であり、正式リリース・デプロイは行わない。

## リリース

`package.json` のversionと `CHANGELOG.md` の対応する見出し（`## 0.1.0` 形式）をmainに反映し、Actionsの「Release」をmainから手動実行する。テスト・ビルド・ブラウザスモーク成功後、生成物を含む配布用コミットにバージョンタグを付け、GitHub ReleasesにZIPと変更内容を公開する。mainには生成物を追加しない。公開済みタグは上書きしない。

タグ作成前に失敗した場合は原因を修正して再実行する。タグ作成後にRelease登録だけ失敗した場合は、既存タグの `dist/` と `LICENSE` からZIPを作り、対応するChangelogを添えて同じタグのReleaseを手動作成する。タグを移動しない。公開後はCDNの入口と各モジュールが取得できること、CORS・MIME type、実サイトでの初回操作を確認する。

## ライセンス

[MIT License](LICENSE)。

## 開発文書

- [プロジェクト仕様](docs/project-spec.md)
- [デザイン方針](DESIGN.md)
- [アーキテクチャ](ARCHITECTURE.md)
- [設計判断の履歴](docs/project-history.md)

開発時の参照先は[policy-index.yaml](docs/policy-index.yaml)および[AGENTS.md](AGENTS.md)に従う。
