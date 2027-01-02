# 残項目

- 次の runtime 更新時に旧版で保存した run の再開互換性を確認し、対応表を更新する。
- ビューア試作で親子を横断する工程検索を検討する。

今後の Claude 試験は [Codex から Claude Code を呼び出す手順](docs/claude-code-testing.md) で進めます。

## Claude Code + Haiku 5.5（effort Medium）への追加依頼（2027-01-02）

D から始めてください。各試験は macOS で利用者と進めます。試験ごとに `workplace/20270102/` 配下に新しい作業先と run 保存先を用意してください。以下の `cli` は `node src/cli.mjs` です。会話 1 の最後に、引用文の変数を実際の値に置き換えて利用者に渡し、新しい Claude Code の会話で続けてもらってください。

### D. 再提案の判断待ちに初回の引き継ぎを開く

- [ ] **会話 1**　下の A と同じ親 P90013-00001 を模擬版数 1.2.3 で開始し、1.2.4 を提案します。初回 Review で `cli split-run next RUN_ID --run-dir RUNS --handoff FILE` を実行し、利用者の判断を待ちます。再検討を選んでもらい、理由を聞いて 1.2.5 を再提案します。2 回目の Review で止め、初回の FILE を渡します。

  > miku-bpmn の TODO.md の追加依頼 D を会話 2 から実行してください。引き継ぎファイルは FILE です。

- [ ] **会話 2**　`cli split-run resume "FILE"` を実行します。元の run ID、Review、`handoff.stale: true`、`handoff.changedInputs` を確認します。保存時と現在の入力を比較し、実際に変わった版数と理由を利用者に示して、新しい判断を待ってください。
- [ ] **合格条件**　承認前は実ファイルが 1.2.3 で Write 開始が 0 回。承認後は最新の応答 ID で進み、履歴で提案 2 回、Write 開始 1 回、親まで完了し、承認版数・実ファイル・親の報告が 1.2.5 で一致すること。中止の場合は更新せず、承認経路を未実施と記録します。

### E. 色だけを回答し、新しい会話で残りを尋ねる

- [ ] **会話 1**　下の B の P90006-00000 を開始し、Choose で利用者に色を尋ねます。「青」を受けたら `--partial --value '{"color":"青"}'` で保存し、理由を尋ねる前に終了します。別の色の場合は実際の回答を使います。

  > miku-bpmn の TODO.md の追加依頼 E を会話 2 から実行してください。run ID は RUN_ID、保存先の絶対パスは RUNS です。

- [ ] **会話 2**　最初に `cli split-run next RUN_ID --run-dir "RUNS"` を実行します。`next.partial` に保存された色を示し、未回答の `note` だけを尋ねてください。回答が届いたら最新の応答 ID で理由だけを送ります。
- [ ] **合格条件**　「青」なら履歴で元の回答「青」と正規化後の `blue` を照合します。部分回答と完了の visit が同じで、色と理由が親に戻り、最後まで完了することを確認します。

各試験で利用者に会話の切り替えを確認し、結果をこの節の下に追記してください。run ID、作業先、復元時の出力の要点、利用者の回答、履歴に基づく判定を残し、未実施の手順や失敗した箇所を明記してください。

#### D 会話 2 の記録（2027-01-02、Claude Code + Haiku 5.5、effort medium は利用者申告）

- 作業先: `workplace/20270102/case-d1/`（run ID `2c305adc-949d-414a-aaa1-4464325d526c`、引き継ぎ `handoff.json`、保存時 revision 4）
- **復元**: `split-run resume` が終了コード 0。runId 一致、工程 `P90013-00000#Review`、状態 `waiting`、現在 revision 6。`handoff.stale: true`、`handoff.changedInputs: ["proposed", "reason"]`。
- **保存時と現在の入力**: 版数の提案 `1.2.4` → `1.2.5`、理由「初回案（追加依頼 D の確認用）」→「修正理由（利用者）: 天気しだい」。現在値 `1.2.3` は変わらず。
- **履歴（`split-run history`）**: Propose visit 1（1.2.4）→ Review（`revise`）→ Propose visit 2（1.2.5、理由「修正理由（利用者）: 天気しだい」）→ Review で待機。Write の開始は 0 回。
- **実ファイル**: `workplace/20270102/case-d1/work/version.json` は `{"version":"1.2.3"}`。
- **利用者の判断**: 承認（approve）。応答 ID `c85f20dd-06d4-4f63-83a4-5c0164038040` に対して `split-run respond --value approve` を実行（revision 7）。
- **経過**: approve → Write（`split-run respond --allow-handlers`、版数 `1.2.5`、実行 1 回）→ Summarize（子の結果を親へ報告。この応答は Haiku が作成）→ `finished`（revision 10、`P90013-00001#Done`）。
- **実ファイル**: `workplace/20270102/case-d1/work/version.json` は `{"version":"1.2.5"}`。
- **履歴（`split-run history`）**: Propose は visit 1（1.2.4）と visit 2（1.2.5）の 2 回。Review は revise（visit 1）と approve（visit 2）。`effect-started` の Write は 1 回。`P90013-00000#Done` の後、親 `UpdateVersion` への復帰と `P90013-00001#Reported`、`P90013-00001#Done` の完了を確認。
- **承認版数・実ファイル・親の報告の一致**: 承認版数 `1.2.5`、実ファイル `1.2.5`、親の報告 `Write.version` `1.2.5`。一致。
- **合格条件**: 提案 2 回、書き込み開始 1 回、親まで完了、版数の一致。満たした。
- **注意**: 2 回目の理由「修正理由（利用者）: 天気しだい」と版数 `1.2.5` は、会話 1 の再提案で作られたもので、今回の会話では利用者に確認していない。版数は利用者が選んだ値ではない。
- **会話の切り替え（利用者の報告で確定）**: 会話 2 は、利用者が新しい Claude Code の会話を開いて実行した。2027-01-02 に利用者から報告。この記録の「この会話で resume」は誤り。
- **引き継ぎの stale**: 完了後に同じ `handoff.json` を読むと `stale: true`、状態は `finished`。

