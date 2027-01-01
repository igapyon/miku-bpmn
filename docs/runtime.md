# split-run 公開仕様 0.8.2

この文書は CLI を呼び出すエージェントやプログラム向けです。インストールと最初の実行は [クイックスタート](../README.md#クイックスタート) を参照してください。

Node.js 22 以上で動作します。`node miku-bpmn.mjs --version` は版番号を出力します。以下は通常の JSON モードです。開始、状態取得、回答で同じ `--run-dir DIR` を指定します。

```text
split-run start FILE.bpmn [--inputs JSON] [--work-dir DIR] [--definition-root DIR] [--stop-after STEP_ID] --run-dir DIR
split-run next RUN_ID --run-dir DIR
split-run respond RUN_ID RESPONSE_ID --value VALUE --run-dir DIR
```

start は新しい実行を作成します。入力は JSON オブジェクトです。ID で開始する場合は FILE.bpmn を P00001 などに置換し、--definition-root で定義の場所を指定します。next は現在の状態を取得します。respond は現在の工程に回答します。実行を識別する `runId` と、その待機位置に対する `next.responseId` を渡します。古い応答 ID は拒否されます。

| next.kind | 呼び出し側の操作 |
| --- | --- |
| `task` | 指示と入力に従って作業し、結果を JSON オブジェクトで渡します。出力指定がなければ `--value '{}'` を使います。 |
| `user` | 人の回答を受け取ります。`next.outputSchema` があれば対応する JSON オブジェクトを渡します。通常の三択では `--value approve`、`revise`、`cancel` を使えます。日本語の承認・再検討・中止にも対応します。 |
| `service` | 信頼する定義の JavaScript を実行する場合に `--value` の代わりに `--allow-handlers` を指定します。 |

成功時は標準出力に JSON オブジェクトを1個返します。共通項目は runId（文字列）、version（保存形式の整数）、revision（更新番号）、calls（呼び出し元の配列）、status です。

| status | 追加項目と操作 |
| --- | --- |
| waiting | next に key、kind（task / user / service）、responseId、inputs が入ります。instruction、outputSchema、answers などは定義に応じて返ります。 |
| finished / scope_complete | key、results、history が入ります。終了または指定範囲の完了です。 |
| reconcile_required | next.executionId を確認し、副作用を再実行せず reconcile で照合します。 |

失敗時は終了コードが非ゼロで標準エラーに診断を出します。回答を再送する前に next で状態を確認します。

## 定義と再開

[split-v1](process-file-format.md) を対象とします。形式仕様の src/cli.mjs は開発用で、配布版では miku-bpmn.mjs に置換します。tests/processes はソースの例です。

0.8.2 は保存形式 1 を読みます。旧スキル 0.8.0 からの移行では run ディレクトリ、定義と work-dir の絶対パスを維持してください。呼び出し先を含む .bpmn、.md、任意の .mjs の内容と定義ルートからの相対位置が一致する必要があります。.mmd は署名対象外です。異なる版での再開は、移行先が保存形式と定義形式に対応し、当該版間での再開を明記した場合のみサポートします。未確認の版間では元の版で完了してください。

旧スキル 0.8.0 で開始した ActivitySave の update 経路について、独立版 0.8.0 の next と respond で完了を確認しました。外部処理が保留中の run は元の版で照合してください。
