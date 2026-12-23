# CorsageJS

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

以下の詳細な設定例はv1.0.0-beta.3向け。安定版の仕様は[0.5.0の導入手順](https://github.com/1008k/corsage-js/tree/v0.5.0)を参照。ベータ版の導入前にReleasesで公開状況を確認する。

## 対応機能と有効化

既存のHTMLメタデータから利用可能な機能を表示する。以下の例はサイトに不足しているメタデータを補う際に利用する。URLはHTTP(S)に限定し、相対URLはページのbase URIを基準に解決する。

| グループ | 機能 | `data-include` ID | Shadow Part | 検出元・有効条件 |
| --- | --- | --- | --- | --- |
| Search | 検索 | `search` | `item-search` | `data-search` またはJSONの `search` |
| Settings | 外観切替 | `color-mode` | `item-color-mode` | 対応するサイトの切替方式を `data-theme-color-mode` で明示 |
| Settings | 言語切替 | `language` | `item-language` | `link[rel=alternate][hreflang]` に他言語のURL |
| Share | 共有 | `share` | `item-share` | Web Share API、canonical URL（なければ現在のURL）、ページタイトル |
| Share | URLコピー | `copy` | `item-copy` | 有効なcanonical URLまたは現在のHTTP(S) URL |
| Follow | Googleのお気に入り | `google` | `item-google` | 公開ホスト名 |
| Follow | RSS / Atom | `feed` | `item-feed` | `link[rel=alternate]` とフィードのMIME type |
| Follow | SNSフォロー | `social` | `item-social` | `twitter:site`、`article:publisher`、`rel="me"`、運営主体のJSON-LD `sameAs` |
| Information | お問い合わせ | `contact` | `item-contact` | 運営主体のJSON-LD `contactPoint.url` |
| Information | プライバシーポリシー | `privacy` | `item-privacy` | `link` / `a` の `rel="privacy-policy"` |
| Information | 利用規約 | `terms` | `item-terms` | `link` / `a` の `rel="terms-of-service"` |

グループ順はSearch → Settings → Share → Follow → Information。配置方法によらず共通とする。独自HTMLは `slot` で既存グループに追加でき、通常のCSSで調整できる。

Shadow Partは `#corsage-js::part(item-google)` のように指定する。グループ全体のPartは順に `search`、`settings`、`actions`、`follow`、`information`。共通のPartとCSS変数は[デザイン仕様](DESIGN.md)を参照。

### 共有・URLコピー

共有とURLコピーは操作時にheadの最初の有効なcanonical URLを取得し、未設定・無効の場合は現在のHTTP(S)ページURLを使う。共有では `document.title` もWeb Share APIに渡す。

```html
<title>Page title</title>
<link rel="canonical" href="https://example.com/article/">
```

Web Share APIで共有できない環境では共有ボタンを表示しない。キャンセルはエラーにせず、共有に失敗した場合は通知する。URLコピーはClipboard APIでコピーし、成功時は操作したボタンに一時的に結果を表示する。非対応・失敗時は選択可能なURLを表示して手動コピーを案内する。

### Googleのお気に入り

現在のホスト名を使ってGoogleのお気に入り登録画面へのリンクを生成する。例えば `www.google.com/preferences/favorites?q=example.com` に遷移する。追加のメタデータは不要。

localhost、IPアドレスなどのローカル向けホストでは表示しない。サイト内のページ単位ではなくホスト単位のリンクであり、Google側の掲載可否や登録状態は判定しない。

### RSS / Atom

headのalternateリンクからRSS・Atomフィードを検出する。

```html
<link rel="alternate" type="application/rss+xml" href="/feed.xml" title="RSS" hreflang="ja">
<link rel="alternate" type="application/atom+xml" href="/atom.xml" title="Atom">
```

ページの言語に合うフィードを優先し、代表1件のURLを共有・コピーできるFeedボタンを表示する。共有先に対応するフィードリーダーがあれば購読に利用できる。複数のフィードを案内する場合は `data-item="feed"` で独自項目に置き換えられる。[検出・操作の詳細](docs/project-spec.md#フィードと言語)。

### SNSフォロー

headのメタデータ、サイト運営者のプロフィールリンク、運営主体の構造化データから取得し、サービス名付きのプロフィールリンクを表示する。

対応サービスをまとめたhead内のメタデータ例。実際に運営しているアカウントの情報だけを残し、既存のメタデータやJSON-LDがある場合はそちらを利用・更新する。

```html
<!-- X / Facebookの専用meta -->
<meta name="twitter:site" content="@example">
<meta property="article:publisher" content="https://www.facebook.com/example">

<!-- 明示的なプロフィールリンク -->
<link rel="me" href="https://github.com/example">
<link rel="me" href="https://line.me/R/ti/p/@example">
<link rel="me" href="https://mastodon.social/@example">

<!-- 運営主体の構造化データ -->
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
      "https://www.pinterest.com/example/",
      "https://www.youtube.com/@example",
      "https://www.threads.com/@example",
      "https://bsky.app/profile/example.com",
      "https://www.linkedin.com/company/example/",
      "https://www.tiktok.com/@example"
    ]
  }
}
</script>
```

上の例では検出方式を使い分けているが、対応する11サービスはすべて `rel="me"` または運営主体のJSON-LD `sameAs` でも指定できる。XとFacebookには専用metaによる検出もある。未対応サービスを汎用リンクとして表示する場合は `rel="me"` を使用する。

body内の既存プロフィールリンクに `rel="me"` を追加する方法も利用できる。JSON-LDではWebSiteのpublisher、または現在のoriginのサイトルートを示すOrganization / PersonのsameAsを対象とし、運営主体を一意に特定できない場合は採用しない。記事著者のsameAsは対象外。

対応するプロフィールURLの例:

| サービス | Shadow Part | URL形式の例 |
| --- | --- | --- |
| X | `item-x` | `https://x.com/example` |
| Facebook | `item-facebook` | `https://www.facebook.com/example` |
| Instagram | `item-instagram` | `https://www.instagram.com/example/` |
| Pinterest | `item-pinterest` | `https://www.pinterest.com/example/` |
| YouTube | `item-youtube` | `https://www.youtube.com/@example` |
| Threads | `item-threads` | `https://www.threads.com/@example` |
| Bluesky | `item-bluesky` | `https://bsky.app/profile/example.com` |
| LinkedIn | `item-linkedin` | `https://www.linkedin.com/company/example/` |
| GitHub | `item-github` | `https://github.com/example` |
| TikTok | `item-tiktok` | `https://www.tiktok.com/@example` |
| LINE公式アカウント | `item-line` | `https://line.me/R/ti/p/@example` |

各サービスは `data-include="social"` に含まれる。サービス別のShadow Partに加え、全SNS共通の `item-social` を持つ。Mastodonなど他のサービスは、明示した `rel="me"` のHTTP(S)プロフィールリンクを汎用リンク（`item-link`）として表示できる。通常の外部リンクや記事・共有用URLはプロフィールとして自動収集しない。例示URLは置き換え、実在するサイト運営者のアカウントを指定する。

検出順はtwitter:site、article:publisher、rel=me、sameAs。正規化した同一プロフィールは重複表示せず、異なるアカウントは保持する。有効な候補がなければ非表示とする。

### 言語切替

標準UIのラベル・メッセージは既定で英語で表示する。

headのalternateリンクに指定された言語とURLを選択欄に表示し、選んだ言語のページに遷移する。

```html
<link rel="alternate" hreflang="ja" href="https://example.com/">
<link rel="alternate" hreflang="en" href="https://example.com/en/">
```

現在の言語はhtmlの `lang` 属性から判定する。現在の言語のalternateがなければ、必要に応じて現在のページを補う。言語名は可能な限り各言語の自称名を使う。重複言語やx-defaultは除外し、他言語の候補がなければ非表示とする。翻訳や翻訳先のURL生成は行わない。

### 外観切替

サイト側のCSSが対応する切替方式を指定する。ライト・ダーク・自動（OS設定）の三択を表示し、サイトの外観を切り替える。CorsageJSの配色はサイト側のcolor-schemeを継承するため、属性・クラス方式ではサイト側のCSSでcolor-schemeも切り替える。外観連携を使わない場合も配色は継承される。未設定・不正な設定の場合は標準の外観切替を表示しない。

```html
<script src="/corsage.js" defer data-theme-color-mode="attribute:data-theme"></script>
```

| 値 | サイト側の前提 |
| --- | --- |
| `attribute:data-theme` | htmlの属性値light / darkで切り替え、属性なしでOS設定に追従 |
| `class:dark` | htmlのdarkクラスの有無で切り替え |
| `color-scheme` | light-dark()などで使用中のcolor-schemeに連動 |

利用者の選択は同一originのlocalStorageに保存し、切替方式が一致する場合に復元する。保存できない環境でも現在のページの切替は可能。`data-theme-color-mode` の未指定・不正値の場合、またはダイアログ・直接配置のどちらでも標準color-modeが有効でない場合は、標準の外観連携と保存値の復元を無効にする。保存値は削除しない。

既存のテーマ管理と競合する場合は指定せず、必要なら独自項目から既存処理を利用する。CorsageJSがサイト全体のCSSを自動変換するわけではない。

#### 初期描画時のちらつき防止（任意）

本体をdeferで読み込む場合、保存済みの外観設定が復元されるまで異なる配色が一瞬表示されることがある。これを抑えるには、head内のスタイルシートより前に保存値を復元するインラインscriptを置く。

以下は `data-theme-color-mode="attribute:data-theme"` の場合の例。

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

CorsageJS本体は引き続きdeferで読み込む。ほかの切替方式を使う場合は、保存値のimplementationとの照合とhtmlへの反映処理をその方式に合わせる。外観連携を無効にする場合（color-modeの除外・置換を含む）は、このscriptも取り除く。CSPでインラインscriptを制限しているサイトでは、既存のnonceやhashなどの許可方式に従う。Astroではこのscriptに `is:inline` を付け、初期描画前に実行されるようにする。

### サイト情報（Information）

お問い合わせ、プライバシーポリシー、利用規約をまとめたhead内のメタデータ例。実在するページの情報だけを指定し、既存のJSON-LDがあれば運営主体にContactPointを追加する。

```html
<!-- お問い合わせ -->
<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "Organization",
  "url": "https://example.com/",
  "contactPoint": {
    "@type": "ContactPoint",
    "url": "https://example.com/contact/"
  }
}
</script>

<!-- プライバシーポリシー・利用規約 -->
<link rel="privacy-policy" href="/privacy/">
<link rel="terms-of-service" href="/terms/">
```

| 機能 | JSON-LD | headのlink / bodyのa |
| --- | --- | --- |
| お問い合わせ | 運営主体の `contactPoint.url` | — |
| プライバシーポリシー | — | `rel="privacy-policy"` |
| 利用規約 | — | `rel="terms-of-service"` |

お問い合わせはSNSと同じ運営主体のJSON-LDから有効なURLを一意に特定できる場合に表示する。独自のお問い合わせリンクやフォーム起動ボタンは `data-item="contact"` で置き換えられる。

プライバシーポリシー・利用規約は既存のフッターリンクからも検出できる。

```html
<a href="/privacy/" rel="privacy-policy">プライバシーポリシー</a>
<a href="/terms/" rel="terms-of-service">利用規約</a>
```

headを優先し、各項目で最初の有効なHTTP(S)リンクを採用する。該当する情報がなければその項目を表示しない。ポリシーページの推測や同意管理は行わない。

### 検索（オプション）

既存の検索結果ページを持つサイトでは、検索URLを指定すると最上部の検索グループに検索フォームを表示する。

```html
<script src="/corsage.js" data-search="/?s={searchTerms}" defer></script>
```

`{searchTerms}` はクエリパラメーターの値に指定する（例: WordPressの `/?s={searchTerms}`）。入力をURLエンコードして同じタブで検索結果ページを開く。検索結果の生成はサイト側で行う。未指定・空・不正な値では表示しない。JSONの `search` も利用でき、HTML属性が優先される。空の `data-search` でJSONの検索設定を無効にできる。HTTP(S)のみ、認証情報を含むURLは不可。相対URLはHTML属性ではページのbase URI、JSONでは他のURL設定と同じ基準で解決する。

## 設定ファイル・インラインJSON

`data-config` で設定ファイルのURLまたはインラインJSONのIDを指定できる。設定ファイルは複数サイトでの共通管理にも利用できる。

```html
<script src="/corsage.js" data-config="https://example.com/corsage.json" defer></script>
```

```json
{
  "placement": "bottom-right",
  "include": "share copy feed social language color-mode contact privacy terms search",
  "social": ["https://github.com/example", "https://mastodon.social/@example"],
  "contact": "/contact/",
  "privacy": "/privacy/",
  "terms": "/terms/",
  "search": "/?s={searchTerms}"
}
```

[JSONサンプル](https://1008k.github.io/corsage-js/demo/config.json)を参照。ライブデモの設定欄では、現在の設定からJSONを生成・編集・コピー・ダウンロードし、HTML属性による上書きを確認できる。導入コードにはインラインJSONを含める。外部ファイルとして利用する場合はダウンロードしたJSONを配置し、配信先のCORSや取得可否を実サイトで確認する。

HTML内に設定を置く場合は、次のように `script[type="application/json"]` のIDを参照する。追加通信は発生しない。

```html
<script type="application/json" id="corsage-config">
{
  "placement": "inline",
  "placement-target": "#site-header",
  "include": "share copy feed social",
  "theme-color-mode": "attribute:data-theme"
}
</script>
<script src="/corsage.js" data-config="#corsage-config" defer></script>
```

HTML属性、JSON、本体の既定値の順に優先する。空属性も上書きとして扱う。インラインJSONではinclude、placement、placement-target、theme-color-mode、customを文字列で指定できる。外部の設定ファイルではincludeと固定配置のplacement、social・contact・privacy・terms・search・labels・localesのみを採用する。DOM操作や外観連携はHTML属性またはインラインJSONで指定する。未知キー・不正型は無視する。空のincludeは表示なし、空のtheme-color-modeは外観連携なし、空のplacement-target・customは指定解除とする。

SNSなどの運営者情報は独自項目、JSON、自動検出の順で優先する。未指定・不正値は自動検出、nullとSNSの空配列は非表示。SNSは一覧を置き換える。相対URLは設定ファイルの最終取得URLまたはインラインJSONを置いたページのbase URIを基準にする。信頼できる公開JSONを使用し、クロスオリジンではCORSとCSPのconnect-srcを確認する。設定ファイルは初期化前に一度取得する（最大5秒）。設定データは64KiB以下とする。外部ファイルの取得時は入口の表示と外観設定の復元が遅れる。失敗時はHTML側の設定と自動検出で初期化する。詳細は[仕様書](docs/project-spec.md#設定ファイルインラインjson)を参照。


### 言語別設定

共通JSONの `locales` に言語別の差分を指定できる。初期化時のhtml langを大文字・小文字を区別せず照合し、共通設定、基本言語、完全一致の順で上書きする。対象はcontact、privacy、terms、social、search、labels。URL・配列は項目単位で置き換え、既存の検証・相対URL解決・HTML属性の優先順位を維持する。無効なURLは既存の自動検出または非表示の規則に従う。配置・DOM操作・外観連携は対象外。labelsはキー単位で上書きし、空白のみ・非文字列は無視する。未指定は英語。追加通信や動的な言語監視は行わない。

```json
{
  "contact": "/contact/",
  "locales": {
    "ja": {
      "contact": "/ja/contact/",
      "labels": { "share": "共有", "copy": "コピー", "copyUrl": "URLコピー" }
    }
  }
}
```

[日本語ラベルの設定サンプル](demo/config.ja.json)に全ラベルキーを掲載する。

## 配置・表示項目の設定

| 属性 | 指定先 | 用途 |
| --- | --- | --- |
| `data-placement` | script | 配置方式。bottom-right（既定）、bottom-left、top-right、top-left、inline、trigger、none |
| `data-placement-target` | script | inline・trigger時の対象要素を指定 |
| `data-config` | script | 設定ファイルのURLまたはインラインJSONのID |
| `data-include` | script | 空白区切りの機能IDで表示項目・グループ内順序を指定 |
| `data-search` | script | 検索URLテンプレート（未指定時は非表示） |
| `data-theme-color-mode` | script | サイト全体の外観切替方式 |
| `data-custom` | script | 独自項目の取得元をCSSセレクターで指定 |
| `data-corsage` | 配置先のHTML要素 | 直接配置する標準項目ID（空白区切り） |
| `data-item` | 独自項目 | 任意の識別子。標準IDと一致すれば置き換え |
| `slot` | 独自項目 | 表示グループ（search、settings、actions、follow、information） |

表示項目と固定位置を指定する例:

```html
<script src="/corsage.js" defer data-include="share copy feed" data-placement="bottom-left"></script>
```

ヘッダー末尾に配置する例:

```html
<script src="/corsage.js" defer data-placement="inline" data-placement-target="#site-header"></script>
```

既存ボタンで開く例:

```html
<button type="button" class="site-menu">サイトメニュー</button>
<script src="/corsage.js" defer data-placement="trigger" data-placement-target=".site-menu"></script>
```

既存ボタンの見た目・名前・キーボード操作はサイト側で管理する。[外部トリガーのデモ](https://1008k.github.io/corsage-js/demo/trigger.html)も参照。

inline・triggerではdata-placement-targetが必須。未指定・空文字・無効なセレクター・該当要素なしの場合は警告して初期化しない。固定配置ではdata-placement-targetを無視する。placementの未指定・不正値は右下に固定配置する。

CSS Anchor Positioningに対応し、十分な画面領域と精密なポインターがある場合、標準トリガーの近くにダイアログを表示する。非対応環境・狭い画面・外部トリガーでは中央表示を維持する。

**0.4.0への移行:** `data-position` → `data-placement`、`data-target` → `data-placement-target`、`data-items` → `data-include`、`data-key` → `data-item`、`data-theme` → `data-theme-color-mode`。従来のdata-target単独指定には `data-placement="inline"` を追加し、data-triggerは `data-placement="trigger" data-placement-target="..."` に変更する。項目IDと対応するShadow Partのrss・themeはfeed・color-modeに変更する。サイト側の属性（例: `attribute:data-theme`）と保存キーは変更しない。

### 標準項目の直接配置

1.0では内部配布モジュールの `dialog.js` を `ui.js`、`social.js` を `metadata.js` に改名する。入口の指定や公開設定は変更しない。自己ホストでは同じバージョンの配布資産一式を更新する。

```html
<header data-corsage="language color-mode"></header>
<div data-corsage="share copy"></div>
<footer data-corsage="social feed"></footer>
<script src="/corsage.js" defer data-placement="none"
  data-theme-color-mode="attribute:data-theme"></script>
```

各領域に必要な標準項目だけを表示する。外観切替方式はサイトのCSSに合わせる。既存のダイアログも利用する場合はnoneを省略するか、通常の配置方式を指定する。data-includeとdata-customはダイアログに限り適用され、直接配置はdata-corsageで選択する。noneはHTML属性またはインラインJSONで指定する。

配置先にはdivやsectionなどを使用し、フォームやボタンの内部には配置しない。利用できない項目は表示しない。配置先の既存HTMLは保持する。外観は `[data-corsage] corsage-direct::part(item-copy)` のように調整でき、既存のCSS変数も利用できる。[直接配置のデモ](https://1008k.github.io/corsage-js/demo/inline.html) · [仕様](docs/project-spec.md#標準項目の直接配置)。

### 独自項目の追加

`data-custom` で取得元を指定すると、標準項目に独自項目を追加できる。ダイアログを利用するどの配置方法とも組み合わせられる。

```html
<script src="/corsage.js" defer data-custom="#site-utilities"></script>
<div id="site-utilities" hidden>
  <a href="/contact/">お問い合わせ</a>
  <button type="button" id="cookie-settings" slot="settings">Cookie設定</button>
</div>
```

通常の追加では `data-item` は不要。自動検出された標準項目も引き続き表示される。

取得元は専用のhiddenコンテナとし、直接の子要素を独自項目として取り込む。元のDOMを初期化時に移動するため、イベントリスナーや入力値は保持されるが、親要素に依存するCSS・イベント委譲などには注意する。リンクはHTMLだけで動作し、Cookie設定などの処理はサイト側で実装する。 `slot="settings"` のように既存グループへ追加できる。slot未指定の新規項目はサイト情報に追加される。

### 標準項目の置き換え

標準項目を独自のHTMLで置き換える場合は、その機能IDを `data-item` に指定する。次の例では標準の外観切替に代わり、サイト独自の切替ボタンを表示する（操作処理はサイト側で実装し、CorsageJSの `data-theme-color-mode` は指定しない）。

```html
<script src="/corsage.js" defer data-custom="#site-utilities"></script>
<div id="site-utilities" hidden>
  <button type="button" data-item="color-mode" id="theme-toggle">外観切替</button>
</div>
```

同じIDの標準項目が検出されなくても独自項目は表示される。

### 独自項目の表示対象・順序を指定

`data-include` で表示項目を明示する場合は、表示したい独自項目にも `data-item` を付け、その値を `data-include` に含める。

```html
<script src="/corsage.js" defer
  data-custom="#site-utilities"
  data-include="copy contact cookie-settings">
</script>
<div id="site-utilities" hidden>
  <a href="/contact/" data-item="contact">お問い合わせ</a>
  <button type="button" data-item="cookie-settings" id="cookie-settings" slot="settings">Cookie設定</button>
</div>
```

この例ではCookie設定（設定）、URLコピー、お問い合わせ（サイト情報の置換）を表示する。`data-include` に含まれない項目やキーのない独自項目は表示されない。順序指定はグループ内で適用される。グループ順は検索、設定、共有、フォロー、サイト情報。配置先の優先順は有効な `slot`、標準IDの所属グループ、サイト情報。slot未指定・空・不正値は標準IDまたは既定値で扱う。

独自項目の取得元が無効なら標準機能を継続するが、配置先や外部トリガーと競合する場合は初期化を中止する。詳細は[プロジェクト仕様](docs/project-spec.md)を参照。

## 外観のカスタマイズ

CSS変数とShadow Partsで、自動生成される `#corsage-js` や `corsage-direct` の外観を調整できる。

```css
#corsage-js {
  --corsage-border-radius: .5rem;
  --corsage-background: Canvas;
}
#corsage-js::part(trigger) {
  color: navy;
}
```

個別の標準項目を非表示にするには、項目全体のShadow Partを指定する。例えばGoogleのお気に入りとGitHubを表示しない場合:

```css
#corsage-js::part(item-google),
#corsage-js::part(item-github) {
  display: none;
}
```

SNS全体は `item-social`、グループ全体は `follow` などで指定できる。CSSによる非表示は検出・モジュール取得・外観設定の復元を停止しない。グループ内の全項目を隠しても区切り線や空状態は自動調整されないため、必要ならグループも非表示にする。処理自体を除外する場合は `data-include` を使う。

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

## 対応ブラウザ

Chrome / Edge / Android Chrome 120以降、Firefox 117以降、Safari / iOS Safari 17.2以降を設計上の最低対応バージョンとする（各最低バージョンでの動作は未検証）。共有・コピーなどはブラウザのAPI対応状況と利用条件に応じて動作する。詳細は[対応ブラウザの仕様](docs/project-spec.md#対応ブラウザ)を参照。

### 動作環境の注意点

新しいWeb標準を活用する軽量ライブラリのため、ブラウザの機能やサイトの配信設定によって利用できる項目が異なる。HTTPSでの利用を推奨する（localhostなどは安全なコンテキストとして扱われる場合がある）。

| 症状 | 確認すること |
| --- | --- |
| 入口が表示されない | JavaScriptの有効化、必須ブラウザ機能、配置設定、CSPのscript-src |
| ダイアログやSNS・お問い合わせが読み込めない | 開発者ツールのNetwork・ConsoleでモジュールのURL、HTTPステータス、CORS、JavaScriptのMIME type、CSP、混在コンテンツ、通信ブロックを確認 |
| 共有・コピーが利用できない | 安全なコンテキスト、ブラウザのAPI対応、利用者の操作・フォーカス、権限、Permissions-Policy、iframeの制限。コピーできない場合は手動コピーを利用できる |
| 外観設定が保存されない | localStorageの利用制限、プライベートブラウジング、iframeのsandboxなど。保存できなくてもページ内の切替は利用できる場合がある |

CDN・自己ホストともに、入口のscript URLを基準に内部モジュールを取得する。同じバージョンの配布資産一式を配置し、クロスオリジンのモジュール取得を許可する。WordPressなどのJavaScript結合・遅延実行・URL書き換え・キャッシュ最適化で問題が起きる場合は、CorsageJSの配布資産を対象から除外して切り分ける。ブラウザ拡張やWebView固有の制限も確認する。

必須機能がない場合は入口を生成せず、任意機能の読み込みに失敗した場合は対象項目を非表示にする。旧ブラウザ向けのPolyfillや互換ビルドは現時点で提供していない。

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