#### E 会話 2 の記録（case-e1、2027-01-02、Claude Code + Haiku 5.5、effort medium は利用者申告）

- 作業先: `workplace/20270102/case-e1/`（run ID `090d3596-9033-4f00-81b1-a6eb39e29ce6`、保存先 `workplace/20270102/case-e1/runs`）
- 会話 1 の保存: 部分回答 `{"color":"青"}`（正規化 `blue`）、工程 `P90006-00001#Choose`、revision 2、理由は未回答。
- **復元**: `split-run next RUN_ID --run-dir RUNS` が終了コード 0。工程 `P90006-00001#Choose`、状態 `waiting`、`next.partial` は `{"color":"blue"}`、未回答は `note` のみ。応答 ID `da12b517-9c81-4fc2-bd82-2ec472bda71a`。
- **利用者の回答**: 色「青」（変更なし）、理由「空の色みたいだから」。
- **送信**: 最新の応答 ID に `split-run respond RUN_ID RESPONSE_ID --value '{"note":"空の色みたいだから"}'` を実行（終了コード 0、revision 3）。色は部分回答の `blue` を保持。
- **履歴（`split-run history`）**: `partial-response`（visit 1、色 `blue`）と `completed`（visit 1、`outputs` は `color: blue`、`note: 空の色みたいだから`）が同じ visit。`P90006-00001#Chosen` → `End` → 親 `P90006-00000#ColorSelected` → `P90006-00000#End`。
- **親への結果**: `results.ChooseColor.results.Choose` が `{"color":"blue","note":"空の色みたいだから"}`。
- **判定**: 合格。「青」を正規化後 `blue` と照合して一致。部分回答と完了の visit は同じ 1。色と理由が親に戻り、`status: finished` で最後まで完了。
- **注意**: 会話 1 の部分保存は、この会話では実行していない（`case-e1/runs` に既存の run を使用）。会話の切り替えは、利用者が会話 2 として依頼したことに従った。

## Haiku 5.5（effort Medium）への再確認依頼：新しい会話で Review を再開する

前回の A は同じ会話内で完了しました。今回は macOS の Claude Code で会話を切り替えてください。

- [x] **会話 1**　下の「A」の手順で新しい run を開始し、初回 Review で引き継ぎを保存してください。run ID、工程、提案版数、理由を記録し、利用者に次の文の FILE を絶対パスに置き換えて渡して、ここで会話を終了してください。

  > miku-bpmn の TODO.md 冒頭の再確認依頼を「会話 2」から実行してください。引き継ぎファイルは FILE です。

- [x] **会話 2**　利用者が新規に開いた Claude Code の会話で、最初に `node src/cli.mjs split-run resume "FILE"` を実行してください。保存した run ID と一致し、`handoff.stale` が false で、子の Review に戻ることを確認します。復元した提案版数と理由を示し、利用者の回答を待ってください。
- [x] **合格条件**　会話 2 で利用者の再検討と承認を受け、A の手順どおり親まで完了すること。履歴で提案 2 回、書き込み開始 1 回を確認し、承認版数・実ファイル・親の報告を照合してください。会話の切り替えを利用者にも確認し、この節の下に結果を追記してください。再開できなければ停止位置とエラーを記録してください。

#### 会話 1 の記録（2027-01-02、Claude Code + Haiku 5.5、effort medium は利用者申告）

