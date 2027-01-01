import { execFileSync } from 'node:child_process';
import { writeFileSync, mkdirSync, mkdtempSync, copyFileSync, renameSync, rmSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const { version } = JSON.parse(readFileSync('package.json'));
mkdirSync('bundle', { recursive: true });
const temp = mkdtempSync(resolve('bundle/build-'));
try {
  mkdirSync(resolve(temp, 'docs'));
  for (const file of ['LICENSE', 'README.md', 'TODO.md', 'docs/runtime.md', 'docs/process-file-format.md', 'docs/migration.md', 'docs/miku-soft-reference.md']) {
    copyFileSync(file, resolve(temp, file));
  }
  const format = resolve(temp, 'docs/process-file-format.md');
  const content = readFileSync(format, 'utf8').replaceAll('](../tests/', '](https://github.com/igapyon/miku-bpmn/blob/v' + version + '/tests/');
  writeFileSync(format, content);
  copyFileSync('workplace/miku-bpmn/miku-bpmn.mjs', resolve(temp, 'miku-bpmn.mjs'));
  const actual = execFileSync(process.execPath, ['miku-bpmn.mjs', '--version'], { cwd: temp, encoding: 'utf8' });
  if (actual.trim() !== version) throw Error('CLI version mismatch');
  execFileSync('zip', ['-Xqr', 'runtime.zip', 'LICENSE', 'README.md', 'TODO.md', 'docs', 'miku-bpmn.mjs'], { cwd: temp });
  renameSync(resolve(temp, 'runtime.zip'), resolve('bundle', 'miku-bpmn-' + version + '.zip'));
} finally {
  rmSync(temp, { recursive: true, force: true });
}
