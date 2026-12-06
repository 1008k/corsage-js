# デプロイテンプレート

必要な方式だけを選び、対象リポジトリにコピーして調整する。テンプレートはそのままでは実行されない。既存プロジェクトへの自動同期や共通ランタイムは設けない。

## 共通の操作仕様

- GitHub Actions の手動実行（workflow_dispatch）。workflow は main から実行する。
- target は test / production の選択式で、既定は test。
- target_ref はテスト専用。ブランチ・タグ・コミットSHAを指定できる。本番は実行時の main のコミットSHAに固定し、target_ref は無視する。
- 同じリポジトリ内のデプロイは同時実行せず、実行中のデプロイをキャンセルしない。GitHub Actions の concurrency により待機中の実行は後続の実行に置き換わる場合がある。
- 接続先は Variables、認証情報は Secrets で管理する。テスト用refのビルドにデプロイ用Secretsを渡さず、信頼済みworkflowの別jobで成果物を検証して配信する。

## 利用できる方式

- [SSH + rsync](ssh-rsync/README.md): 専用ディレクトリへ静的サイトを転送する例。

ビルド方式、配信先、削除・復旧の扱いは対象プロジェクトに合わせる。