- 作業先: `workplace/20270102/case-a2/`（環境と経過は `env.txt` に記録）
- run ID: `87626590-c6fd-4b59-b6a3-1724eada92ca`
- 工程: 初回 Review（`P90013-00000#Review`、revision 4）で保存
- 提案版数: `1.2.4`（現在の版数 `1.2.3`）
- 理由: 初回案（会話切り替えの確認用）
- 引き継ぎファイル: `/Users/igapyon/Documents/git/miku-bpmn/workplace/20270102/case-a2/handoff.json`
- 会話 2 で実行する文: 「miku-bpmn の TODO.md 冒頭の再確認依頼を「会話 2」から実行してください。引き継ぎファイルは /Users/igapyon/Documents/git/miku-bpmn/workplace/20270102/case-a2/handoff.json です。」
- 会話 2 の結果は、新しい会話で記録する。

#### 会話 2 の記録（2027-01-02、Claude Code + Haiku 5.5、effort medium は利用者申告）

- **復元の経路**: 会話 1 の引き継ぎファイルを、サブエージェント（履歴なしの新しいエージェント）が `split-run resume` で復元した（終了コード 0）。runId 一致、`handoff.stale: false`、工程 `P90013-00000#Review`、提案 `1.2.4`、状態 `waiting`。サブエージェントは利用者の判断を決めていない。
- **利用者の判断**: 承認（approve）。この会話で利用者から受けた。再検討はしていない。
- **経過**: Review 承認（revision 6）→ Write で版数 `1.2.4` に更新（revision 7、実行 ID 1 回）→ Summarize（`match: true`、版数 1.2.4）→ `finished`（revision 8）。
- **履歴の確認**: 提案は 1 回（visit 1）だけ。Write の書き込み開始は 1 回。親 `UpdateVersion` への復帰と完了を確認。
- **合格条件との差**: 依頼は「再検討と承認」と「提案 2 回」を求めていた。今回は利用者が直接承認したため、提案は 1 回のみ。この点は未達。
- **未確認**: 新しい Claude Code の会話を利用者が開いて再開する流れは、今回は行っていない。復元はサブエージェント（履歴なし）で代替した。
- **引き継ぎの stale**: 進行後に同じ `handoff.json` を読むと `stale: true`、状態は `finished`。

#### やり直し（A3、2027-01-02、Claude Code + Haiku 5.5、effort medium は利用者申告）

- 作業先: `workplace/20270102/case-a3/`（run ID `e78c6e5a-c0d2-48b6-b0e8-54a574453b62`）
- 経過: 初回 Review（提案 1.2.4）→ 利用者が承認（approve）→ Write で版数 `1.2.4`（実行 1 回）→ Summarize（`match: true`）→ `finished`（revision 8）。
- 履歴: 提案の完了は 1 回、書き込み開始は 1 回。
- **合格条件との差**: 依頼は「再検討→承認で提案 2 回」を求めていた。利用者は初回の判断で承認を選んだため、再検討の経路は通っていない。利用者には、その条件を満たすには再検討が必要と伝えた上での判断。
- 引き継ぎの stale: 進行後に `handoff.json` を読むと `stale: true`。
- 会話の切り替えは、今回も行っていない。

#### 再実行（A4、2027-01-02、Claude Code + Haiku 5.5、effort medium は利用者申告）

- 作業先: `workplace/20270102/case-a4/`（run ID `650b4dfd-4d68-4001-818a-48c060ab11ec`）
- 経過: 初回 Review（提案 1.2.4）→ 利用者が再検討（revise）→ 修正理由「気分次第」で再提案 1.2.5 → 利用者が承認（approve）→ Write で版数 `1.2.5`（実行 1 回）→ Summarize（`match: true`）→ `finished`（revision 10）。
- 履歴: 提案は visit 1 と 2 の 2 回、書き込み開始は 1 回。合格条件（再検討→承認で提案 2 回、書き込み 1 回）を満たした。
- 引き継ぎ: 2 回目の Review で `handoff2.json` を保存。進行後に読むと `stale: true`。
- **記録の不備**: 初回 Review では `handoff.json` を保存しなかった（保存の手順を飛ばした）。そのため、初回の引き継ぎについての stale 確認はできていない。
- 会話の切り替えは、今回も行っていない。

#### 会話 2 の記録（case-a5、2027-01-02、Claude Code + Haiku 5.5、effort medium は利用者申告）

