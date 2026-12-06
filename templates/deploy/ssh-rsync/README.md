# SSH + rsync デプロイ

SSH、Bash、realpath、rsync を利用できるサーバー向けの静的サイト専用例。特定のホスティング事業者を前提としない。

## 導入

1. deploy.yml を対象リポジトリの .github/workflows/ にコピーする。
2. build job のセットアップ・install・build を対象プロジェクトに合わせる。例は Vite+ を使用し、成果物は dist/、入口は index.html とする。
3. GitHub Environments に test と production を作成し、両方の deployment branches を main に制限する。必要に応じて本番の承認も設定する。SSH鍵は環境ごとのSecretとし、サーバー側でも各鍵の権限を対応する配信先に限定する。テストブランチは自分が信頼できるコードに限る。
4. 以下の Variables をリポジトリに設定する。サーバー側の配信先は事前に作成し、同じサーバー上の互いに包含しない専用ディレクトリを使う。シンボリックリンクを経由するパスは使わない。
5. 各配信先の .deploy-root に、対象リポジトリ名と環境名を1行で記録する（例: owner/repo:test、owner/repo:production）。配信ルートの取り違えを防ぐため、手動で設置する。Webサーバー側でドットファイルへのアクセスを拒否する。
6. main から workflow を実行し、最初は test と対象refを指定して表示を確認する。本番を選ぶと main の実行時SHAを使用する。

| Variables | 内容 |
| --- | --- |
| DEPLOY_HOST | SSHホスト名 |
| DEPLOY_PORT | SSHポート（省略時22） |
| DEPLOY_USER | SSHユーザー（必要に応じて環境ごとに上書き） |
| DEPLOY_REMOTE_PATH | 本番の絶対パス |
| DEPLOY_TEST_REMOTE_PATH | テストの絶対パス |
| DEPLOY_KNOWN_HOSTS | 信頼できる経路で確認したSSHホスト鍵の known_hosts 行 |

Environment secret: DEPLOY_SSH_PRIVATE_KEY（デプロイ専用秘密鍵）。鍵の内容はリポジトリに保存しない。ホスト鍵の変更時は理由とfingerprintを確認して更新する。

## 配信範囲と制約

- ビルドと配信を別runnerに分け、配信jobではビルドrefのコードを実行しない。成果物はartifactへの格納前と配信前に静的ファイルの許可リスト、シンボリックリンク、隠しファイル、実行可能拡張子を検証する。テストと本番のビルドがキャッシュを共有しないよう、setup-vpのキャッシュを無効にしている。サーバー側も静的ファイル専用設定とし、アップロードしたファイルを実行しない。
- 既定ではrsyncによる追加・上書きのみ。既存ファイルを削除しないため、廃止したページや古いアセットは必要に応じて別途棚卸しする。WordPress等との共有ルート、PHP配信、ネストしたテストroot、管理ファイル一覧、切替・ロールバック方式はこの例の対象外。
- rsyncの遅延更新は完全な原子的切替ではない。失敗時はログを確認し、再実行する。直前の正常な成果物またはサーバー側バックアップを用いた復旧方法を導入先で準備する。
- テスト環境のBasic認証等はサーバー側で設定する。実行前に配信先・権限・静的ファイルの拡張子を確認し、初回はテスト環境で転送と復旧を検証する。
