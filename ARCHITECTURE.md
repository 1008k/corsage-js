# Architecture Overview

機能と公開設定の正本は[プロジェクト仕様](docs/project-spec.md)。ここでは初期実装の構造を定める。

## 構成

Vanilla JavaScriptのES moduleで開発する。開発環境もBunの標準機能を優先し、ビルド、開発サーバー、フォーマット、テストを追加パッケージなしで構成する。Bunで不足する具体的な要件が生じた場合に追加ツールを検討する。初期実装では通常版のみをビルドし、軽量なclassic scriptのcorsage.jsと必要時に動的importするES moduleを配布する。入口にはclassic scriptとES moduleの双方に対応する複雑な公開APIを設けない。Bunによるビルドではclassicの入口とES moduleの分割出力を適切に扱い、生成物で動的importが維持されることを確認する。Core版やCSS単体のビルド設定は配布が必要になった段階で追加する。ランタイム依存は設けない。

| 責務 | 内容 |
| --- | --- |
| bootstrap | currentScriptから設定を同期取得し、DOM準備後にカスタム要素の登録と必要な自動配置を行う。 |
| discovery | DOM・ブラウザAPIから標準項目の候補を検出する。 |
| composition | 候補の検証・正規化、標準項目と独自項目の統合、表示順・グループを決定する。 |
| component | corsage-jsの入口、dialog、イベント、表示更新、操作結果の通知を担当する。 |
| actions | 共有・コピーなどのユーザー操作を実行する。 |
| theme | 明示された外観切替方式、選択状態、設定の保存・復元をページ単位で管理する。 |

責務が分離できる範囲で実装し、機能単位のプラグイン基盤やクラス階層は作らない。ファイル分割は実装量に合わせる。

## 遅延読み込み

- bootstrapは設定取得、配置、入口と入口用CSS、読み込み状態の通知を担当する。
- themeは有効なdata-themeがある場合に起動時に読み込み、設定復元をダイアログに依存させない。復元時の追加通信が初期描画に与える影響も測定する。
- dialogは初回の開く操作で読み込み、ダイアログの構造・スタイル、基本的な機能の検出と構成を担当する。
- socialはSNSが有効で候補メタデータが存在する場合に読み込む。候補確認は軽量なDOMの存在確認に留め、JSON-LD解析・URL判定・ブランドSVGの定義は必要時まで遅延する。

上記は分割の候補であり、ファイル数を固定しない。ソースの責務分離と配布チャンクの分割は別に判断する。小さい機能を個別の通信にせず、独立した必要資産は並行取得し、直列のimport連鎖を避ける。初期転送量だけでなく、圧縮後の全体容量、キャッシュなし・ありの初回操作時間、リクエスト数、メインスレッド負荷を比較して分割境界を決める。利用前の無条件prefetch・preloadは設けない。

classic scriptの実行時にcurrentScript.srcを取得し、配布モジュールのURLはその配布元を基準に固定の相対パスから解決する。ページURLやbase要素、任意のメタデータからモジュールの取得先を決めない。各リリースの資産は一式で配置し、バージョンの混在や古い入口から参照するチャンクの欠落を避ける。CDN配布時はES moduleのCORS、JavaScript MIME type、CSPの許可条件を検証する。初期段階では独自のモジュールローダーや任意URLのプラグイン取得は設けない。

同じモジュールの進行中の取得・正常取得結果はコンポーネント間で共有する。読み込み中の連打は同じ開く操作に集約し、閉じる操作や要素の切断後に古い結果でダイアログを開かない。待ち時間に上限を設け、import自体を中断できるとは仮定しない。失敗時は入口を操作可能に戻し、再操作で再試行できる範囲で再試行する。ブラウザが失敗を保持する場合は再読み込みを案内する。任意の機能モジュールの失敗は他の機能に波及させない。共有・コピーは読み込み完了後の別の利用者操作で直接APIを呼び、動的importの待機によってユーザー操作の権限を失わないようにする。

## 初期化とライフサイクル

