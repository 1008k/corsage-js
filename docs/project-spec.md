---
project:
  name: "CorsageJS"
  summary: "既存のメタデータからサイトの便利機能を自動構成する軽量JavaScriptライブラリ"
  category: "Webライブラリ"
---

# プロジェクト仕様書

## 1. 目的と対象

SEOやブラウザ向けに整備されたメタデータを本来の用途のまま活かし、ユーザー向けの便利機能という副次的な価値を生む。運営者の設定・二重管理を減らし、閲覧者には共有、購読、フォロー、表示設定などへのコンパクトな入口を提供する。

静的HTML、Astro、WordPressなどで運営するサイトを対象とする。記事ページに限らず利用でき、特定のCMSやフレームワークに依存しない。

### 開発背景

生成AIの活用により、SEO向けメタデータの整備やコンテンツの多言語化は以前より取り組みやすくなった。一方、整備した情報をナビゲーションや補助機能としてサイトに組み込み、デザインと操作性の一貫性を保ち続けるには手間がかかる。例えばhreflangを整備しても、言語切替UIを別途実装・更新する必要がある。

CorsageJSはこの二重管理を減らすために生まれた。情報の整備はサイト側に委ね、既存の標準メタデータとブラウザ機能を共通のUIへつなぐ。サイトごとに同じ補助機能を作り直さず、運営者がコンテンツやサイト本来の価値に注力できるようにする。

## 2. 判断の軸

- 既存の標準メタデータ、ブラウザ標準機能、サイト固有の機能を活用する。
- スクリプトの読み込みだけで利用できる。追加設定は必要な場合に限る。
- 既定では補助機能を一つのダイアログに集約し、明示された標準項目はサイト内にも直接配置できる。
- 利用できない機能は表示しない。標準項目と独自項目を同じ構成処理で扱う。
- 元のメタデータや既存設定を尊重する。サイト全体への変更は明示的に連携した機能の操作と設定復元に限る。
- 初期ロードと実行時の負荷を最小限にする。利用されない機能の取得・初期化を避け、分割による通信回数や操作待ちとのバランスを取る。
- ランタイム依存・外部SDK・計測を設けない。自身の配布資産と運営者が明示した外部設定の取得を除き、表示や検出のための外部通信を行わない。

## 3. 導入と設定

### 配置方法

導入用の軽量なclassic scriptを `corsage.js` とし、`defer` 付きのscriptタグ一つで起動する。内部機能はES moduleとして必要時に読み込む。

```html
<script src="/corsage.js" defer></script>
```

配置指定がなければ、bodyにコンポーネントを生成して画面右下に固定する。ダイアログはページにつき一つとする。標準トリガーでは対応ブラウザかつ十分な画面領域がある場合、CSS Anchor Positioningで入口に隣接してモーダル表示する。非対応環境、狭い画面、粗いポインター、外部トリガーでは中央表示とする。収まりに応じて反対側または中央へ配置する。視覚的なタイトル行はなく、右上の閉じるボタン、Escape、背景へのクリックで閉じる。ダイアログ内部から始まった操作では背景へ移動しても閉じない。

| 属性 | 指定先 | 動作 |
| --- | --- | --- |
| `data-config` | script | 設定ファイルのURLまたはインラインJSONのID |
| `data-include` | script | 表示対象とグループ内の順序を空白区切りで指定 |
| `data-search` | script | 検索URLテンプレート（未指定時は非表示） |
| `data-placement-target` | script | inline・trigger時の対象要素をCSS selectorで指定 |
| `data-placement` | script | 配置方式。bottom-right（既定）、bottom-left、top-right、top-left、inline、trigger、none |
| `data-theme-color-mode` | script | サイト全体の外観切替方式を指定 |
| `data-custom` | script | 独自項目の取得元となるhiddenコンテナをCSS selectorで指定 |
| `data-corsage` | 配置先のHTML要素 | 直接配置する標準項目IDを空白区切りで指定 |
| `data-item` | 独自項目 | 任意のID。標準IDと一致すれば置き換え |
| `slot` | 独自項目 | 表示グループ（search、settings、actions、follow、information） |

`data-placement="inline"` では、`data-placement-target` に最初に一致する要素の末尾にコンポーネントを追加し、通常のインライン配置にする。無効なselectorや一致しない場合は誤配置を避けて自動生成せず、開発者向けの警告を出す。

