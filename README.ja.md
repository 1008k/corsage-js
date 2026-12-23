# CorsageJS

![CorsageJS：既存のメタデータから共有・購読・言語切替のUIを構成](https://raw.githubusercontent.com/1008k/happas_jp/main/src/assets/corsage-js/brand/eyecatch.webp)

[English](README.md) · 日本語

サイトに、ひと束の便利を。

既存のメタデータとブラウザ標準機能から、共有・購読・フォロー・言語切替などを自動構成する軽量JavaScriptライブラリ。

*Little utilities, naturally gathered.*

**[ライブデモを試す](https://1008k.github.io/corsage-js/playground/)** · [English demo](https://1008k.github.io/corsage-js/en/playground/) · [AIエージェントで導入](#aiエージェントで導入)

ブラウザ上で配置・表示項目・メタデータ・CSSを変更し、プレビューを確認しながら導入コードを生成できる。

## Lightweight by Design

必要なものだけを、必要なときに。**scriptタグ1つ・ランタイム依存ゼロ・遅延ロード・本体にトラッキングなし。** CMSやフレームワークを問わず、既存メタデータを再利用する。表示用モジュールは直接配置がある場合は起動時、それ以外は初回操作時、SNS・お問い合わせは有効な項目に候補メタデータまたは外部設定がある場合、標準外観連携は有効時に読み込む。外部SDKは使わず、配布資産と明示的に指定した外部設定の取得以外に表示・検出のための外部通信を行わない。

| 配布ファイル（1.0.0開発途中） | gzip |
| --- | ---: |
| corsage.js（入口） | 5,060 B |
| ui.js | 7,738 B |
| theme.js | 721 B |
| metadata.js | 3,071 B |
| 全ファイル合計 | 16,590 B |

[1.0.0のCIビルド実測](https://github.com/1008k/corsage-js/actions/runs/50710126422)による個別gzip圧縮サイズの合計。beta.3の最終計測値ではない。実際の転送量は利用機能、配信時の圧縮方式、キャッシュなどで変わる。

## 導入

安定版v0.5.0を導入するには、HTMLのheadなど、サイト共通のレイアウトに次のタグを追加する。画面右下に三点リーダーのボタンが表示され、利用できる機能が自動構成される。

```html
<script src="https://cdn.jsdelivr.net/gh/1008k/corsage-js@v0.5.0/dist/corsage.js" defer></script>
```

更新時は[GitHub Releases](https://github.com/1008k/corsage-js/releases)で公開済みバージョンを確認し、固定バージョンを指定する。自己ホストする場合はReleaseのZIPを取得し、`dist/` 内の構成を維持して配置する。以降の例では自己ホスト時の `/corsage.js` を使用する。

[Changelog](CHANGELOG.md)

## ドキュメント

[導入ガイド](https://1008k.github.io/corsage-js/guide/) · [カスタマイズ](https://1008k.github.io/corsage-js/customize/) · [v1設定リファレンス](https://1008k.github.io/corsage-js/reference/) · [Playground](https://1008k.github.io/corsage-js/playground/)

## AIエージェントで導入

既存サイトのコードを扱えるAIコーディングエージェントに、以下のプロンプトを渡して導入を依頼できる。既存サイトの調査結果をもとに、未掲載のSNSアカウントやフィードなど、利用者がすでに持っている情報を確認してから導入する。任意項目は省略できる。

```text
Install CorsageJS on this website.

Read the README and relevant documentation at
https://github.com/1008k/corsage-js
and check the latest published release:
https://github.com/1008k/corsage-js/releases

Follow this project's existing instructions and conventions.
Inspect the shared layout, rendered HTML metadata, existing site controls,
theme implementation, and security policy before editing.

Use a version-pinned jsDelivr script, or self-host the complete distribution
if required by the project. Add the script once using the existing layout
or asset-loading mechanism. Do not install unrelated dependencies.

Reuse existing canonical, RSS/Atom, hreflang, social profile and policy
metadata. Compare what the site already exposes with the features supported
by CorsageJS.

Before editing, summarize which features and profiles are already available.
Ask the user in one concise set of optional questions about relevant assets
they already have but the site does not yet expose: additional social
profiles (name the supported services not yet found), existing RSS/Atom
feeds, translated pages, and privacy policy or terms pages.
Also identify existing theme controls that could be integrated if relevant.
Ask for actual public URLs or settings, not credentials. Do not ask again
for information already found or supplied. Allow partial answers or skipping
all optional items, and wait for the user's response before adding them.
If interactive clarification is unavailable, use only confirmed information
and report the remaining opportunities.

Add only confirmed, relevant metadata using the site's existing metadata
generation mechanism. Do not invent URLs, accounts or translations, create
new accounts or pages, or introduce a new theme system as part of installation.

Use the default menu unless the existing layout calls for another placement.
Configure data-theme-color-mode only when compatible with the site's actual theme
implementation and state management. Do not replace existing controls or
change unrelated site behavior without approval.

Verify the generated HTML, menu opening and closing, detected items,
responsive layout, theme behavior where configured, and loading of the
version-matched modules. Run the project's relevant checks.

Report changed files, the installed version, enabled features,
test results, and any missing information or unresolved limitations.
Do not deploy or publish without authorization.
```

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

`http://127.0.0.1:4173/` でデモを確認する。配布する際は `dist/` 一式を同じディレクトリ構成で配置する。通常の開発ブランチでは生成物をGit管理しない。

## デモの公開

GitHub Pagesの設定（Settings → Pages → Source → GitHub Actions）を有効にし、Actionsの「CorsageJS GitHub Pages」をmainから手動実行する。[製品サイト](https://1008k.github.io/corsage-js/)と既存のPlaygroundをまとめて公開する。初回切り替えと切り戻しは[公開手順](website/README.md#公開手順)を参照。

デモは正式なCDN配布とは別に、日本語・英語共通のカスタマイザーを提供する。メタデータ・CSS・配置・表示項目の編集と導入コード生成を試せる。独自項目の追加先（slot）を選択でき、グループ内の順序変更とプレビューにも反映する。CSS編集欄では花をモチーフにした6種類のスタイルプリセットを選択し、明暗に追従するCSSを編集・導入コードとして取得できる。プリセットの配色にはlight-dark()に対応したブラウザが必要となる。デモ用のエディターは本体の配布資産に含めない。

アクセス計測にはGitHub Pages共通のGoogleタグ（`GTM-5BNJZS95`）を使用し、公開デモの日英カスタマイザーのトップレベルページに限定する。

## CI

コード・ビルド設定に変更があるPull Requestで `bun run check` と、生成済み配布資産を使ったブラウザスモークテストを実行する。ランナーにはChrome系ブラウザが必要。ビルド成功後はActionsのArtifactsから `corsage-dist`（配布資産一式）を取得できる。開発中の動作確認にも使うためDraftでも実行する。新しい実行が始まると同じPRの古い実行をキャンセルする。手動実行にも対応する。

ランナーはリポジトリ変数 `CI_RUNNER` で変更でき、未設定時は `ubuntu-latest` を使う。CIの成果物は検証用であり、正式リリース・デプロイは行わない。

同一リポジトリ内のmain向けPRに `maintenance:format` ラベルを付けると、Format PRが `bun run format` を実行し、差分があればPRブランチへコミットする。再実行はラベルを外して付け直す。外部forkは対象外。デモのvendor資産は整形しない。GITHUB_TOKENによるpushでは通常のPR CIが自動起動しないため、整形後のheadに対してCheckを手動実行する。

## リリース

`package.json` のversionと `CHANGELOG.md` の対応する見出し（`## 0.1.0` または `## 1.0.0-beta.1` 形式）をmainに反映し、Actionsの「Release」をmainから手動実行する。テスト・ビルド・ブラウザスモーク成功後、生成物を含む配布用コミットにバージョンタグを付け、GitHub ReleasesにZIPと変更内容を公開する。mainには生成物を追加しない。公開済みタグは上書きしない。betaは `x.y.z-beta.N`（Nは1以上）を指定するとpre-releaseとして公開する。

タグ作成前に失敗した場合は原因を修正して再実行する。タグ作成後にRelease登録だけ失敗した場合は、既存タグの `dist/` と `LICENSE` からZIPを作り、対応するChangelogを添えて同じタグのReleaseを手動作成する。betaの場合はpre-releaseを指定する。タグを移動しない。すでにReleaseが存在する場合は登録状態と添付ZIPを確認し、不足している資産だけを追加する。異なる内容のタグ・資産を上書きしない。公開後はCDNの入口と各モジュールが取得できること、CORS・MIME type、実サイトでの初回操作を確認する。

## ライセンス

[MIT License](LICENSE)。

標準・ブランドアイコンのSVGは[Tabler Icons](https://github.com/tabler/tabler-icons)（MIT）を使用する。著作権表示はLICENSEに含める。ブランド名・マークは各権利者に帰属し、プロフィールへのリンク先の識別に用いるもので、提携や推奨を示すものではない。

## 貢献・セキュリティ

セキュリティ修正は現行の開発版に適用し、新しいリリースで配布する。旧リリースは個別に保守しない。

不具合報告・機能提案・Pull Requestを歓迎する。参加方法は[CONTRIBUTING.md](CONTRIBUTING.md)、脆弱性の非公開報告は[共通セキュリティポリシー](https://github.com/1008k/.github/blob/main/SECURITY.md)を参照。

## 開発文書

- [プロジェクト仕様](docs/project-spec.md)
- [デザイン方針](DESIGN.md)
- [アーキテクチャ](ARCHITECTURE.md)
- [設計判断の履歴](docs/project-history.md)

開発時の参照先は[policy-index.yaml](docs/policy-index.yaml)および[AGENTS.md](AGENTS.md)に従う。