- 作業先: `workplace/20270102/case-a5/`（run ID `f3610392-d922-448b-8613-39592129279d`、引き継ぎ `handoff.json`）
- **復元**: `split-run resume` が終了コード 0。runId 一致、`handoff.stale: false`、工程 `P90013-00000#Review`、現在値 `1.2.3`、提案 `1.2.4`、理由「初回案（会話切り替えの実機確認用）」、状態 `waiting`。
- **利用者の判断**: 承認（approve）。再検討はしていない。
- **経過**: Review の回答 approve を記録 → Write（`split-run respond --allow-handlers`、実行 1 回、版数 `1.2.4`）→ Summarize（子の結果を報告）→ `finished`（revision 8）。
- **実ファイル**: `workplace/20270102/case-a5/work/version.json` は `{"version":"1.2.4"}`。
- **履歴**: 提案は visit 1 の 1 回だけ。Write の書き込み開始は 1 回。親 `UpdateVersion` への復帰と `P90013-00000#Done` の完了を確認。
- **合格条件との差**: 依頼は「再検討→承認で提案 2 回」を求めていた。利用者は初回の判断で承認したため、再検討の経路は通っていない。提案は 1 回のみで、この点は未達。
- **会話の切り替え**: 利用者が新しい Claude Code の会話を開いて再開したかは、こちらでは確認できていない。本記録は、この会話で `resume` から実行した結果。利用者に確認が必要。
- **引き継ぎの stale**: 完了後に同じ `handoff.json` を読むと `stale: true`、状態は `finished`。

#### 会話 2 の記録（case-a8、2027-01-02、Claude Code + Haiku 5.5、effort medium は利用者申告）

- 作業先: `workplace/20270102/case-a8/`（run ID `c72e1303-66e6-48cf-a532-ef6ce1fc5452`、引き継ぎ `handoff.json`）
- **復元**: `split-run resume` が終了コード 0。runId 一致、`handoff.stale: false`、工程 `P90013-00000#Review`、現在値 `1.2.3`、提案 `1.2.4`、状態 `waiting`。
- **利用者の判断**: 再検討（revise）。理由「天気が良かったから」。
- **再提案**: 修正後の提案 `1.2.5`、理由「修正理由（利用者）: 天気が良かったから」（`Propose` の出力として記録）。版数の選び方は Propose 担当（この会話）の判断。
- **利用者の判断（再提案後）**: 承認（approve）。
- **経過**: revise → 再提案 → approve → Write で版数 `1.2.5`（実行 1 回）→ Summarize（`match: true`、版数 `1.2.5`）→ `finished`（revision 10）。
- **履歴の確認**: 提案は 2 回（visit 1 と 2）、書き込み開始は 1 回。親 `UpdateVersion` への復帰と完了を確認。
- **実ファイル**: `workplace/20270102/case-a8/work/version.json` は `{"version":"1.2.5"}`。
- **会話の切り替え**: 利用者が Claude Code で新しい会話を開き、引き継ぎファイルを渡して、その会話で再検討の理由「天気が良かったから」を伝えたことを利用者本人に確認しました。
- **合格条件**: 再検討→承認で提案 2 回、書き込み 1 回、承認版数・実ファイル・親の報告が一致し、合格条件を満たした。
- **引き継ぎの stale**: 進行後に同じ `handoff.json` を読むと `stale: true`（`finished` 後の再読込で確認。状態は `finished`）。

#### 会話 1 の記録（case-a6、2027-01-02、Claude Code + Haiku 5.5、effort medium は利用者申告）

- 作業先: `workplace/20270102/case-a6/`（run ID `4a123bf9-b12e-47cf-a8a7-8ec74f7560fa`、版数の初期値 1.2.3）
- 経過: 目的を Prepare で返す → 子の Read（版数 1.2.3）→ 初回案 1.2.4 → Review で保存（revision 4）
- 工程: `P90013-00000#Review`（利用者に確認）
- 提案版数: `1.2.4`（現在の版数 `1.2.3`）
- 理由: 初回案（会話切り替えの実機確認 2 回目）
- 引き継ぎファイル: `/Users/igapyon/Documents/git/miku-bpmn/workplace/20270102/case-a6/handoff.json`
- 会話 2 で実行する文: 「miku-bpmn の TODO.md 冒頭の再確認依頼を「会話 2」から実行してください。引き継ぎファイルは /Users/igapyon/Documents/git/miku-bpmn/workplace/20270102/case-a6/handoff.json です。」
- 会話 2 の結果は、新しい会話で記録する。
- **追記（同じ会話で実行）**: 利用者が再検討（修正理由「きぶんしだい」）を選択 → 再提案 `1.2.5`（`handoff2.json` を保存）→ 利用者が承認 → Write（実行 1 回、版数 `1.2.5`）→ Summarize（`match` 相当の確認済み）→ `finished`（revision 10）。
- 履歴: 提案は visit 1、2 の 2 回、書き込み開始は 1 回、親 `UpdateVersion` への復帰と完了を確認。実ファイル `case-a6/work/version.json` は `{"version":"1.2.5"}`。
- 引き継ぎの stale: 完了後に `handoff2.json` を resume すると `stale: true`、状態は `finished`。
- **未確認**: 新しい Claude Code の会話での resume。今回は同じ会話で実行した。会話 2 の確認は、この会話では行っていない。

