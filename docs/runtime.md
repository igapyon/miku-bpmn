# split-run 公開仕様 0.8.1

Node.js 22 以上。node miku-bpmn.mjs --version は版番号を出力します。以下は通常の JSON モードです。各回に同じ --run-dir DIR を指定します。

```text
split-run start FILE.bpmn [--inputs JSON] [--work-dir DIR] [--definition-root DIR] [--stop-after STEP_ID] --run-dir DIR
split-run next RUN_ID --run-dir DIR
split-run respond RUN_ID RESPONSE_ID --value JSON --run-dir DIR
```

start は新しい実行を作成します。入力は JSON オブジェクトです。ID で開始する場合は FILE.bpmn を P00001 などに置換し、--definition-root で定義の場所を指定します。next は現在の状態を取得します。respond は直近の next.responseId と outputSchema に従う回答を渡します。出力なしは '{}' です。service は信頼する定義でのみ --value の代わりに --allow-handlers を指定します。

成功時は標準出力に JSON オブジェクトを1個返します。共通項目は runId（文字列）、version（保存形式の整数）、revision（更新番号）、calls（呼び出し元の配列）、status です。

| status | 追加項目と操作 |
| --- | --- |
| waiting | next に key、kind（task / user / service）、responseId、inputs が入ります。instruction、outputSchema、answers などは定義に応じて返ります。 |
| finished / scope_complete | key、results、history が入ります。終了または指定範囲の完了です。 |
| reconcile_required | next.executionId を確認し、副作用を再実行せず reconcile で照合します。 |

失敗時は終了コードが非ゼロで標準エラーに診断を出します。回答を再送する前に next で状態を確認します。

## 定義と再開

[split-v1](process-file-format.md) を対象とします。形式仕様の src/cli.mjs は開発用で、配布版では miku-bpmn.mjs に置換します。tests/processes はソースの例です。

0.8.1 は保存形式 1 を読みます。旧スキル 0.8.0 からの移行では run ディレクトリ、定義と work-dir の絶対パスを維持してください。呼び出し先を含む .bpmn、.md、任意の .mjs の内容と定義ルートからの相対位置が一致する必要があります。.mmd は署名対象外です。異なる版での再開は、移行先が保存形式と定義形式に対応し、当該版間での再開を明記した場合のみサポートします。未確認の版間では元の版で完了してください。

旧スキル 0.8.0 で開始した ActivitySave の update 経路について、独立版 0.8.0 の next と respond で完了を確認しました。外部処理が保留中の run は元の版で照合してください。
