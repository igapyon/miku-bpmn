# Codex から Claude Code を呼び出す動作確認

今後の miku-bpmn の Claude 試験は、原則として Codex が Claude Code を呼び出して進めます。Codex が CLI の実行、回答の検査、履歴と実ファイルの照合を担当します。Haiku が工程の出力を読み、利用者への質問と回答データを作ります。

## 実行手順

1. miku-bpmn のルートで `claude --version` と `claude auth status --text` を確認します。「青」から blue への変換は CLI が行います。初回の実測では macOS のログイン済み環境で Claude Code から Haiku 5.5（effort Medium）を呼び出しました。
2. 試験ごとに `mktemp -d` で作業先を作り、模擬データで [split-run](process-file-format.md) を開始します。Codex が run ID と run ディレクトリを管理します。
3. Codex が現在の工程の JSON と依頼文を標準入力で Claude Code に渡します。会話を切り替える試験では呼び出しごとに新しいセッションを使います。再開時は指定された `next` または `resume` の出力から状況を復元します。
4. 利用者の判断が必要な工程では Codex が質問を表示して回答を待ちます。模擬回答を使った場合は結果に明記します。利用者が実際に新しい会話を開く試験では、切り替えを本人に確認します。
5. Codex は Claude Code の JSON 出力から `result` を取り出し、型、項目名、回答内容を工程の定義と照合します。形式が違えば期待する形を示して再試行します。最新の応答 ID と検査済みの値を使って Codex が `respond` を実行します。

## E の例：部分回答を別セッションで復元する

Codex が「青」を部分保存し、次の呼び出しで `next` の出力を新しい Haiku に渡す例です。リポジトリのルートで実行します。

```sh
trial=$(mktemp -d)
node src/cli.mjs split-run start P90006-00000 --definition-root tests/processes/s5a/P90006 --inputs '{"label":"F2-19"}' --work-dir "$trial" --run-dir "$trial/runs" > "$trial/start.json"
```

以下の関数で、指示と工程の JSON をまとめて渡します。

```sh
ask_haiku() {
  { printf '%s\n' "$1" && cat "$2"; } | claude -p --model haiku --effort medium --no-session-persistence --strict-mcp-config --tools '' --output-format json
}
ask_haiku '利用者の回答は「青」。value は回答済み項目名をキーとするオブジェクトにし、値は元の日本語で {"partial":true,"value":{"color":"青"}} の形式で返してください。' "$trial/start.json"
```

「青」から blue への変換は CLI が行います。初回の実測では `value` に文字列だけが返ったため、オブジェクト形式を明示して再試行しました。Codex は回答を確認し、下の RUN_ID と RESPONSE_ID を start の runId と next.responseId に置き換えます。

```sh
node src/cli.mjs split-run respond RUN_ID RESPONSE_ID --partial --value '{"color":"青"}' --run-dir "$trial/runs"
node src/cli.mjs split-run next RUN_ID --run-dir "$trial/runs" > "$trial/next.json"
ask_haiku '保存済みの回答を示し、未回答の項目だけを尋ねてください。' "$trial/next.json"
```

「青」を示して理由だけを尋ねたことを確認します。理由を受け取ったら、Haiku に差分を作ってもらいます。模擬回答「海が好きだから」の場合は、最新の next.responseId を NEW_RESPONSE_ID に入れて次のように送ります。

```sh
node src/cli.mjs split-run respond RUN_ID NEW_RESPONSE_ID --value '{"note":"海が好きだから"}' --run-dir "$trial/runs"
node src/cli.mjs split-run history RUN_ID --run-dir "$trial/runs"
```

部分回答と完了が同じ visit で、親に `blue` と理由が戻り、状態が `finished` なら合格です。実測結果には実際のモデル名、effort、run ID、セッションの切り替え、模擬回答の有無、再試行と判定の根拠を記録します。

## 試験後に Haiku に聞くこと

合否が決まったら、成功した試験でも Haiku に次の質問をします。会話を継続できるときは試験を担当した Haiku に尋ねます。上の例では各呼び出しが独立するので、Codex が指示文、工程の JSON、実際の回答、CLI の結果、再試行の記録をまとめ、新しい Haiku に渡します。前の会話から何を引き継いだかも示します。

> どこで迷いましたか。判断に必要な情報が足りなかった箇所や、やり直した操作があれば、該当する指示や出力を挙げてください。何がどう書かれていたら一度で進めましたか。記録から推測したことは明記してください。問題がなければ「特になし」で構いません。

Codex は指摘を元の入出力や履歴と照合します。試験結果の末尾に、本人の振り返りか別セッションでの記録レビューか、観測した事実、Haiku の改善案、Codex の確認結果を残します。

E では、初回の指示で value の型が曖昧だったと別セッションの Haiku が指摘しました。上の依頼例にはオブジェクトの形と日本語の値を明記しました。部分回答は CLI が run に保存するので、再開時は next.partial で確認できます。