classic script実行中にdocument.currentScriptのdatasetとsrcをコピーする。ES moduleのcurrentScriptを前提にしない。defer以外で読み込まれた場合もDOM準備後に初期化する。既に同じコンポーネントが登録・初期化済みなら再読み込みを無視し、先に読み込んだ設定を維持する。別実装とのカスタム要素名の衝突時は上書きしない。

配置先・外部トリガー・独自項目との競合を検証し、初期化を中止する場合はスタイル登録やテーマ取得・適用を行わない。有効な配置では入口を準備し、明示された外観連携があれば保存済み設定を可能な限り早く復元する。deferによる読込では初期描画後に外観が切り替わる可能性がある。描画前の適用が必須の場合はREADMEの保存設定の早期復元例を利用するか、サイト自身が外観を管理し独自項目で連携する。ダイアログを開くたびに現在のメタデータと設定から項目を構成し、閉じている間の全DOM監視や外部問い合わせは行わない。共有とコピーは操作時のページURLを使用する。

ページに一つのコンポーネントを生成し、data-triggerで指定された複数の外部要素は同じダイアログを共有する。配置設定と独自項目の取得元は独立させる。切断時は自身が保持するイベント・開閉状態を解放する。

## Web標準と互換性

対応ブラウザで標準機能が安定して利用できるようになったら、代替できる独自実装を撤去する。例えばdialogの背景クリックによる終了は、closedbyの対応状況と操作挙動を確認して移行を検討する。最低対応環境の変更は明示し、旧環境の具体的な需要があれば本体とは独立した任意の互換レイヤーを検討する。現時点では互換用APIや配布物を追加しない。詳細候補は #5 を参照。

## Web Componentsとスタイル

corsage-jsはopen Shadow DOM内にボタンとネイティブdialogを持つ。サイトのフォント・配色の継承とスタイルの隔離を両立する。data-customの専用コンテナから独自項目を初期化時に一度だけlight DOMへ移動し、slotを使って表示する。必要な割当ては標準項目と同じ構成結果に従い、元のノードを複製しない。名前付きslotの管理など実装固有の仕組みは公開APIにしない。

設定項目の追加・置き換えで元要素のイベントや入力値を失わないことを優先する。非表示の独自項目はslotに割り当てず、見えない項目がフォーカス対象にならないようにする。

スタイルは構造CSSとデフォルトCSSに分ける。ソースでは標準CSS Nestingを活用し、擬似要素や詳細度の変化を避ける必要があるセレクターはフラットに保つ。CSSはBunのCSSバンドラーで圧縮してから対応するJSへ文字列として同梱する。ビルドログでCSSの圧縮前後と配布JSの容量を比較する。構造CSSは対応するJSに同梱し、Shadow DOM内部で適用する。入口用とダイアログ用を読み込み時期に合わせて分ける。開閉状態、非表示制御、自動配置、最低限の操作性を担い、装飾は持たせない。

デフォルトCSSはコンポーネント外から適用できる `#corsage-js`、CSS変数、`::part()` を使用する。対応するJSへ同梱してdocument側で一度だけ適用する。入口のスタイルは起動時、ダイアログのスタイルは初回表示時までに適用する。外部stylesheetはShadow DOM内部へ直接適用できないため、将来のCSS単体配布でも利用できるよう内部セレクターに依存しない。公開インターフェースは[DESIGN.md](DESIGN.md)を参照する。

同梱するデフォルトCSSは名前付きcascade layerに置き、サイト側の通常の非layerスタイルで上書きできるようにする。内部の構造CSSも不要なimportantや装飾の固定を避ける。スキンによる変更が必要な値はCSS変数またはPartを介して適用する。

厳格なCSP下での構造CSS・同梱スタイルの適用可否は実装時に確認する。外部CSS単体の配布がShadow DOM内部のCSP問題を自動的に解決するわけではない。必要ならnonce連携などの適用手段を検討し、CSPを緩めることを導入の前提にしない。

## データと外部連携