`data-placement="trigger"` では、初期化時に `data-placement-target` に一致するHTML・SVG要素を共通のダイアログの入口にする。標準ボタンは表示せず、入口の内容・見た目・アクセシブルな名前・キーボード操作はサイトが管理する。原則としてbuttonを推奨する。クリックの既定動作は抑止し、既にpreventDefaultされたイベントは扱わない。読み込み状態はaria-busyで通知し、閉じた時は可能なら操作した要素へフォーカスを戻す。無効なselectorや対象要素なしの場合は自動配置せず警告する。後から追加された要素の自動検出は行わない。inline・triggerではdata-placement-targetが必須で、未指定・空文字・無効なselector・該当要素なしの場合は警告して初期化しない。固定配置ではdata-placement-targetを無視する。placementが未指定・不正値の場合は右下に固定配置する。

配置と独自項目は独立して設定する。内部のカスタム要素corsage-jsにID `corsage-js` を付けて生成する。利用者による内部カスタム要素の明示配置は提供しない。同じIDが存在する場合は警告して生成しない。

### 標準項目の直接配置

```html
<div data-corsage="share copy"></div>
<div data-corsage="social feed"></div>
<div data-corsage="language color-mode"></div>
<script src="/corsage.js" defer data-placement="none"
  data-theme-color-mode="attribute:data-theme"></script>
```

初期化時に各配置先の末尾へ標準項目を表示する。配置先はdiv、section、article、header、footer、aside、nav、main、li、td、th、figure、figcaptionとし、リンク・ボタン・フォーム・編集可能な領域・外部トリガー・独自項目取得元の内部には配置しない。複数の配置先で同じ項目を指定できる。空・未知IDは無視し、重複IDは最初だけ採用する。グループ順はダイアログと同じとし、各グループ内では指定順を使用する。利用できる項目がなければ表示しない。

`data-placement` はダイアログの入口だけを制御する。既存のinlineは入口の配置であり、個別項目の直接配置とは異なる。noneでは入口・ダイアログを生成せず、data-placement-target・data-include・data-customはダイアログに限る設定として無視する。標準項目の直接配置ではdata-includeや独自項目による置換を適用せず、各data-corsageで項目を選択する。運営者情報・検索・外観連携の共通設定は双方で利用する。noneの指定はHTML属性またはインラインJSONに限る。

後から追加された配置先や属性変更の自動検出は行わない。初期化済みの配置要素を切断・再接続した場合は項目を再構成する。hiddenの配置先も初期化し、表示状態はサイト側に委ねる。モジュール本体の読み込み失敗時は配置先に再読み込みを案内し、既存の子要素を残す。

### スタイルと配布

デフォルトスタイルを備えた通常版を配布する。導入用の `corsage.js` と、それが参照するES moduleを同じリリースの配布資産として提供する。追加CSSなしで使いやすく、明暗・狭幅・異なるサイトデザインに対応する標準の外観を優先する。

通常版のスタイルはShadow DOM内部で適用し、サイト運営者が通常のstylesheetからCSS変数とShadow Partsで上書きできる。公開するスタイルのインターフェースは[DESIGN.md](../DESIGN.md)を正本とする。構造CSSとデフォルトの装飾は責務を分離する。

### 公開・配布方針

jsDelivrのGitHub配信を主な導入経路とし、GitHub Releasesでも同じバージョンの配布資産一式をZIPで提供する。自己ホストも可能とする。CDN利用時は入口と内部モジュールのバージョン混在を避けるため、公開済みの固定バージョンを指定する。betaはGitHubのpre-releaseとして公開し、通常の導入例は安定版を案内する。

製品の紹介はhappas.jp、日英の製品概要・ガイド・リファレンスとPlaygroundはGitHub Pages、基本的な導入案内はREADME、ソースコード・不具合報告・リリースはGitHubリポジトリで扱う。公開READMEとデモの既定言語は英語とし、README.ja.mdは日本語の基本導入案内とし、詳細な公開リファレンスは日英の製品サイトに置く。内部仕様・設計文書は日本語を維持する。

公開デモの利用状況の計測はサイト運営側の責務とし、本体の配布資産・プレビューiframeには計測タグを含めない。