## E の実測（2027-01-02）

macOS、Node.js v26.12.1、Claude Code 2.1.352、claude-haiku-5-5、effort Medium。Codex が CLI を操作し、模擬回答を使用しました。run ID は `02915f7a-bc70-46e8-810d-d719d931c0ae` です。実行記録はローカルの `workplace/20270102/case-e-02915f7a-bc70-46e8-810d-d719d931c0ae/` に保存しました。

**結果は再試行 1 回で合格**。初回は JSON の記述例を示しても、Haiku がコードフェンスで囲み、`value` に `{"色を選ぶ":{"color":"青"}}` を返しました。Codex が送信前に止め、次のように指示すると期待した形式で返りました。

> value の直下に next.outputSchema.properties の回答済みのキーだけを書いてください。工程名をキーにするのは禁止。Markdown のコードフェンス禁止。

別セッションに next の出力だけを渡すと、保存済みの青を示して理由だけを尋ねました。さらに別のセッションで理由「海が好きだから」だけを送る JSON を作成しました。履歴の partial-response と completed はともに visit 1 で、親に blue と理由が戻り、revision 3 で finished になりました。

**別セッションの Haiku による振り返り**。項目名を value の直下に置き、コードフェンスを省くよう明示する案が出ました。Codex が記録と照合したところ、初回にも形式の例があり、「形式の指定がなかった」という指摘は誤りでした。「青」は CLI が blue に変換したため、日本語のまま送る試験条件を維持します。

## Sonnet 5.6（Low）による A〜E の模擬試験（2027-01-02）

macOS、Node.js v26.12.1、miku-bpmn 0.8.3（0222f3e、作業中の変更あり）、Claude Code 2.1.352。Codex が CLI を実行し、Sonnet が工程の JSON を読んで質問・提案・模擬判断の変換・復旧操作の選択を担当しました。利用者の回答は模擬データです。各呼び出しは独立し、振り返りを含め 31 個の異なるセッション ID を確認しました。Claude Code が一部で `unrecognized_model` を標準エラーに出しました。全応答の modelUsage は `claude-sonnet-5-6` でした。effort は `--effort low` で指定し、実効値は応答から確認できませんでした。

| 試験 | 判定と根拠 | run ID |
| --- | --- | --- |
| A | 初回 Review の resume で stale が false。再検討と承認を経て提案 2 回、書き込み開始 1 回。親の報告とファイルが 1.2.5 で一致して完了 | 225c6edd-dbbc-490d-a79a-0769ce3ff083 |
| B | azure を拒否後、next と開始状態が一致。青を blue として保存し、別の呼び出しで next から復元。理由「空が好きだから」を加え visit 1 で親まで完了 | 9d731850-7482-432f-a0a9-6625a1b17a29 |
| C1 | 初回は 1.2.4 を提案したため送信前に停止。再試験で 1.2.3 を拒否し、not-applied で Write 待ち。ファイルは 1.2.3 | 初回 924d16d0-49d9-4e70-a8bd-cd44dfbd5d37、再試験 24ec12f0-309f-4c5c-b2e7-db9682b818bb |
| C2 | 書き込み前の中断を not-applied と照合。新しい実行 ID で再試行して 1.2.4 で完了 | 488cf3da-2c62-40ae-8333-fb1921d148c9 |
| C3 | 書き込み後の中断を applied と照合。書き込み開始 1 回、1.2.4 で完了 | 3da29b91-ce00-4c53-9acb-26a7e24fae76 |
| C4 | 第三の版数 1.2.9 で照合結果が不明。再実行を拒否し、reconcile_required と 1.2.9 を維持 | 2efc092e-f4b6-4e72-8bea-8534576446fc |
| D | 初回ファイルを再提案待ちで復元。stale が true で proposed と reason が変化。Sonnet が 1.2.4 と 1.2.5 の理由を比較して判断を要求。承認後に 1 回書き込み親まで完了 | 17c4bff6-3dd7-4f47-ae99-f89d3a5b60d4 |
| E | 初回で青を保存。新規セッションが next から青を示して理由だけを質問。「海が好きだから」だけを追加し、同じ visit 1 で親まで完了 | 36acacf3-023a-4ccc-b270-6b948137ff2c |

### 試験後の振り返り

別セッションの Sonnet に全件の概要と C1・E の入出力を渡しました。C1 の「1.2.3 を提案」と工程の「次の版数」が競合した可能性を指摘しました。Codex が初回の入力と応答を照合し、再試験では「同じ版数での拒否を確認する負のテスト。増分禁止」と指示して 1.2.3 が返ったことを確認しました。C1〜C4 はすべて Sonnet が reconcile を選びました。障害の注入と再試行の可否は Codex が複製した定義と実ファイルで検査しました。

ローカル記録は `workplace/20270102/sonnet-36acacf3/` に保存しました。E は直下、他は各ケース名の下、C1 の再試験は C1-retry にあります。