検出処理はDOMを読み取るだけとする。外観連携を明示した場合に限り、htmlの指定属性・クラス・color-schemeを更新し、選択状態を仕様書のキーで保存する。テーマ制御はページにつき一つとする。OS設定の変化を監視する必要があるのはクラス方式の自動モードのみとし、それ以外はCSSに委ねる。外観以外の初期機能に永続ストレージは設けない。JSON-LDは実行せず解析し、DOMは安全なAPIで構成する。アイコンの形状はIDをキーとする共通定義に集約し、検出・機能・スタイルの処理から分離する。SNSのURL判定と対応するアイコンIDはサービスごとの対応表で管理する。必要なSVGのみを対応するJSモジュールに同梱し、表示項目に対応するアイコンだけをDOMに生成する。外部フォント、アイコンライブラリ全体のランタイム依存、外部SVG取得は不要。SVGは固定の信頼済み定義から生成し、メタデータ由来の任意のSVGを挿入しない。素材のライセンス・ブランドの利用条件を実装時に確認し、単色表示が許容されない場合は汎用アイコンと明確なサービス名を使用する。初期段階ではSVG交換APIやアイコンセットの読み込み処理を設けない。

## ビルドと公開配布

[公開・配布方針](docs/project-spec.md#公開配布方針)に沿い、GitHub ActionsでBunによるビルドと公開処理を行う構成を想定する。検証用CIと手動のPagesデプロイを分離する。正式リリース用workflowはmainからの手動実行とし、手順は[README](README.md#リリース)を参照。

- GitHub Pagesは既存の `demo/` と `dist/` を配置した静的サイトとする。プロジェクトサイトのサブパスでも動作するよう、デモ内のリンク・資産参照を調整する。開発中はmainからの手動実行に限定する。公開後の自動デプロイは必要に応じて導入する。Pagesの成果物はdemo・dist・入口HTML・ライセンスに限定し、デプロイjobだけにPagesの書き込み権限とOIDC権限を与える。個人アカウントのPagesはprivateリポジトリ由来でも一般公開されることがあるため、公開範囲・利用可能な契約プランを事前確認する。
- 正式リリースは検証済みmainのソースからビルドし、同一成果物をZIPとGitHub上の配布用コミットに使用する。通常の開発ブランチには生成物を含めない。配布用コミットにはソースの履歴を保持し、`dist/` と必要なライセンス情報を含め、対応するバージョンタグを付ける。GitHub Releasesはそのタグを参照する。公開済みタグや資産は上書きせず、修正は新しいバージョンで配布する。
- jsDelivrは公開GitHubリポジトリのタグ内ファイルを取得する。GitHub ReleasesへのZIP添付だけではCDN配信できない。URL形式は `https://cdn.jsdelivr.net/gh/1008k/corsage-js@v0.1.0/dist/corsage.js` を想定する（タグ名・バージョンは例）。入口と全モジュールを同じ固定タグから配信し、実際のCDN経由で取得・CORS・MIME type・CSP・遅延読み込みを確認する。
- Pagesのデプロイと正式リリースはGitHub標準ランナーを使用し、必要なジョブに限って公開権限を付与する。リリースworkflowのversionはpackage.jsonを正本とし、Changelogとの整合を確認する。タグは新規作成に限る。

## 検証

Bunのテストで構成、URL検証、メタデータ解析などを確認する。静的デモとBun.WebViewによる主要導線のスモークテストでWeb Components、slot、dialogの統合を確認する。共有・コピーの実操作や異なるブラウザエンジンの挙動は実ブラウザでも確認する。実ブラウザでしか検証できない主要導線を優先し、重複テストやCIは追加しすぎない。ネットワーク記録と性能計測で仕様書の軽量性の条件を検証する。初期の容量目標は実装の測定結果を基に決め、無根拠な固定値や分割数を設けない。

## 参考

- [Document.currentScript](https://developer.mozilla.org/en-US/docs/Web/API/Document/currentScript)
- [dialog](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/dialog)
- [Web Share API](https://developer.mozilla.org/en-US/docs/Web/API/Navigator/share)
- [Clipboard.writeText](https://developer.mozilla.org/en-US/docs/Web/API/Clipboard/writeText)
- [Organization structured data](https://developers.google.com/search/docs/appearance/structured-data/organization)
- [color-scheme](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/color-scheme)
- [light-dark()](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Values/color_value/light-dark)
- [Pico CSS color schemes](https://picocss.com/docs/color-schemes)
- [Tailwind CSS dark mode](https://tailwindcss.com/docs/dark-mode)