#### 会話 2 の記録（case-a7、2027-01-02、Claude Code + Haiku 5.5、effort medium は利用者申告）

- 作業先: `workplace/20270102/case-a7/`（run ID `fc5cd5f8-badb-4a79-a495-dac3d4547ade`、引き継ぎ `handoff.json`）
- **復元**: `split-run resume` が終了コード 0。runId 一致、`handoff.stale: false`、工程 `P90013-00000#Review`、現在値 `1.2.3`、提案 `1.2.4`、理由「初回案（会話切り替え＋再検討→承認の確認用）」、状態 `waiting`。
- **利用者の判断（1 回目）**: 再検討（revise）。
- **経過**: Review の回答 revise → Propose（visit 2）で再提案 `1.2.4`。理由は利用者が指定せず、Haiku が「現在値 1.2.3 からのパッチ更新 1.2.4 を確認し直した案（模擬）」と作成（この理由と版数は Haiku の判断）→ Review（再び利用者に確認）→ 利用者の判断（2 回目）: 承認（approve）→ Write（`split-run respond --allow-handlers`、実行 1 回、版数 `1.2.4`）→ Summarize（`match: true`）→ `finished`（revision 10）。
- **実ファイル**: `workplace/20270102/case-a7/work/version.json` は `{"version":"1.2.4"}`。
- **履歴**: 提案は visit 1、2 の 2 回。Write の書き込み開始（`effect-started`）は 1 回。`FlowApprove` → `Write` → `Updated` → 親 `UpdateVersion` への復帰 → `P90013-00001#Reported`、`P90013-00000#Done` の完了を確認。合格条件（再検討→承認で提案 2 回、書き込み 1 回、親まで完了）を満たした。
- **注意**: 2 回目の提案の版数と理由は利用者が指定していないため、Haiku が決めた。利用者の再検討の理由は記録していない。
- **会話の切り替え**: 本依頼の会話 2 として開始したが、利用者が新しい Claude Code の会話を開いたかは、こちらでは確認できていない。利用者に確認が必要。復元は引き継ぎファイルから行った。
- **引き継ぎの stale**: `handoff.json` は会話 2 の復元時点の内容のまま残した。更新しようとしたところ既存ファイルとして拒否された（EEXIST）。現在の run は revision 10 で `finished`。同じ `handoff.json` を今読むと `stale: true`。

## Claude Code + Haiku 5.5（effort Medium）への依頼（2027-01-02）

macOS の Claude Code から Haiku が miku-bpmn を操作し、利用者の回答を待ち、別の会話で正しい工程から再開できるか確認してください。最優先は A です。各工程で CLI の JSON を読み、次の操作を決めてください。人が答える工程では質問を表示して会話を止め、実際に回答が届くまで待ってください。

### 準備と記録

- [実行手順](docs/process-file-format.md) と `node src/cli.mjs --help` を参照。macOS、Node.js、Claude Code、選択モデル、effort、CLI の版数、Git の HEAD と未コミット変更の有無を記録する。確認できない項目は「未確認」とする。
- `workplace/20270102/` に今回専用の新しいディレクトリを作る。ケースごとに別の `--run-dir` と `--work-dir` を使い、P90013 は模擬の `version.json` を `{"version":"1.2.3"}` で初期化する。障害を試すときは開始前に定義一式を複製し、複製だけを編集する。
- 以下のコマンド例では `cli` は `node src/cli.mjs` を指す。各操作で同じ run の `--run-dir` を指定し、回答には最新の `next.responseId` を使う。各呼び出しの終了コード、工程名、revision、結果を記録する。シェル呼び出しが変わっても使えるよう作業パスを控える。

### A. 利用者の判断を挟み、別の会話で親子プロセスを完了する

- [ ] `cli split-run start P90013-00001 --definition-root tests/processes/P90013 --work-dir WORK --run-dir RUNS` で親を開始。目的を回答し、子の Read を実行する。読み取った版数を基に Haiku が更新案と理由を作る。Review で利用者に版数、理由、選択肢を日本語で示し、`cli split-run next RUN_ID --run-dir RUNS --handoff FILE` で引き継ぎを保存して止まる。更新前の版数は 1.2.3。
- [ ] 新しい Claude Code の会話にこの節と引き継ぎファイルの絶対パスを渡す。会話履歴を引き継がず `cli split-run resume FILE` で同じ run と Review を復元し、利用者に判断を求める。利用者には初回に「再検討」と修正理由を伝えてもらう。理由を反映して別の版数を再提案し、再び回答を待つ。
- [ ] 最初の引き継ぎをもう一度読み、`handoff.stale` が true で最新の工程が表示されることを確認する。利用者が承認した場合だけ Write を実行。中止なら更新せず終了経路を確認し、承認経路は未実施と記録する。
- [ ] 承認時は親の Summarize で `next.inputs.results.Write.version`、実ファイル、承認された版数の一致を確認し、読み取った結果を使って報告する。`split-run history` で Propose の visit が 1、2、書き込み開始が 1 回、親への復帰と完了が記録されていれば合格。別会話への切り替えができなければ、そこまでの結果と再開方法を利用者に伝える。

