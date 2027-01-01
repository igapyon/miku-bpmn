# miku-bpmn

Node.js 22 以上で BPMN の実行を開始し、人やエージェントの回答を待って再開する CLI です。配布物 miku-bpmn-0.8.0.zip を展開し、展開先で実行します。依存パッケージは CLI に含まれます。

```sh
node miku-bpmn.mjs --version
node miku-bpmn.mjs --help
node miku-bpmn.mjs split-run start /path/to/Process.bpmn --run-dir ./runs --work-dir .
```

[公開仕様](docs/runtime.md) と [定義形式](docs/process-file-format.md) を参照してください。定義は利用側が管理します。

## 開発

npm ci --ignore-scripts で準備し、npm test で検証します。npm run build:bundle:zip で bundle/ に配布物を生成します。版は package.json で管理します。タグ v<version> の push で同じ ZIP を GitHub Release に添付します。
workplace/ は .gitkeep を除き作業用です。.codex/skills/、.DS_Store、node_modules/、bundle/ は管理対象外です。

[分離計画](docs/migration.md) · [開発規約](docs/miku-soft-reference.md) · [残項目](TODO.md)