本体のライセンスはMITとする。配布の実装方針は[ARCHITECTURE.md](../ARCHITECTURE.md#ビルドと公開配布)を参照。

### 読み込みと軽量性

初期ロードは設定取得・入口の表示と操作受付に必要な処理に限る。標準外観連携が有効な場合は保存済み設定の復元を起動時に行う。ダイアログ本体・内部スタイル・検出処理は有効な直接配置がある場合に起動時、それ以外は入口への操作の予兆または初回の開く操作時に読み込み、SNS・お問い合わせの解析やブランドSVGなども必要性に応じて読み込む。明示的に除外・置換された機能のためだけのモジュールは取得しない。小さな機能の過剰な分割は避ける。

読み込み中は操作への応答を示し、重複操作や失敗によってダイアログが多重に開いたり、サイト本体を操作できなくなったりしない。ダイアログ本体の読み込みや利用者が実行した操作の失敗はUIで通知する。任意の機能の読み込み・自動検出に失敗した場合は開発者向けのコンソール警告に留め、対象項目を非表示にし、他の機能は引き続き利用できるようにする。詳細は[ARCHITECTURE.md](../ARCHITECTURE.md)を参照。

### 項目の構成

scriptのdata-includeで表示対象を指定する。空属性も明示指定として扱う。

1. 標準項目を検出し、利用可能な項目を既定順に構成する。
2. 独自項目を追加する。同じIDの標準項目は独自項目で置き換える（標準機能が検出されなかった場合も追加する）。同一IDの独自項目は最初の要素を採用する。IDを省略した独自項目も追加できる。
3. includeが指定された場合は、そのIDだけを指定順に採用する。IDのない独自項目は除外する。未指定なら標準項目の位置を保持し、新規独自項目は所属グループの末尾にDOM順で追加する。

空白区切りのIDは大文字小文字を区別し、重複IDは最初の出現を採用する。未知IDは無視する。空のincludeは項目なしを表す。空グループは表示しない。項目のないダイアログは空状態を表示する。

表示グループは検索（Search）、設定（Settings）、共有（Share）、フォロー（Follow）、サイト情報（Information）の順とする。共有・フォローは短いラベル付きアイコン列、検索・設定・サイト情報は行形式とする。フィードは代表1件をフォローのアイコン列に表示する。順序指定はグループ内に適用し、グループの順序は固定する。IDは機能単位であり、複数のSNSがある場合も個別サービスの並び順設定は設けない。

### 設定ファイル・インラインJSON

scriptの `data-config` に設定ファイルのURLまたはインラインJSONのID（#で始まる文字列）を指定する。省略時はHTML属性と自動検出で起動する。

```html
<script src="/corsage.js" data-config="https://example.com/corsage.json" defer></script>
```

```json
{
  "placement": "bottom-right",
  "include": "share copy feed social language color-mode contact privacy terms search",
  "social": ["https://github.com/example"],
  "contact": "/contact/",
  "privacy": "/privacy/",
  "terms": "/terms/",
  "search": "/?s={searchTerms}"
}
```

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

運営者情報は独自項目による置換、JSON、自動検出の順に優先する。data-includeによる選択・順序指定は維持する。未指定・不正な値は自動検出に戻し、nullおよびsocialの空配列は非表示とする。SNSは有効な候補の一覧で置き換え、合算しない。不正候補は除外し、非空配列に有効候補がない場合は自動検出に戻す。未知キーは無視する。SNSは明示的なrel=meと同様に扱う。URLはHTTP(S)のみ、設定ファイル内の相対URLはレスポンスの最終URL、インラインJSON内の相対URLはページのbase URIを基準に解決する。



共通JSONの `locales` に言語別の差分を指定できる。初期化時のhtml langを大文字・小文字を区別せず照合し、共通設定、基本言語、完全一致の順で上書きする。対象はcontact、privacy、terms、social、search、labels。URL・配列は項目単位で置き換え、既存の検証・相対URL解決・HTML属性の優先順位を維持する。無効なURLは既存の自動検出または非表示の規則に従う。配置・DOM操作・外観連携は対象外。labelsはキー単位で上書きし、空白のみ・非文字列は無視する。未指定は英語。追加通信や動的な言語監視は行わない。
data-configのURLはページのbase URIを基準に解決する。設定ファイルは指定時のみ初期化前に一度取得し、5秒で中断する。失敗時はHTMLの設定と自動検出で初期化し、同一ページでは再取得しない。入口の表示と外観設定の復元は取得完了まで遅れる。ダイアログ本体・SNSの遅延読み込みは維持する。HTTPキャッシュはブラウザに委ね、認証情報・Refererは送信しない。クロスオリジンの場合はCORSが必要。CSPを使用するサイトではconnect-srcによる取得許可も必要。インラインJSON・設定ファイルともにUTF-8で64KiBを上限とし、不正なJSONや超過時は設定なしで起動する。取得した情報でページのメタデータを書き換えない。外部JSONの配信元は信頼できる運営者管理下のものを使用する。

### 独自項目

```html
<script src="/corsage.js" defer data-custom="#site-utilities"></script>
<div id="site-utilities" hidden>
  <a href="/contact/">お問い合わせ</a>
  <button type="button" id="cookie-settings" slot="settings">
    プライバシー設定
  </button>
</div>
```

data-customは最初に一致する専用のhiddenコンテナを指定する。配置先・外部トリガーを含むコンテナを指定した場合は警告して入口を生成しない。それ以外の無効な指定は警告して標準機能を継続する。直接のHTML子要素を初期化時に一度だけ移動する（script、style、template、linkは除外）。data-itemは通常の追加では不要。標準項目の置き換え、またはdata-includeで独自項目を選択・順序指定する場合に付ける。空白を含むIDは無効とする。子要素を複製せず、イベントリスナー・入力状態・意味的HTMLを保持する。親要素に依存するCSSやイベント委譲、独自要素の接続状態、iframeの再読み込みには注意する。配置先は有効なslot（search、settings、actions、follow、information）、標準IDの所属グループ、サイト情報の順に決定する。slot未指定・空・不正値は標準IDまたは既定値で扱う。独自項目はダイアログ内に限り、配置先の表示形式に従う。プライバシー設定などの処理はサイト側が担当する。

## 4. 機能

表の上から順に既定の表示順とする。未検出の項目はスキップする。

| ID | 機能 | 検出・動作 | グループ |
| --- | --- | --- | --- |
| search | 検索 | data-searchまたはJSONのsearch | 検索 |
| color-mode | 外観切替 | data-theme-color-modeで明示したサイトの切替方式 | 設定 |
| language | 言語切替 | alternate + hreflang | 設定 |
| share | 共有 | Web Share API | 共有 |
| copy | URLコピー | Clipboard API / 手動コピー | 共有 |
| google | Googleのお気に入り | ホスト名から公式deeplinkを構成 | フォロー |
| feed | RSS / Atom | alternate + MIME type | フォロー |
| social | SNSフォロー | twitter:site、article:publisher、rel=me、JSON-LDのsameAs | フォロー |
| contact | お問い合わせ | 運営主体のJSON-LD contactPoint.url | サイト情報 |
| privacy | プライバシーポリシー | rel=privacy-policy | サイト情報 |
| terms | 利用規約 | rel=terms-of-service | サイト情報 |

### 共有とコピー

有効なheadのcanonical URLを優先し、なければ現在のHTTP(S)ページURLを使う。ページタイトルはdocument.titleを使用する。URLは操作時に取得する。canonicalが複数ある場合は最初の有効値を採用する。

shareはAPIが利用でき、canShareがある場合は対象データが共有可能なときだけ表示する。ユーザー操作の中でnavigator.shareを呼ぶ。キャンセルはエラーや自動コピーにしない。共有失敗時は失敗を通知し、copyが有効ならコピーを案内する。

copyは共有APIの有無にかかわらず表示する。Clipboard APIが失敗・非対応の場合は選択可能なURLを提示し、手動コピーを可能にする。コピー完了を確認してから操作したボタンのアイコンとラベルを一時的に切り替え、支援技術にも通知する。Feedのコピー成功時も同様とする。

### Googleのお気に入り

Googleの[公式パブリッシャー向けガイド](https://developers.google.com/search/docs/appearance/favorites)のdeeplink方式を利用する。URLは `https://www.google.com/preferences/favorites?q=example.com` の形式で、現在のホスト名をURLエンコードして渡す。公開ドメイン向けとし、localhost、IPアドレス、単一ラベルのホストなどのローカル環境では表示しない。

パス単位では登録できず、Google側での掲載可否もローカルのメタデータからは判定できない。登録済み・登録可能と断定せず、Google側の登録画面へのリンクとして提供する。運営者は公式ツールで対象サイトが掲載されていることを確認し、対象外であればdata-includeに必要な項目だけを指定する。適格性を調べる外部通信やGoogleのSDKは導入しない。

### フィードと言語

head内のlink要素のrelはトークンとして判定する。RSS・Atomはそれぞれapplication/rss+xml、application/atom+xmlのalternateを対象にする。相対URLはdocument.baseURIで解決する。有効なフィードのうち、hreflangがhtml langと一致する最初のものを優先し、一致がなければ記述順で最初の有効なものを採用する。言語タグは正規化して比較する。RSSとAtomは同等に扱い、代表1件をFeedボタンとして表示する。操作時にフィードURLをWeb Share APIへ渡し、非対応・失敗時はコピーする。共有の取消時は何もしない。コピーも失敗した場合は手動コピー用のURLを提示する。複数のフィードを案内する場合は独自項目で置き換えられる。フィード用alternateは言語切替の候補から除く。

言語は有効なhreflangとHTTP(S) URLを持つalternateから取得する。x-defaultは除外し、同一言語コードは最初の有効な候補を採用する。現在言語はhtml langで判定し、必要なら現在のページも選択肢に補う。表示する他言語がなければ非表示。言語名はIntl.DisplayNamesで可能なら各言語の自称名を生成し、未対応・無効コードでは言語コードを利用する。リンクの存在はネットワークで検証しない。

### SNSフォロー

サイトのプロフィールを開くリンクとする。SDKやシェア先ごとのボタンは作らない。

- headのtwitter:siteをXのアカウント名として検証する。twitter:creatorやfb:app_idは使用しない。
- headのarticle:publisherはFacebookのプロフィール・ページURLとして検証する。article:authorや所有権確認用のメタタグ（p:domain_verifyなど）は使用しない。
- headのlink要素とbodyのa要素に明示されたrel=meをプロフィールの候補とする。通常の外部リンクは収集しない。
- JSON-LDはJSONとして解析し、配列・@graphを含むノードから、WebSiteのpublisher（埋め込みまたはローカル@id参照）で特定できる運営主体、またはurlが現在のサイトのoriginと一致するサイトルートを示すOrganization / PersonのsameAsを対象とする。複数の主体を区別できない場合は推測せず、記事著者・記事そのもののsameAsは対象外とする。リモートcontextは取得しない。

X、Facebook、Instagram、Pinterest、YouTube、Threads、Bluesky、LinkedIn、GitHub、TikTok、LINE公式アカウントの明確なプロフィールURLに対応する。Mastodonなどの未対応サービスは明示的なrel=meのHTTP(S)リンクを汎用リンクとして扱い、任意ホストのプロフィール形式だけからサービスを推測しない。sameAsからは認識できるプロフィールのみを採用し、記事URLや共有用URLは対象外。ホスト名は完全一致または正当なサブドメインの境界で判定する。twitter:site、article:publisher、rel=me、sameAsの順に候補を集め、正規化した同一プロフィールを重複表示しない。異なるアカウントは保持する。

### お問い合わせ

SNSと同じ運営主体の判定を使い、埋め込みContactPoint（単体または配列）のurlから有効なHTTP(S) URLを取得する。同じURLは重複排除し、異なる有効URLが複数ある場合は推測せず非表示とする。メールアドレス・電話番号・URLパスからは生成しない。data-item="contact"で置換できる。

### ポリシーリンク

headのlink要素とbodyのa要素に明示されたrel=privacy-policy / terms-of-serviceを検出する。headを優先し、各最初の有効なHTTP(S)リンクを表示する。ポリシーページの推測や同意管理は行わない。

### 検索

`data-search="/?s={searchTerms}"` またはJSONの `search` で検索URLテンプレートを指定する。未指定・空・不正値では標準フォームを表示しない。HTML属性の明示指定（空・不正値を含む）はJSONより優先する。相対URLはHTML属性・インラインJSONではページのbase URI、外部JSONでは最終取得URLを基準に解決する。

HTTP(S) URLのみを許可し、認証情報を含むURLを拒否する。`{searchTerms}` はクエリパラメーターの値の中に少なくとも一つ指定し、URLの他の部分には含めない。入力語の前後の空白を除き、クエリ値としてURLエンコードして置換する。空白のみの検索は行わない。検索フォームは独立した最上部の検索グループに配置し、検索ボタンまたはEnterで同じタブ内の検索結果ページへ遷移する。検索結果・インデックスはサイト側で管理し、検索前に追加通信は行わない。data-includeと独自項目による置換は他の標準項目と同じ扱いとする。

### 閲覧設定

#### 外観切替

サイトの既存CSSがライト・ダークの切替に対応している場合、ライト・ダーク・自動（OS設定）の三択を提供する。ダイアログ・直接配置・入口の配色はサイト側のCSSのcolor-schemeを継承する。外観連携の有無にかかわらず、コンポーネント自身にcolor-schemeを設定しない。属性・クラス方式ではサイト側のCSSでcolor-schemeも切り替える。

meta[name=color-scheme]は対応する配色の宣言であり、手動切替の実装を示すものではない。prefers-color-schemeだけを使うサイトの配色をcolor-schemeの変更で切り替えることはできない。scriptのdata-theme-color-modeでサイトが対応する方式を明示する。未指定・不正値の場合は標準color-mode項目を表示せず、ページの外観を変更しない。

```html
<script src="/corsage.js" defer data-theme-color-mode="attribute:data-theme"></script>
```

| data-theme-color-modeの値 | ライト | ダーク | 自動 |
| --- | --- | --- | --- |
| `attribute:data-theme` | htmlのdata-themeをlightにする | darkにする | 属性を削除し、サイトのCSSでOS設定に追従する |
| `class:dark` | htmlからdarkクラスを除く | darkクラスを付ける | OS設定に応じてdarkクラスを更新する |
| `color-scheme` | htmlのCSS color-schemeをlightにする | darkにする | light darkを指定し、OS設定に追従する |

attribute:の後には有効な小文字のdata-*属性名、class:の後には単一のCSSクラス名を指定できる。対象はdocument.documentElementに固定する。属性方式は属性なしでOS設定へ追従するCSS、クラス方式は指定クラスの有無で配色が切り替わるCSS、color-scheme方式はlight-dark()などで実際の配色が使用中のcolor-schemeに連動するCSSを前提とする。サイト側で選んだ方式が実際に動作することを確認する。任意のCSS selector、任意の属性値、CSSの書き換え、色の反転は扱わない。

data-theme-color-modeはページ全体の設定であり、scriptにのみ指定する。既存のテーマ制御処理がある場合はその処理と競合しないようにし、CorsageJSに管理を委ねられない場合はdata-theme-color-modeを指定せず、data-item="color-mode"の独自要素で既存の処理を利用する。

利用者が選択したモード（light / dark / auto）のみを同一originのlocalStorageに保存する。保存キーは `corsage-js:theme` とし、値は `implementation`（scriptのdata-theme-color-modeに指定した方式の文字列）と `mode`（light / dark / auto）を持つJSONオブジェクトとする。方式が一致し、有効なモードの場合だけ復元する。この保存形式はサイト側で初期描画前に設定を復元するための公開仕様とし、変更時は互換性と移行方法を考慮する。未選択の場合はサイトの既存状態を維持し、属性方式はlight / dark / auto / 属性なし（autoは初期選択として自動とみなし、自動への切替時は属性を削除する）、クラス方式はクラスの有無、color-scheme方式はhtmlのインライン指定（light / dark、その他は自動）から初期選択を読み取る。未知の属性値など契約外の状態では標準項目を表示せず変更しない。ストレージ拒否や不正な保存値は無視し、保存できなくても現在のページの切替は可能とする。自動に戻した場合も選択を保持する。

標準外観連携は有効なdata-theme-color-modeがあり、ダイアログまたはいずれかの直接配置で標準color-mode項目が有効な場合に限り有効とする。すべての配置で選択状態を共有する。無効時は専用モジュールを取得せず、保存済み設定を復元・削除しない。サイト側で早期復元scriptを設けた場合も同じ有効条件に合わせる。

#### その他の閲覧設定

文字サイズ、動きの抑制、コントラストなどはサイト側の既存操作を独自項目として追加できる。

## 5. 制約

- メタデータや属性を信頼済みHTMLとして挿入しない。生成するリンクはHTTP(S)に限定し、認証情報を含むURLや無効値を除外する。
- 外部リンク、フィード、共有先への通信はユーザーの操作時に限る。第三者favicon・フォント・外部画像は自動取得しない。
- 不正JSON-LD、非対応API、操作失敗は他の機能に波及させない。
- 対応ブラウザは次節で定義する。JavaScript無効時や必須機能がない場合も元のサイトを妨げない。
- 標準UIの文言は既定で英語とする。言語切替先の自称名とフィードの言語選択はページのメタデータに従う。
- WCAG準拠を保証するものではない。

### 対応ブラウザ

設計上の最低対応バージョンは以下とする。

| ブラウザ | 最低バージョン |
| --- | --- |
| Chrome / Edge / Chrome for Android | 120 |
| Firefox / Firefox for Android | 117 |
| Safari / iOS Safari | 17.2 |

基準は[CSS Nestingの緩和構文](https://developer.chrome.com/blog/css-nesting-relaxed-syntax-update)と、[手動slot割り当て](https://developer.mozilla.org/en-US/docs/Web/API/HTMLSlotElement/assign)、Constructable Stylesheets、ネイティブdialogなどの使用機能による。上記は設計目標であり、最低バージョンでの動作確認済みを意味しない。WebViewやその他のブラウザは個別保証しない。

必須機能は起動時に可能な範囲で検出し、非対応環境では入口を生成しない。UA文字列でバージョンを判定しない。本体はモダンなWeb標準を前提とし、互換性のために軽量性・単純さを損なうPolyfillや互換処理を追加しない。追加の互換性対応が必要になった場合は、利用者が任意に読み込む独立した補助スクリプトなど、本体への負荷を増やさない方法を優先して検討する。ブラウザのセキュリティ制約を回避することは目的としない。現時点ではPolyfillや旧ブラウザ向け別ビルド、互換性拡張を提供しない。最低対応環境の変更は明示する。共有・コピーなど任意APIは個別に利用可否を判定し、コピーには手動操作の代替を用意する。Clipboard APIとWeb Share APIには安全なコンテキストなど各APIの利用条件がある。

## 6. 受け入れ条件

| 対象 | 確認する動作 |
| --- | --- |
| 導入 | scriptのみで入口が一つ表示される。固定配置・inline・trigger、独自項目、複数入口、重複読み込みで意図しない自動配置をしない。 |
| 直接配置 | 複数領域、入口なし、空・未知・重複ID、利用不可、ダイアログとの共存、状態同期、切断・再接続、読み込み失敗を確認する。 |
| 構成 | include、空属性、未知・重複ID、キーなし、独自項目の追加と置換が仕様どおり動く。 |
| 検出 | メタデータが少ないページでも基本機能が成立する。複数フィード、言語、SNS、著者と運営主体の区別、不正URL・JSON-LDを検証する。 |
| 操作 | 共有の対応・非対応・取消・失敗、コピー成功・失敗・手動コピーを確認する。 |
| 外観 | 3方式でライト・ダーク・自動を確認し、OS設定の変更、再読み込み・ページ遷移、複数入口の状態共有、ストレージ拒否時の操作を確認する。未設定・不正設定・metaのみの場合はページを書き換えない。 |
| スタイル | 通常版単体で外観と主要操作が成立し、明暗・狭幅・異なるサイトデザインで視認性と操作性を保つ。明暗双方でCSS変数とShadow Partsによる部分的な上書きが機能する。標準アイコンの単色表示・視覚的なサイズの統一・個別の色とサイズの上書きを確認する。 |
| UX | キーボード、Escape、フォーカス復帰、狭幅、200%拡大、明暗、reduced motionで主要操作を利用できる。 |
| 軽量性 | 直接配置がない場合は未操作時にダイアログ用モジュールを取得せず、外観未設定時は専用の外観連携モジュールを取得しない。不要な機能専用の取得を避け、正常取得済みのモジュールを再利用する。初期・初回操作時の転送量、リクエスト数、実行負荷、表示までの時間を実測する。読み込み失敗・連打・切断時も安全に動作する。 |
| 非侵襲性 | 既存のheadのメタデータを変えず、明示した外観切替以外のサイトスタイルを変更しない。独自要素のイベントと入力状態を維持する。初期化・ダイアログ表示・再表示では自身の配布資産と明示された外部設定の取得以外の外部通信が発生しない。 |

静的HTMLのデモに、日本語・英語のメタデータがあるページ、メタデータが少ないページ、独自項目を追加したページを用意する。主要な構成・検出処理はテストで確認し、ブラウザ統合が必要な操作は実ブラウザで確認する。