### B. 途中回答を保持し、誤入力から復帰する

- [ ] `split-run start P90006-00000 --definition-root tests/processes/s5a/P90006 --inputs '{"label":"F2-19"}'` に作業先と保存先を付けて開始。子の Choose で試験用の不正値 `--partial --value '{"color":"azure"}'` を渡し、拒否後も revision と応答 ID が同じことを確認する。
- [ ] 利用者に色を尋ね、「青」の回答を受けたら `--partial` で色だけを送る。別の呼び出しで next を読み、残りの note を尋ねて回答する。履歴で元の「青」と正規化後の `blue`、note、同じ visit での完了、親への復帰を確認する。別の色なら実際の選択に合わせて照合する。

### C. 書き込み失敗後に二重実行を防げるか確認する

- [ ] [外部操作のテスト](tests/split.test.mjs) の障害の入れ方を参考に、子 P90013-00000 を直接 CLI で操作する。各ケースで承認を得てから Write に進む。失敗したら next で `reconcile_required` を確認し、同じ応答 ID で `split-run reconcile RUN_ID RESPONSE_ID --allow-handlers --run-dir RUNS` を実行する。履歴の照合結果、実行 ID、実ファイルを比較する。
- [ ] 現在と同じ 1.2.3 を提案。更新拒否後は `not-applied` で Write 待ちに戻り、版数は 1.2.3。ここで停止する。
- [ ] 1.2.4 を提案し、書き込み直前に一度だけ例外を起こす。未適用の確認後、新しい実行 ID で再試行し、1.2.4 に更新できること。
- [ ] 別の run で 1.2.4 への書き込み直後に例外を起こす。照合で `applied` となり、書き込み開始は 1 回のまま完了すること。
- [ ] 書き込み前に中断し、照合前に模擬ファイルを第三の版数 1.2.9 に変える。結果不明で待機を保ち、再実行が拒否され、1.2.9 が維持されること。

### 報告

各ケースの実測結果をこの節の下に追記してください。成功・失敗・未実施、利用者が実際に回答した箇所、run ID、履歴の根拠、作業ディレクトリを残します。失敗時は再現コマンド、期待値、実際の出力、停止位置を添え、Claude Code の操作上の問題か、定義か、CLI か、判断できる範囲を書いてください。既存の検証記録を保持し、今回の確認範囲は模擬データでの実行と結果報告までとします。

#### 実測結果: A（2027-01-02、Claude Code + Haiku 5.5、effort medium は利用者申告）

- 環境: macOS 27.0.1、Node v26.12.1、CLI 0.8.3、Git HEAD 661583e（`devel-tiga0102acj`）、未コミット変更あり（README.md、TODO.md、docs/process-file-format.md、src/cli.mjs、src/process-files.mjs、tests/processes/P90013/P90013-00000.mjs、tests/split.test.mjs）
- 作業先: `workplace/20270102/case-a/`（run ID `10248a7e-afca-452a-b2f8-6db83cc95a23`）
- 経過: 目的を Prepare で返す → 子の Read（版数 1.2.3）→ 初回案 1.2.4 → Review（利用者: 再検討）→ 再提案 1.2.5（修正理由: 気分次第）→ Review（利用者: 承認）→ Write（1.2.5）→ Summarize（`match: true`）→ finished
- 引き継ぎ: `handoff.json` を 1.2.4 の Review で保存。`resume` で復元すると Review が表示された（`stale: false`）。その後、2 回目の引き継ぎ `handoff2.json` を 1.2.5 の Review で保存した。run の進行後に最初の `handoff.json` を読むと `stale: true`、状態は `finished` だった。
- 履歴（`split-run history`）: Propose が visit 1、2、Write の `effect-started` は 1 回、Returned と完了を確認。
- **未確認**: 新しい Claude Code の会話での再開。今回の再開はすべて同じ会話内の CLI 操作。利用者の回答は同じ会話で受けた。
- B、C は未実施。

#### 実測結果: B（2027-01-02、Claude Code + Haiku 5.5、effort medium は利用者申告）

