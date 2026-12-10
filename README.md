# CorsageJS

サイトに、ひと束の便利機能を。

既存のWebサイトのメタデータとブラウザ標準機能を活用し、共有・購読・フォロー・言語切替などの便利機能を、設定なしでコンパクトなダイアログにまとめる軽量JavaScriptライブラリ。

*Little utilities, naturally gathered.*

**[ライブデモを試す](https://1008k.github.io/corsage-js/)** · [English demo](https://1008k.github.io/corsage-js/demo/en.html) · [AIエージェントで導入](#aiエージェントで導入)

ブラウザ上で配置・表示項目・メタデータ・CSSを変更し、プレビューを確認しながら導入コードを生成できる。

## Lightweight by Design

必要なものだけを、必要なときに。入口はscriptタグ1つで導入でき、ダイアログは初回操作時、SNSは有効な項目に候補メタデータがある場合、外観連携は明示設定時に読み込む。ランタイム依存・外部SDK・本体のトラッキングはない。

| 配布ファイル（0.1.2） | gzip |
| --- | ---: |
| corsage.js（入口） | 3,126 B |
| dialog.js | 6,269 B |
| theme.js | 587 B |
| social.js | 2,755 B |
| 全ファイル合計 | 12,737 B |

[0.1.2のCIビルド実測](https://github.com/1008k/corsage-js/actions/runs/48447774750)による個別gzip圧縮サイズの合計。実際の転送量は利用機能、配信時の圧縮方式、キャッシュなどで変わる。

## 導入

0.xは初期利用向けのバージョン。1.0まではAPIや外観が変更される可能性がある。

HTMLのheadなど、サイト共通のレイアウトに次のタグを追加する。画面右下に三点リーダーのボタンが表示され、利用できる機能が自動構成される。内部モジュールは必要時に読み込まれる。

```html
<script src="https://cdn.jsdelivr.net/gh/1008k/corsage-js@v0.1.2/dist/corsage.js" defer></script>
```

更新時は[GitHub Releases](https://github.com/1008k/corsage-js/releases)で公開済みバージョンを確認し、固定バージョンを指定する。自己ホストする場合はReleaseのZIPを取得し、`dist/` 内の構成を維持して配置する。以降の例では自己ホスト時の `/corsage.js` を使用する。

[Changelog](CHANGELOG.md)

## 対応機能と有効化

既存のHTMLメタデータを利用するため、同じ情報をCorsageJS専用に再設定する必要はない。利用できない機能は表示されない。以下の例は必要なものだけを実際のサイトに合わせて追加する。すでに存在する場合は追加不要。URLはHTTP(S)に限定し、相対URLはページのbase URIを基準に解決する。

| 機能 | ID | 表示条件・設定 |
| --- | --- | --- |
| 共有 | `share` | Web Share APIでタイトルとcanonical URL（なければ現在のURL）を共有できる環境 |
| URLコピー | `copy` | 有効なcanonical URLまたは現在のHTTP(S) URL |
| Googleのお気に入り | `google` | 公開ホスト名からリンクを生成 |
| RSS / Atom | `rss` | `link[rel=alternate]` とフィードのMIME type |
| SNSフォロー | `social` | `meta` の `twitter:site` / `article:publisher`、`link` / `a` の `rel="me"`、運営主体のJSON-LD `sameAs` |
| 言語切替 | `language` | `link[rel=alternate][hreflang]` に他言語のURL |
| 外観切替 | `theme` | 対応するサイトの切替方式を `data-theme` で明示 |
| プライバシーポリシー | `privacy` | `link` / `a` の `rel="privacy-policy"` |
| 利用規約 | `terms` | `link` / `a` の `rel="terms-of-service"` |

### 共有・URLコピー

共有とURLコピーは操作時にheadの最初の有効なcanonical URLを取得し、未設定・無効の場合は現在のHTTP(S)ページURLを使う。共有では `document.title` もWeb Share APIに渡す。

```html
<title>Page title</title>
<link rel="canonical" href="https://example.com/article/">
```

Web Share APIで共有できない環境では共有ボタンを表示しない。キャンセルはエラーにせず、共有に失敗した場合は通知する。URLコピーはClipboard APIでコピーし、非対応・失敗時は選択可能なURLを表示して手動コピーを案内する。

### Googleのお気に入り

現在のホスト名を使ってGoogleのお気に入り登録画面へのリンクを生成する。例えば `www.google.com/preferences/favorites?q=example.com` に遷移する。追加のメタデータは不要。

localhost、IPアドレスなどのローカル向けホストでは表示しない。サイト内のページ単位ではなくホスト単位のリンクであり、Google側の掲載可否や登録状態は判定しない。

### RSS / Atom

headのalternateリンクからRSS・Atomフィードを検出する。

```html
<link rel="alternate" type="application/rss+xml" href="/feed.xml" title="RSS" hreflang="ja">
<link rel="alternate" type="application/atom+xml" href="/atom.xml" title="Atom">
```

有効なフィードから代表1件を選び、フォローのアイコン列に直接リンクを表示する。フィードの `hreflang` がページのhtml langと一致するものを優先し、一致するものがなければ記述順で最初の有効なフィードを採用する。RSSとAtomは同等に扱う。フィードがなければ非表示とする。複数のフィードを案内したい場合は `data-custom` と `data-key="rss"` で独自項目に置き換えられる。購読そのものはブラウザやフィードリーダーに委ねる。

### SNSフォロー

headのメタデータ、サイト運営者のプロフィールリンク、運営主体の構造化データから取得し、サービス名付きのプロフィールリンクを表示する。SNSのSDKや共有用ボタンは使用しない。

```html
<meta name="twitter:site" content="@example">
<meta property="article:publisher" content="https://www.facebook.com/example">
<link rel="me" href="https://github.com/example">
```

JSON-LDを使用する場合の例:

```html
<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "WebSite",
  "url": "https://example.com/",
  "publisher": {
    "@type": "Organization",
    "name": "Example",
    "sameAs": [
      "https://www.instagram.com/example/",
      "https://www.youtube.com/@example"
    ]
  }
}
</script>
```

body内の既存プロフィールリンクに `rel="me"` を追加する方法も利用できる。JSON-LDではWebSiteのpublisher、または現在のoriginのサイトルートを示すOrganization / PersonのsameAsを対象とし、運営主体を一意に特定できない場合は採用しない。記事著者のsameAsは対象外。

対応するプロフィールURLの例:

| サービス | URL形式の例 |
| --- | --- |
| X | `https://x.com/example` |
| Facebook | `https://www.facebook.com/example` |
| Instagram | `https://www.instagram.com/example/` |
| Pinterest | `https://www.pinterest.com/example/` |
| YouTube | `https://www.youtube.com/@example` |
| Threads | `https://www.threads.com/@example` |
| Bluesky | `https://bsky.app/profile/example.com` |
| LinkedIn | `https://www.linkedin.com/company/example/` |
| GitHub | `https://github.com/example` |
| TikTok | `https://www.tiktok.com/@example` |
| LINE公式アカウント | `https://line.me/R/ti/p/@example` |

Mastodonなど他のサービスは、明示した `rel="me"` のHTTP(S)プロフィールリンクを汎用リンクとして表示できる。通常の外部リンクや記事・共有用URLはプロフィールとして自動収集しない。例示URLは置き換え、実在するサイト運営者のアカウントを指定する。

検出順はtwitter:site、article:publisher、rel=me、sameAs。正規化した同一プロフィールは重複表示せず、異なるアカウントは保持する。有効な候補がなければ非表示とする。

### 言語切替

headのalternateリンクに指定された言語とURLを選択欄に表示し、選んだ言語のページに遷移する。

```html
<link rel="alternate" hreflang="ja" href="https://example.com/">
<link rel="alternate" hreflang="en" href="https://example.com/en/">
```

現在の言語はhtmlの `lang` 属性から判定する。現在の言語のalternateがなければ、必要に応じて現在のページを補う。言語名は可能な限り各言語の自称名を使う。重複言語やx-defaultは除外し、他言語の候補がなければ非表示とする。翻訳や翻訳先のURL生成は行わない。

### 外観切替

サイト側のCSSが対応する切替方式を指定する。ライト・ダーク・自動（OS設定）の三択を表示し、サイトとダイアログの外観を切り替える。未設定・不正な設定の場合は標準の外観切替を表示しない。

```html
<script src="/corsage.js" defer data-theme="attribute:data-theme"></script>
```

| 値 | サイト側の前提 |
| --- | --- |
| `attribute:data-theme` | htmlの属性値light / darkで切り替え、属性なしでOS設定に追従 |
| `class:dark` | htmlのdarkクラスの有無で切り替え |
| `color-scheme` | light-dark()などで使用中のcolor-schemeに連動 |

利用者の選択は同一originのlocalStorageに保存し、切替方式が一致する場合に復元する。保存できない環境でも現在のページの切替は可能。外観連携自体を無効にするにはscriptの `data-theme` を取り除く（data-itemsで外観切替の行を非表示にするだけでは復元は無効にならない）。

既存のテーマ管理と競合する場合は指定せず、必要なら独自項目から既存処理を利用する。CorsageJSがサイト全体のCSSを自動変換するわけではない。

#### 初期描画時のちらつき防止（任意）

本体をdeferで読み込む場合、保存済みの外観設定が復元されるまで異なる配色が一瞬表示されることがある。これを抑えるには、head内のスタイルシートより前に保存値を復元するインラインscriptを置く。

以下は `data-theme="attribute:data-theme"` の場合の例。

```html
<script>
  try {
    const saved = JSON.parse(
      localStorage.getItem("corsage-js:theme")
    );

    if (saved?.implementation === "attribute:data-theme") {
      if (["light", "dark"].includes(saved.mode)) {
        document.documentElement.dataset.theme = saved.mode;
      } else if (saved.mode === "auto") {
        document.documentElement.removeAttribute("data-theme");
      }
    }
  } catch {}
</script>
```

CorsageJS本体は引き続きdeferで読み込む。ほかの切替方式を使う場合は、保存値のimplementationとの照合とhtmlへの反映処理をその方式に合わせる。外観連携を無効にする場合は、このscriptも取り除く。CSPでインラインscriptを制限しているサイトでは、既存のnonceやhashなどの許可方式に従う。Astroではこのscriptに `is:inline` を付け、初期描画前に実行されるようにする。

### プライバシーポリシー・利用規約

headのlink要素またはbodyのa要素に指定されたrel属性から、各ポリシーページへのリンクを表示する。

```html
<link rel="privacy-policy" href="/privacy/">
<link rel="terms-of-service" href="/terms/">
```

既存のフッターリンクを利用する場合:

```html
<a href="/privacy/" rel="privacy-policy">プライバシーポリシー</a>
<a href="/terms/" rel="terms-of-service">利用規約</a>
```

headを優先し、各項目で最初の有効なHTTP(S)リンクを採用する。該当するリンクがなければその項目を表示しない。ポリシーページの推測や同意管理は行わない。

## 配置・表示項目の設定

| 属性 | 指定先 | 用途 |
| --- | --- | --- |
| `data-position` | script | 固定位置。bottom-right（既定）、bottom-left、top-right、top-left |
| `data-target` | script | 指定した要素の末尾に配置 |
| `data-trigger` | script | 指定した既存要素を入口にする |
| `data-items` | script | 空白区切りの機能IDで表示項目・グループ内順序を指定 |
| `data-theme` | script | サイト全体の外観切替方式 |
| `data-custom` | script | 独自項目の取得元をCSSセレクターで指定 |
| `data-key` | 独自項目 | 任意の識別子。標準IDと一致すれば置き換え |

表示項目と固定位置を指定する例:

```html
<script src="/corsage.js" defer data-items="share copy rss" data-position="bottom-left"></script>
```

ヘッダー末尾に配置する例:

```html
<script src="/corsage.js" defer data-target="#site-header"></script>
```

既存ボタンで開く例:

```html
<button type="button" class="site-menu">サイトメニュー</button>
<script src="/corsage.js" defer data-trigger=".site-menu"></script>
```

既存ボタンの見た目・名前・キーボード操作はサイト側で管理する。[外部トリガーのデモ](https://1008k.github.io/corsage-js/demo/trigger.html)も参照。

配置の優先順位はtrigger、target、position。

### 独自項目の追加

`data-custom` で取得元を指定すると、標準項目に独自項目を追加できる。どの配置方法とも組み合わせられる。

```html
<script src="/corsage.js" defer data-custom="#site-utilities"></script>
<div id="site-utilities" hidden>
  <a href="/contact/">お問い合わせ</a>
  <button type="button" id="cookie-settings">Cookie設定</button>
</div>
```

通常の追加では `data-key` は不要。自動検出された標準項目も引き続き表示される。

取得元は専用のhiddenコンテナとし、直接の子要素を独自項目として取り込む。元のDOMを初期化時に移動するため、イベントリスナーや入力値は保持されるが、親要素に依存するCSS・イベント委譲などには注意する。リンクはHTMLだけで動作し、Cookie設定などの処理はサイト側で実装する。

### 標準項目の置き換え

標準項目を独自のHTMLで置き換える場合は、その機能IDを `data-key` に指定する。次の例では標準の外観切替に代わり、サイト独自の切替ボタンを表示する（操作処理はサイト側で実装し、CorsageJSの `data-theme` は指定しない）。

```html
<script src="/corsage.js" defer data-custom="#site-utilities"></script>
<div id="site-utilities" hidden>
  <button type="button" data-key="theme" id="theme-toggle">外観切替</button>
</div>
```

同じIDの標準項目が検出されなくても独自項目は表示される。

### 独自項目の表示対象・順序を指定

`data-items` で表示項目を明示する場合は、表示したい独自項目にも `data-key` を付け、その値を `data-items` に含める。

```html
<script src="/corsage.js" defer
  data-custom="#site-utilities"
  data-items="copy contact cookie-settings">
</script>
<div id="site-utilities" hidden>
  <a href="/contact/" data-key="contact">お問い合わせ</a>
  <button type="button" data-key="cookie-settings" id="cookie-settings">Cookie設定</button>
</div>
```

この例ではURLコピーと2つの独自項目を表示する。`data-items` に含まれない項目やキーのない独自項目は表示されない。順序指定はグループ内で適用される。

独自項目の取得元が無効なら標準機能を継続するが、配置先や外部トリガーと競合する場合は初期化を中止する。詳細は[プロジェクト仕様](docs/project-spec.md)を参照。


## 外観のカスタマイズ

CSS変数とShadow Partsは、自動生成される `#corsage-js` に指定する。

```css
#corsage-js {
  --corsage-border-radius: .5rem;
  --corsage-background: Canvas;
}
#corsage-js::part(trigger) {
  color: navy;
}
```

利用できるCSS変数・パーツは[デザイン仕様](DESIGN.md)を参照。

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
Configure data-theme only when compatible with the site's actual theme
implementation and state management. Do not replace existing controls or
change unrelated site behavior without approval.

Verify the generated HTML, menu opening and closing, detected items,
responsive layout, theme behavior where configured, and loading of the
version-matched modules. Run the project's relevant checks.

Report changed files, the installed version, enabled features,
test results, and any missing information or unresolved limitations.
Do not deploy or publish without authorization.
```

## 対応ブラウザ

Chrome / Edge / Android Chrome 120以降、Firefox 117以降、Safari / iOS Safari 17.2以降を初期版の設計目標とする。実機確認は公開前に行う。共有・コピーなどはブラウザのAPI対応状況と利用条件に応じて動作する。詳細は[対応ブラウザの仕様](docs/project-spec.md#対応ブラウザ)を参照。

## スタイルのカスタマイズ

通常版はShadow DOM内にデフォルトスタイルを同梱する。CSS変数とShadow Parts（`::part()`）でサイト側から上書きできる。サイト側のcascade layerの順序調整や `!important` は不要。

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

標準・ブランドアイコンのSVGは[Tabler Icons](https://github.com/tabler/tabler-icons)（MIT）を使用する。著作権表示はLICENSEに含める。ブランド名・マークは各権利者に帰属し、プロフィールへのリンク先の識別に用いるもので、提携や推奨を示すものではない。

## 開発文書

- [プロジェクト仕様](docs/project-spec.md)
- [デザイン方針](DESIGN.md)
- [アーキテクチャ](ARCHITECTURE.md)
- [設計判断の履歴](docs/project-history.md)

開発時の参照先は[policy-index.yaml](docs/policy-index.yaml)および[AGENTS.md](AGENTS.md)に従う。
