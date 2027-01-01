# Architecture Overview

機能と公開設定の正本は[プロジェクト仕様](docs/project-spec.md)。ここでは実装の構造を定める。

## 構成

Vanilla JavaScriptのES moduleで開発する。開発環境はBunの標準機能を優先し、ビルド、開発サーバー、フォーマット、テストを追加パッケージなしで構成している。通常版は軽量なclassic scriptのcorsage.jsと必要時に動的importするES moduleを配布する。Bunでclassicの入口とES moduleを分割出力し、生成物でも動的importを維持する。ランタイム依存は設けない。

| 責務 | 内容 |
| --- | --- |
| bootstrap | currentScriptから設定を同期取得し、DOM準備後にカスタム要素の登録と必要な自動配置を行う。 |
| discovery | DOM・ブラウザAPIから標準項目の候補を検出する。 |
| composition | 候補の検証・正規化、標準項目と独自項目の統合、表示順・グループを決定する。 |
| component | corsage-jsの入口、dialog、イベント、表示更新、操作結果の通知を担当する。 |
| actions | 共有・コピーなどのユーザー操作を実行する。 |
| theme | 明示された外観切替方式、選択状態、設定の保存・復元をページ単位で管理する。 |

責務と実装量に合わせて分割する。現在は個別機能の登録基盤を持たず、標準項目と独自項目を共通の構成処理で扱う。

## 遅延読み込み

