# Architecture Overview

機能と公開設定の正本は[プロジェクト仕様](docs/project-spec.md)。ここでは初期実装の構造を定める。

## 構成

Vanilla JavaScriptのES moduleで開発し、Bunで依存の管理・テスト・ビルドを行う。初期実装では直接読み込み用のclassic script（IIFE）としてデフォルトスタイルを同梱したcorsage.jsのみをビルドする。Core版やCSS単体のビルド設定は配布が必要になった段階で追加する。ランタイム依存は設けない。

| 責務 | 内容 |
| --- | --- |
| bootstrap | currentScriptから設定を同期取得し、DOM準備後にカスタム要素の登録と必要な自動配置を行う。 |
| discovery | DOM・ブラウザAPIから標準項目の候補を検出する。 |
| composition | 候補の検証・正規化、標準項目と独自項目の統合、表示順・グループを決定する。 |
| component | web-corsageの入口、dialog、イベント、表示更新、操作結果の通知を担当する。 |
| actions | 共有・コピーなどのユーザー操作を実行する。 |
| theme | 明示された外観切替方式、選択状態、設定の保存・復元をページ単位で管理する。 |

責務が分離できる範囲で実装し、機能単位のプラグイン基盤やクラス階層は作らない。ファイル分割は実装量に合わせる。

## 初期化とライフサイクル

classic script実行中にdocument.currentScriptのdatasetをコピーする。ES moduleのcurrentScriptを前提にしない。defer以外で読み込まれた場合もDOM準備後に初期化する。既に同じコンポーネントが登録・初期化済みなら再読み込みを無視し、先に読み込んだ設定を維持する。別実装とのカスタム要素名の衝突時は上書きしない。

初期化では入口を準備し、明示された外観連携があれば保存済み設定を可能な限り早く復元する。deferによる読込では初期描画後に外観が切り替わる可能性がある。描画前の適用が必須の場合はサイト自身が外観を管理し、独自項目で連携する。ダイアログを開くたびに現在のメタデータと設定から項目を構成し、閉じている間の全DOM監視や外部問い合わせは行わない。共有とコピーは操作時のページURLを使用する。

初期実装ではコンポーネントごとにダイアログを持つ。複数の入口でダイアログを共有するためのグローバル管理は行わない。切断時は自身が保持するイベント・開閉状態を解放する。

## Web Componentsとスタイル

web-corsageはopen Shadow DOM内にボタンとネイティブdialogを持つ。サイトのフォント・配色の継承とスタイルの隔離を両立する。独自項目はlight DOMに保持し、slotを使って表示する。必要な割当ては標準項目と同じ構成結果に従い、元のノードを複製しない。名前付きslotの管理など実装固有の仕組みは公開APIにしない。

設定項目の追加・置き換えで元要素のイベントや入力値を失わないことを優先する。非表示の独自項目はslotに割り当てず、見えない項目がフォーカス対象にならないようにする。

スタイルは構造CSSとデフォルトCSSに分ける。構造CSSはJSに同梱し、Shadow DOM内部で適用する。開閉状態、非表示制御、自動配置、最低限の操作性を担い、装飾は持たせない。

デフォルトCSSはコンポーネント外から適用できる `web-corsage`、CSS変数、`::part()` を使用する。通常版JSへ同梱してdocument側で一度だけ適用する。外部stylesheetはShadow DOM内部へ直接適用できないため、将来のCSS単体配布でも利用できるよう内部セレクターに依存しない。公開インターフェースは[DESIGN.md](DESIGN.md)を参照する。

同梱するデフォルトCSSは名前付きcascade layerに置き、サイト側の通常の非layerスタイルで上書きできるようにする。内部の構造CSSも不要なimportantや装飾の固定を避ける。スキンによる変更が必要な値はCSS変数またはPartを介して適用する。

厳格なCSP下での構造CSS・同梱スタイルの適用可否は実装時に確認する。外部CSS単体の配布がShadow DOM内部のCSP問題を自動的に解決するわけではない。必要ならnonce連携などの適用手段を検討し、CSPを緩めることを導入の前提にしない。

## データと外部連携

検出処理はDOMを読み取るだけとする。外観連携を明示した場合に限り、htmlの指定属性・クラス・color-schemeを更新し、選択状態を仕様書のキーで保存する。テーマ制御はページにつき一つとし、複数コンポーネントの表示を同じ状態に同期する。OS設定の変化を監視する必要があるのはクラス方式の自動モードのみとし、それ以外はCSSに委ねる。外観以外の初期機能に永続ストレージは設けない。JSON-LDは実行せず解析し、DOMは安全なAPIで構成する。アイコンの形状はIDをキーとする共通定義に集約し、検出・機能・スタイルの処理から分離する。SNSのURL判定と対応するアイコンIDはサービスごとの対応表で管理する。必要なSVGのみをJSに同梱し、表示項目に対応するアイコンだけをDOMに生成する。外部フォント、アイコンライブラリ全体のランタイム依存、外部SVG取得は不要。SVGは固定の信頼済み定義から生成し、メタデータ由来の任意のSVGを挿入しない。素材のライセンス・ブランドの利用条件を実装時に確認し、単色表示が許容されない場合は汎用アイコンと明確なサービス名を使用する。初期段階ではSVG交換APIやアイコンセットの読み込み処理を設けない。

## 検証

Bunのテストで構成、URL検証、メタデータ解析などを確認する。静的デモでWeb Components、slot、dialog、共有・コピーの統合を確認する。実ブラウザでしか検証できない主要導線を優先し、重複テストやCIは追加しすぎない。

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
