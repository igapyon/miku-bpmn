# miku-bpmn

**miku-bpmn は、BPMN XML を読み込み、そこに書かれた順序と条件に従って作業を進める Node.js の実行エンジンです。**

BPMN は、仕事の流れを図で表すための標準です。たとえば「保存できたら内容を確認する」「競合したら読み直す」という図の矢印には、それぞれ進む条件があります。miku-bpmn は工程の結果を受け取るたびに、その条件を評価して次の工程を決めます。

**実行エンジンの常駐は不要です。** 人の判断が必要なところまで進むと、CLI は実行状態をファイルに保存し、次の指示を JSON で返して終了します。翌日に回答が届いたら、同じ実行 ID と保存先を指定して CLI を呼び出し、その工程から再開できます。

[実行の仕組み](#実行の仕組み) ｜ [導入](#導入) ｜ [クイックスタート](#クイックスタート) ｜ [定義と連携](#定義と連携) ｜ [開発](#開発)

## 実行の仕組み

`split-run` では、同じ名前の BPMN XML と Markdown を組み合わせます。たとえば原稿レビューの工程に `Read` という ID を付けると、CLI はその工程に来たときに Markdown から `Read` の指示を取り出します。

| ファイル | 役割 | 用意する場面 |
| --- | --- | --- |
| `.bpmn` | 工程の順序、分岐条件、子プロセスの呼び出しを定義する | 必須 |
| `.md` | 工程ごとの作業指示、入力、回答の形式を定義する | 必須 |
| `.mjs` | Service Task で実行する JavaScript を記述する | 自動処理を組み込むとき |
| `.mmd` | 定義を Mermaid 図で確認する | CLI で図を生成するとき |

通常の Task は呼び出し側のエージェントが作業し、User Task は人が操作や判断を行います。Service Task では、呼び出し側が `--allow-handlers` を指定すると CLI が対応する JavaScript を実行します。

繰り返しやタイマーなど、実行に対応していない指定を含む定義は、開始時と `split-check` で拒否します。実行できる BPMN 要素や条件式の書き方は [split-v1 の定義形式](docs/process-file-format.md#split-v1-の実行範囲) を参照してください。

## 既存の Skill の処理を図でたどる

たとえば、ファイルを保存する直前に、別の人が同じファイルを更新したらどうなるでしょうか。

[miku-bpmn-skills](https://github.com/igapyon/miku-bpmn-skills) を使うと、Codex にこう頼めます。

> この Skill の保存処理を BPMN に整理して、Mermaid 図で見せて。競合したときの戻り先と、その根拠になる指示やコードも示して。今回は解析だけで、元の Skill は変更しないで。

保存処理を簡略化した例です。

```mermaid
flowchart TD
    A[保存先の状態を読む] --> B{既存の記録があるか}
    B -->|ない| C[新規作成を試みる]
    B -->|ある| D[最新の内容から更新案を作る]
    D --> E[更新を試みる]
    C --> F{書き込み結果}
    E --> F
    F -->|競合| A
    F -->|成功| G[保存内容を照合する]
    F -->|その他のエラー| H[停止して原因を報告する]
```

「競合」の矢印をたどると、保存先を読み直す工程に戻ります。先に保存された変更を取り込んでから、更新案を作り直せます。

### 図の矢印を実行するとき

実際に miku-daybook が activity の保存に使う `ActivitySave.bpmn` から、更新が競合したときの経路を抜き出してみます。

```xml
<bpmn:sequenceFlow id="Flow8" sourceRef="Outcome" targetRef="Decide" name="conflict">
  <bpmn:conditionExpression>Update.result == "conflict"</bpmn:conditionExpression>
</bpmn:sequenceFlow>
```

1. エージェントが更新工程（`Update`）で保存用 CLI を呼び、競合を検出したら `{"result":"conflict"}` をランタイムに返します。
2. ランタイムは分岐点（`Outcome`）で XML の条件式を評価し、`Flow8` をたどって再判断の工程（`Decide`）へ進みます。
3. エージェントは `ActivitySave.md` の指示に従って最新版を読み、更新をやり直すか、すでに保存済みなので終了するかを判断します。

## 人と Codex で手順を実行する

miku-bpmn-skills のリリース手順 `P00002` では、Codex が Draft PR を用意し、人がレビューしてマージします。返事が翌日になるときも、CLI を起動したままにする必要はありません。

| 場面 | 人と Codex の作業 | miku-bpmn の役割 |
| --- | --- | --- |
| レビューを依頼する | Codex が人に PR を案内する | 人の操作を待つ工程（User Task）で実行状態を保存する |
| 翌日、作業を再開する | Codex が実行 ID で待機中の工程を確認する | 保存した工程の指示と入力を返す |
| マージが終わる | 人が結果を伝え、Codex がその結果を確認して回答を渡す | 回答を記録し、次の工程へ進む |

## 作業記録から、次回の手順を見つける

miku-daybook に作業を記録していれば、次のように Codex に依頼できます。

> この activity から、次のリリースでも使いたい手順を抽出して。根拠にした記録も教えて。

miku-bpmn-skills で見つけた手順をプロセス定義として保存すると、次回からこの CLI で実行できます。実行後は、定義の図と実際に通った経路を見比べられます。

## 導入

自分のプログラムやエージェントから手順を実行する場合は、このページの CLI を使います。Codex に普段の言葉で手順の整理や図の作成を頼みたい場合は、[miku-bpmn-skills](https://github.com/igapyon/miku-bpmn-skills) から始められます。

Node.js 22 以上を用意し、[GitHub Releases](https://github.com/igapyon/miku-bpmn/releases) から配布 ZIP を取得して展開します。必要な依存パッケージは単一の `miku-bpmn.mjs` に含まれています。以下のコマンドは展開先で実行します。

```sh
node miku-bpmn.mjs --version
node miku-bpmn.mjs --help
```

### 動作環境

CLI の実行には Node.js 22 以上が必要です。OpenAI Codex と Anthropic Claude Code からの利用を、次の環境で確認しています。

| OS | エージェント | モデル | 推論の強さ・指定 |
| --- | --- | --- | --- |
| macOS | OpenAI Codex | GPT-6 Luna | Medium |
| macOS | Anthropic Claude Code | Haiku 5.5 | Medium |
| macOS | Anthropic Claude Code | Sonnet 5.6 | Low 指定 |

Sonnet 5.6 の試験では Codex が CLI を操作し、Claude Code の Sonnet に工程の判断を依頼しました。Low を指定しましたが、実効値は確認できていません。

今後の Claude 試験は [Codex から Claude Code を呼び出す手順](docs/claude-code-testing.md) で進めます。

Claude Code で確認した分岐や再開の手順、実行結果は [動作確認記録](docs/claude-code-test-log.md) にまとめています。

## クイックスタート

原稿レビューのうち、人が「承認」「再検討」「中止」を選び、その結果を記録する部分を試します。まず、開始直後の出力を見てみましょう。以下は JSON の抜粋です。

```json
{
  "status": "waiting",
  "next": {
    "kind": "user",
    "instruction": "原稿を読み、承認・再検討・中止のいずれかを選んでください。",
    "answers": ["approve", "revise", "cancel"]
  }
}
```

`waiting` は回答待ち、`user` は人が判断する工程を表します。呼び出し側のアプリやエージェントが `instruction` を担当者に伝えます。

### 1. 例のファイルを用意する

配布 ZIP の展開先に、下の2つのコードをそれぞれ指定のファイル名で保存します。まずはそのままコピーして試せます。

<details>
<summary>Review.bpmn と Review.md の内容を表示</summary>

**Review.bpmn** で工程の順序を決めます。

```xml
<bpmn:definitions xmlns:bpmn="http://www.omg.org/spec/BPMN/20100524/MODEL" targetNamespace="urn:example:review">
  <bpmn:process id="Review" name="原稿レビュー">
    <bpmn:startEvent id="Start" name="開始"/>
    <bpmn:userTask id="Read" name="原稿を確認する"/>
    <bpmn:endEvent id="End" name="回答受領"/>
    <bpmn:sequenceFlow id="Ask" sourceRef="Start" targetRef="Read"/>
    <bpmn:sequenceFlow id="Done" sourceRef="Read" targetRef="End"/>
  </bpmn:process>
</bpmn:definitions>
```

**Review.md** に、同じ ID を使って各工程の指示を書きます。

```markdown
<!-- miku-bpmn: split-v1 -->

# 原稿レビュー [miku:bpmn:process:Review]

## 開始 [miku:bpmn:startEvent:Start]

確認を始めます。

## 原稿を確認する [miku:bpmn:userTask:Read]

原稿を読み、承認・再検討・中止のいずれかを選んでください。

## 回答受領 [miku:bpmn:endEvent:End]

判断を結果に残します。

<!-- miku:anchor Ask -->
<!-- miku:anchor Done -->
```

</details>

### 2. 開始して回答を待つ

```sh
node miku-bpmn.mjs split-run start Review.bpmn --run-dir ./runs --work-dir .
```

先ほどの出力例に加え、今回の実行を識別する `runId` が表示されます。再開用にこの値を控えてください。実行状態は `./runs` に保存されます。`--work-dir .` は現在のディレクトリを作業場所に指定します。

### 3. 待っている工程を確認して回答する

翌日に再開する場合も、同じ展開先で操作します。`RUN_ID` を控えておいた `runId` に置き換えてください。

```sh
node miku-bpmn.mjs split-run next RUN_ID --run-dir ./runs
```

承認を受けた場合は、同じ `runId` と直近の `next.responseId` をそれぞれ `RUN_ID` と `RESPONSE_ID` に入れます。

```sh
node miku-bpmn.mjs split-run respond RUN_ID RESPONSE_ID --value 承認 --run-dir ./runs
```

承認すると、結果の次の部分で完了と判断内容を確認できます。

```json
{
  "status": "finished",
  "results": {
    "Read": { "decision": "approve" }
  }
}
```

この例は回答の記録までを扱うので、再検討（`revise`）や中止（`cancel`）でも実行は完了します。判断に応じて次の作業を変えるには、排他ゲートウェイに分岐条件を設定します。[CLI 公開仕様](docs/runtime.md)

## 定義と連携

### 定義の図と実行履歴を見比べる

クイックスタートで作った `Review.bpmn` から図を生成し、同じレビューの実行履歴を取り出してみましょう。`RUN_ID` は先ほどの `runId` に置き換えます。

```sh
node miku-bpmn.mjs mermaid Review.bpmn
node miku-bpmn.mjs split-run history RUN_ID --run-dir ./runs --mermaid > Review-history.mmd
```

| 読み取るもの | 確認できること |
| --- | --- |
| 定義から生成した `Review.mmd` | どの工程がどの順序でつながっているか |
| 履歴から生成した `Review-history.mmd` | 今回の実行でどの工程を通ったか |

原稿レビューの例は一本道です。冒頭の保存処理のように分岐があると、競合後に読み直す経路を実際に通ったかどうかを追えます。

### 既存の Skill に組み込む

[miku-daybook-skills](https://github.com/igapyon/miku-daybook-skills) は、CLI と起動・保存などの定義を同梱しています。activity を保存するか、どの記録を対象にするかは Skill の指示で決めます。保存が必要になると、新規作成か更新かを入力として `ActivitySave` を開始します。

複数の手順を組み合わせるときは、親プロセスから **Call Activity** で子プロセスを呼び出します。miku-bpmn-skills の `P00201` は外部 Skill の更新と配布物の検査を終えると、リリースを `P00002` に引き継ぎます。[同梱プロセス一覧](https://github.com/igapyon/miku-bpmn-skills#同梱プロセス)

HTML ビューアの試作と検討事項は設計資料にまとめています。[ビューア設計](https://github.com/igapyon/miku-bpmn/blob/devel/docs/viewer-design.md)

## 開発

BPMN XML の解析には `bpmn-moddle` の `fromXML` を使います。miku-bpmn は解析結果をもとに工程の接続先を検査し、Markdown の指示を結び付け、分岐の評価や実行状態の保存・復元を行います。

ソースのルートでは `node src/cli.mjs` で CLI を実行できます。依存パッケージの導入、テスト、配布 ZIP の生成は次の順に行います。

```sh
npm ci --ignore-scripts
npm test
npm run build:bundle:zip
```

版数は `package.json` で管理し、生成先は `bundle/miku-bpmn-<version>.zip` です。タグ `v<version>` と GitHub Release は人が作成します。ワークフローが版数を照合し、既存の Release に ZIP を添付します。ZIP に収録しない資料へのリンクは、生成時に該当タグの GitHub の URL に置き換えます。`workflow_dispatch` から既存タグの ZIP を再生成できます。

workplace/ は .gitkeep を除き作業用です。.codex/skills/、.DS_Store、node_modules/、bundle/ は管理対象外です。

分割形式の仕様は [docs/process-file-format.md](docs/process-file-format.md) を正本とします。miku-bpmn-skills は CLI を更新するときに、同梱する仕様書にも変更を反映します。

[分離計画](docs/migration.md) · [開発規約](docs/miku-soft-reference.md) · [残項目](TODO.md)

## ライセンス

miku-bpmn は [Apache License 2.0](LICENSE) で配布しています。XML 解析に使う `bpmn-moddle` は MIT ライセンスです。配布用の `miku-bpmn.mjs` の先頭に、同梱ライブラリの著作権表示とライセンス本文を収録しています。