- bootstrapは設定取得、配置、入口と入口用CSS、読み込み状態の通知を担当する。
- themeは標準外観連携が有効な場合に起動時に読み込み、設定復元をダイアログに依存させない。有効条件は[仕様書](docs/project-spec.md#外観切替)に従う。復元時の追加通信が初期描画に与える影響も測定する。
- uiは有効な直接配置がある場合は起動時、ない場合は入口へのpointerenter・focus・pointerdownまたは初回の開く操作で読み込み、ダイアログと直接配置の共通UI・スタイル、基本的な機能の検出と構成を担当する。
- metadataはSNSプロフィールの判定またはお問い合わせのメタデータ解析が必要な場合に読み込む。運営主体のJSON-LD解析結果は各UI内で共用する。候補確認は軽量なDOMの存在確認に留め、JSON-LD解析・URL判定・ブランドSVGの定義は必要時まで遅延する。

ソースの責務分離と配布チャンクの分割は別に判断する。独立した必要資産は並行取得し、直列のimport連鎖を避ける。初期転送量だけでなく、圧縮後の全体容量、キャッシュなし・ありの初回操作時間、リクエスト数、メインスレッド負荷を比較して分割境界を決める。利用前の無条件prefetch・preloadは設けない。

classic scriptの実行時にcurrentScript.srcを取得し、配布モジュールのURLはその配布元を基準に固定の相対パスから解決する。ページURLやbase要素、任意のメタデータからモジュールの取得先を決めない。各リリースの資産は一式で配置し、バージョンの混在や古い入口から参照するチャンクの欠落を避ける。CDN配布時はES moduleのCORS、JavaScript MIME type、CSPの許可条件を検証する。

同じモジュールの進行中の取得・正常取得結果はコンポーネント間で共有する。読み込み中の連打は同じ開く操作に集約し、閉じる操作や要素の切断後に古い結果でダイアログを開かない。待ち時間に上限を設け、import自体を中断できるとは仮定しない。失敗時は入口を操作可能に戻し、再操作で再試行できる範囲で再試行する。ダイアログ本体の読み込み失敗時は再試行・再読み込みを案内する。任意の機能モジュールの読み込み・検出の失敗はコンソールに原因を記録し、対象項目を非表示にする。共有・コピーは読み込み完了後の別の利用者操作で直接APIを呼び、動的importの待機によってユーザー操作の権限を失わないようにする。

設定の取得・統合処理は入口に同梱する。data-configが#で始まる場合は同一ページのapplication/jsonのscriptをIDで参照し、それ以外は設定ファイルを取得する。設定ファイルは5秒・64KiBを上限とし、DOM操作や外観連携のキーを採用しない。インラインJSONにも64KiBの上限を設ける。HTMLの明示属性を優先し一度だけ設定を確定し、失敗時はHTML設定で初期化する。ダイアログには確定済み設定を渡し、再取得しない。検索URLテンプレートは設定統合時に検証し、検索フォームの送信時にクエリ値を置換して遷移する。SNSとお問い合わせのメタデータ解析は必要時まで遅延する。専用の配布チャンクは追加しない。

## 初期化とライフサイクル

classic script実行中にdocument.currentScriptのdatasetとsrcをコピーする。ES moduleのcurrentScriptを前提にしない。defer以外で読み込まれた場合もDOM準備後に初期化する。既に同じコンポーネントが登録・初期化済みなら再読み込みを無視し、先に読み込んだ設定を維持する。別実装とのカスタム要素名の衝突時は上書きしない。

配置先・外部トリガー・独自項目との競合を検証し、初期化を中止する場合はスタイル登録やテーマ取得・適用を行わない。有効な配置では入口を準備し、標準外観連携が有効なら保存済み設定を早期復元する。deferによる読込では初期描画後に外観が切り替わる可能性がある。描画前の適用が必須の場合は公開リファレンスの保存設定の早期復元例を利用するか、サイト自身が外観を管理し独自項目で連携する。ダイアログを開くたびに現在のメタデータと設定から項目を構成し、閉じている間の全DOM監視や外部問い合わせは行わない。共有とコピーは操作時のページURLを使用する。

切断時はコンポーネントが保持するイベント・開閉状態を解放する。直接配置のcorsage-directは接続時に共通の項目生成処理で内容を構成し、切断時に内容を破棄する。非同期結果は接続中の内容にだけ反映し、再接続時には再構成する。配置先の継続監視は行わない。

## Web Componentsとスタイル

直接配置はcorsage-directのopen Shadow DOMに標準項目を描画する。ダイアログと同じ検出・構成・操作処理とスタイルシートを共有し、モーダルの開閉責務とは分離する。外観切替のイベントは直接配置では内容要素に登録し、ダイアログでは閉じる時に解除する。ページ単位のテーマコントローラが双方を同期する。

corsage-jsはopen Shadow DOM内にボタンとネイティブdialogを持つ。サイトのフォント・配色の継承とスタイルの隔離を両立する。data-customの専用コンテナから独自項目を初期化時に一度だけlight DOMへ移動し、slotを使って表示する。必要な割当ては標準項目と同じ構成結果に従い、元のノードを複製しない。独自項目のslot属性はグループ指定として扱い、有効な指定、標準IDの所属グループ、サイト情報の順に配置先を決める。割当てにはmanual slotを使用し、内部のslot構造は公開APIにしない。

設定項目の追加・置き換えで元要素のイベントや入力値を失わないことを優先する。非表示の独自項目はslotに割り当てず、見えない項目がフォーカス対象にならないようにする。

スタイルは構造CSS（`*-structure.css`）と外観CSS（`*-appearance.css`）に分ける。ソースでは標準CSS Nestingを活用し、擬似要素や詳細度の変化を避ける必要があるセレクターはフラットに保つ。CSSはBunのCSSバンドラーで圧縮してから対応するJSへ文字列として同梱する。ビルドログでは配布JSの容量とgzip圧縮後の容量を計測する。配布JSはエントリーポイントごとに個別ビルドし、不要なコードの混入を防ぐ。構造CSSは対応するJSに同梱し、Shadow DOM内部で適用する。入口用と共通UI用を読み込み時期に合わせて分ける。開閉状態、非表示制御、自動配置、最低限の操作性を担い、装飾は持たせない。

外観CSSは対応する構造CSSと合わせてShadow DOM内部のstylesheetに適用する。標準トリガーとdialogの位置連携は遅延取得するUIの構造CSSで扱い、対応機能・画面領域・ポインター種別をCSSで判定する。開閉・フォーカス管理や設定APIに変更を加えない。入口のスタイルは起動時、ダイアログのスタイルは初回表示時までに適用する。サイト側の通常宣言による`::part()`の上書きはカプセル化コンテキストの優先順位を利用する。document側にはstylesheetを追加しない。[DESIGN.md](DESIGN.md)を参照。

厳格なCSP下での構造CSS・同梱スタイルの適用可否は実装時に確認する。CSPを緩めることを導入の前提にしない。

## データと外部連携

検出処理はDOMを読み取るだけとする。標準外観連携が有効な場合に限り、htmlの指定属性・クラス・color-schemeを更新し、選択状態を仕様書のキーで保存する。テーマ制御はページにつき一つとする。OS設定の変化を監視する必要があるのはクラス方式の自動モードのみとし、それ以外はCSSに委ねる。永続ストレージは外観設定に使用する。JSON-LDは実行せず解析し、DOMは安全なAPIで構成する。アイコンの形状はIDをキーとする共通定義に集約し、検出・機能・スタイルの処理から分離する。SNSのURL判定と対応するアイコンIDはサービスごとの対応表で管理する。必要なSVGのみを対応するJSモジュールに同梱し、表示項目に対応するアイコンだけをDOMに生成する。外部フォント、アイコンライブラリ全体のランタイム依存、外部SVG取得は不要。SVGは固定の信頼済み定義から生成し、メタデータ由来の任意のSVGを挿入しない。素材のライセンス・ブランドの利用条件を実装時に確認し、単色表示が許容されない場合は汎用アイコンと明確なサービス名を使用する。

## ビルドと公開配布

[公開・配布方針](docs/project-spec.md#公開配布方針)に沿い、GitHub ActionsでBunによるビルドと公開処理を行う。PagesはPRでのビルド検証とmainからの手動公開を別ジョブに分ける。正式リリース用workflowはmainからの手動実行とし、手順は[CONTRIBUTING.md](CONTRIBUTING.md#releases)を参照。

- GitHub Pagesは `website/content/` の日英ドキュメントをStarlight Kitで生成し、共通素材 `assets/`、既存の `demo/`、`dist/`、ライセンスを同じパスに配置する。バージョン固定された共通のビルド処理をPRと公開の両方で使う。Pagesへの書き込みとOIDCは共通基盤のデプロイジョブだけに付与する。
- 正式リリースは検証済みmainのソースからビルドし、同一成果物をZIPとGitHub上の配布用コミットに使用する。通常の開発ブランチには生成物を含めない。配布用コミットにはソースの履歴を保持し、`dist/` と必要なライセンス情報を含め、対応するバージョンタグを付ける。GitHub Releasesはそのタグを参照する。公開済みタグや資産は上書きせず、修正は新しいバージョンで配布する。
- jsDelivrはタグ内ファイルを取得するため、ReleaseへのZIP添付だけではCDN配信できない。公開後の検証は[リリース手順](CONTRIBUTING.md#releases)に従う。
- Pagesのデプロイと正式リリースはGitHub標準ランナーを使用し、必要なジョブに限って公開権限を付与する。betaタグはGitHub Releasesでpre-releaseとして扱う。リリースworkflowのversionはpackage.jsonを正本とし、Changelogとの整合を確認する。タグは新規作成に限る。

## 検証

Bunのテストで構成、URL検証、メタデータ解析などを確認する。静的デモとBun.WebViewによる主要導線のスモークテストでWeb Components、slot、dialogの統合を確認する。共有・コピーの実操作や異なるブラウザエンジンの挙動は実ブラウザでも確認する。実ブラウザでしか検証できない主要導線を優先し、重複テストやCIは追加しすぎない。ネットワーク記録と性能計測で仕様書の軽量性の条件を検証する。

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