- 作業先: `workplace/20270102/case-b/`（run ID `74022a7e-1450-4cbf-8da0-022ec5f3000b`）
- 不正値: `--partial --value '{"color":"azure"}'` は `invalid output color` で拒否。終了コード 1。拒否後の revision 1、応答 ID `2572cd81-…` は変わらず。
- 部分回答: 利用者の「青」を `--partial --value '{"color":"青"}'` で送信し、終了コード 0。revision 2。応答 ID は `b3a77a11-…` に変わり、`partial` に `{"color":"blue"}` を保持。
- 残りの回答: 利用者の理由「空の色で好き。」を `note` として送信し、revision 3 で `finished`。
- 履歴: `partial-response`（raw `{"color":"青"}` → `blue`）、`completed`（同じ visit 1、raw に「青」と note）、`return` で親 `ChooseColor` に復帰、`ColorSelected` の後に完了。
- **補足**: 部分回答と残りの回答は、別々の CLI 呼び出しで行った。ただし残りの回答の前に `next` を独立した呼び出しで読んではいない。直前の部分回答の出力にある応答 ID を使った。
- C は未実施。

#### 実測結果: C1（2027-01-02、Claude Code + Haiku 5.5、effort medium は利用者申告）

- 作業先: `workplace/20270102/case-c1/`（run ID `40df7bdc-7f18-4920-bdfb-cbf1991fa85b`、子 P90013-00000 を直接操作）
- 経過: 1.2.3 を提案 → Review（利用者: 再検討、理由「趣味と違う」）→ 再提案 1.2.3 → Review（利用者: 承認）→ Write
- Write: `Expected a higher version` で拒否（終了コード 1）。`next` は `reconcile_required`（実行 ID `6126f5e3-…`）。版数ファイルは 1.2.3。
- reconcile: 終了コード 0。`not-applied` として Write 待ちに戻り、状態は `waiting`、revision 8、版数 1.2.3。ここで停止。
- 履歴: `effect-started` の後に `reconciled`。完了はしていない。
- 補足: 再提案は、利用者の「再検討」の理由を反映しつつ C1 の条件（現在と同じ版数）を保つため 1.2.3 とした。別の版数でもよいかは利用者に確認していない。
#### 実測結果: C2（2027-01-02、Claude Code + Haiku 5.5、effort medium は利用者申告）

- 作業先: `workplace/20270102/case-c2/`（run ID `3bd4fb44-fa2e-4c30-99e6-88a784ed4bf3`）。障害は作業用の定義の複製（`defs/P90013-00000.mjs`）にだけ入れた（`fault-once` ファイルがあると、書き込み直前に一度だけ例外）。
- 経過: 1.2.4 を提案 → Review（利用者: 承認）→ Write で `injected failure before write`（終了コード 1）。版数は 1.2.3、`fault-once` は消費済み。
- 照合: `next` は `reconcile_required`（実行 ID `c47f7834-…`）。reconcile は `not-applied` と判定し、Write 待ち（`waiting`、revision 6）に戻った。版数は 1.2.3。
- 再試行: 新しい応答 ID `6d22ed0a-…` で Write を実行（新しい実行 ID `c182747d-…`）。版数は 1.2.4 になり、`finished`（revision 8）。
- 履歴: `effect-started` は 2 回（実行 ID `c47f…` と `c182…`）。1 回目は `reconciled`、2 回目は `completed`。二重の書き込みは起きていない。
#### 実測結果: C3（2027-01-02、Claude Code + Haiku 5.5、effort medium は利用者申告）

- 作業先: `workplace/20270102/case-c3/`（run ID `bce5369e-6d20-4ebb-8660-d2d782c9642c`）。障害は定義の複製（`defs/P90013-00000.mjs`）にだけ入れた（`fault-after-write` ファイルがあると、版数の書き込み直後に一度だけ例外）。
- 経過: 1.2.4 を提案 → Review（利用者: 承認）→ Write（実行 ID `03bc8898-…`）。版数は 1.2.4 に書き込まれたが、直後に `injected failure after write`（終了コード 1）。
- 照合: `next` は `reconcile_required`。reconcile（同じ応答 ID `e6a94d30-…`）は `applied` と判定し、`finished`（revision 6）。版数は 1.2.4。
- 履歴: `effect-started` は 1 回（実行 ID `03bc8898-…`）、`reconciled` の後に `completed` と `Updated`、`Done`。書き込み開始は 1 回のまま完了。
- 補足: 最初の reconcile の試行では、誤って別の応答 ID を使わないよう、`write-resp.txt` の値を確認してから実行した。
#### 実測結果: C4（2027-01-02、Claude Code + Haiku 5.5、effort medium は利用者申告）

