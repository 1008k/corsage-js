# Architecture Overview

機能と公開設定の正本は[プロジェクト仕様](docs/project-spec.md)。ここでは初期実装の構造を定める。

## 構成

Vanilla JavaScriptのES moduleで開発し、Bunで依存の管理・テスト・ビルドを行う。直接読み込み用にclassic script（IIFE）のcorsage.jsを生成する。ランタイム依存は設けない。初期段階で複数の配布形式や複雑なツールチェーンを増やさない。

| 責務 | 内容 |
| --- | --- |
| bootstrap | currentScriptから設定を同期取得し、DOM準備後にカスタム要素の登録と必要な自動配置を行う。 |
| discovery | DOM・ブラウザAPIから標準項目の候補を検出する。 |
| composition | 候補の検証・正規化、標準項目と独自項目の統合、表示順・グループを決定する。 |
| component | web-corsageの入口、dialog、イベント、表示更新、操作結果の通知を担当する。 |
| actions | 共有・コピーなどのユーザー操作を実行する。 |

責務が分離できる範囲で実装し、機能単位のプラグイン基盤やクラス階層は作らない。ファイル分割は実装量に合わせる。

## 初期化とライフサイクル

classic script実行中にdocument.currentScriptのdatasetをコピーする。ES moduleのcurrentScriptを前提にしない。defer以外で読み込まれた場合もDOM準備後に初期化する。既に同じコンポーネントが登録・初期化済みなら再読み込みを無視し、先に読み込んだ設定を維持する。別実装とのカスタム要素名の衝突時は上書きしない。

初期化では入口だけを準備する。ダイアログを開くたびに現在のメタデータと設定から項目を構成し、閉じている間の全DOM監視や外部問い合わせは行わない。共有とコピーは操作時のページURLを使用する。

初期実装ではコンポーネントごとにダイアログを持つ。複数の入口でダイアログを共有するためのグローバル管理は行わない。切断時は自身が保持するイベント・開閉状態を解放する。

## Web Componentsとスタイル

web-corsageはopen Shadow DOM内にボタンとネイティブdialogを持つ。サイトのフォント・配色の継承とスタイルの隔離を両立する。独自項目はlight DOMに保持し、slotを使って表示する。必要な割当ては標準項目と同じ構成結果に従い、元のノードを複製しない。名前付きslotの管理など実装固有の仕組みは公開APIにしない。

設定項目の追加・置き換えで元要素のイベントや入力値を失わないことを優先する。非表示の独自項目はslotに割り当てず、見えない項目がフォーカス対象にならないようにする。

初期実装ではスタイルを配布JSに含める。厳格なCSP下でのスタイル適用可否を検証し、必要ならサイト側が読み込む外部CSSやnonce連携を検討する。CSPを緩めることを導入の前提にしない。

## データと外部連携

検出処理はDOMを読み取るだけとし、元のheadやサイトのグローバル設定に書き込まない。初期機能に永続ストレージは不要。JSON-LDは実行せず解析し、DOMは安全なAPIで構成する。アイコンはローカルのSVGまたは自作図形を使用し、素材のライセンスを確認する。

## 検証

Bunのテストで構成、URL検証、メタデータ解析などを確認する。静的デモでWeb Components、slot、dialog、共有・コピーの統合を確認する。実ブラウザでしか検証できない主要導線を優先し、重複テストやCIは追加しすぎない。

## 参考

- [Document.currentScript](https://developer.mozilla.org/en-US/docs/Web/API/Document/currentScript)
- [dialog](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/dialog)
- [Web Share API](https://developer.mozilla.org/en-US/docs/Web/API/Navigator/share)
- [Clipboard.writeText](https://developer.mozilla.org/en-US/docs/Web/API/Clipboard/writeText)
- [Organization structured data](https://developers.google.com/search/docs/appearance/structured-data/organization)