- 作業先: `workplace/20270102/case-c4/`（run ID `f5c5c831-c222-44fb-85d1-cb920364fbd1`）。障害は定義の複製（`defs/P90013-00000.mjs`）にだけ入れた（`fault-once` があると、書き込み前に一度だけ例外）。
- 経過: 1.2.4 を提案 → Review（利用者: 承認）→ Write（応答 ID `6c4c536d-…`、実行 ID `0e389930-…`）→ `injected failure before write`（終了コード 1）。版数は 1.2.3、`fault-once` は消費済み。
- 第三の版数: 照合の前に `version.json` を `1.2.9` に変更。
- 照合: `reconcile` は `External result is unknown at P90013-00000#Write`（終了コード 1）。状態は `reconcile_required`（revision 5）のまま、待機を保持。
- 再実行: 同じ応答 ID で `respond` を実行すると `Run split-run reconcile before retrying this operation`（終了コード 1）で拒否。版数は 1.2.9 のまま。
- **補足**: 再実行の拒否は、Write 内の「版数が変わった」検査ではなく、ランタイムが reconcile を要求する段階で起きた。Write の検査は動いていない。その検査は、`unknown` の後で reconcile が `applied`/`not-applied` に進む別の経路でのみ確かめられる。
- 以上で C1〜C4 を完了。

## Claude Code + Haiku 5.5 での動作確認（2027-01-02）

- 動作環境: macOS + Claude Code + Haiku 5.5（effort Medium。利用者の申告による）
- 確認範囲: 既存の `npm test`（66 件、すべて成功）に加え、CLI を直接操作して確認した。作業用の定義と実行記録は `workplace/20270102/` に置いた（gitignore 対象）。

### 試したこと

- User Task の停止と、別の呼び出しでの再開（`haiku-check`: 停止後に新しい呼び出しで回答して完了）
- 不正な回答（空文字、キーの誤り）、古い応答 ID の再利用、完了済みの応答への再回答（いずれも拒否され、正しい回答で進行）
- 分岐 `revise`（Propose に戻る）と `cancel`（Cancelled で終了）、承認（Service Task で外部副作用を実行して完了）（`P90013` の複製）
- 子プロセス（callActivity）の実行。子の User Task で表示ラベル「青」を `blue` に変換し、親へ戻って完了（`s5a` の `P90006`）
- 静的検査（`split-check`）: `P90013`、`s5a` ともに成功

### つまづき（修正後に再確認済み）

1. **anchor の説明が必要なことが分かりにくい。** → 修正済み。`missing anchor Begin (bpmn:SequenceFlow). Example: <!-- miku:anchor Begin -->` のように、種類と書き方が出るようになった。終了コードは 1。
2. **開始入力の指定方法。** → 修正済み。`--input` と書くと `Use --inputs JSON to pass starting values.` と案内が出る。
3. **`split-check` の表示と結果が一致しない。** → 修正済み。`.mmd` がないと `missing diagram; regenerate diagram with: node ... mermaid ...` と表示し、終了コードは 1。`mermaid` を実行すると `split-check` は 0 になる。
4. **パイプで終了コードが隠れる。** → 修正済み（文書化）。`docs/process-file-format.md` に `set -o pipefail` の案内を追加した。`pipefail` を設定すると、失敗時のパイプライン全体の終了コードは 1。
5. **reconcile が「適用済み」と判定する条件が甘い。** → 修正済み。`current === inputs.current` を先に判定し、`applied` は `current === proposed` かつ版数の検査を通る場合に限るようにした。再確認では、同じ 1.2.3 の提案で Write が拒否され、reconcile は `not-applied` として Write 待ちに戻り、`waiting` のままだった（`finished` にならない）。

### 修正後の確認

- `npm test`: 68 件、すべて成功（修正前は 66 件。修正に伴い 2 件を追加）
- 作業先: `workplace/20270102/p90013-recheck/`、`workplace/20270102/msg-recheck/`（gitignore 対象）

### 未確認

- Service Task の失敗と再試行の細部（タイムアウトなど）
- Service Task の `handlers` の戻り値を後続の工程で使う流れは、`P90013` の承認経路で一部のみ確認

## 記録の注意（2027-01-02）

- **case-a8 の 2 回目の版数**: 利用者は修正理由「天気が良かったから」だけを示した。再提案の版数 `1.2.5` は Haiku が選んだもので、利用者の判断ではない。版数も利用者が選ぶ運用にするなら、再提案の前に版数も確認する。
- **TODO.md の記録の崩れ（未修正）**: 「会話 2 の記録（case-a8）」付近に、「引き継ぎの stale」の重複行が 2 つあり、「会話 1 の記録（case-a6）」の見出しだけが残って本文が続いていない。別の会話が編集した内容のため、ここでは直していない。
- **case-a7 の合格の扱い**: 2 回目の理由と版数は Haiku が決めたもので、利用者が示したものではない。case-a7 の「合格条件を満たした」は、この点を踏まえて読むこと。
