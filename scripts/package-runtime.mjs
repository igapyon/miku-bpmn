import { execFileSync } from 'node:child_process';
import { existsSync, writeFileSync, mkdirSync, mkdtempSync, copyFileSync, renameSync, rmSync, readFileSync } from 'node:fs';
import { dirname, posix, resolve } from 'node:path';

const { version } = JSON.parse(readFileSync('package.json'));
mkdirSync('bundle', { recursive: true });
const temp = mkdtempSync(resolve('bundle/build-'));
try {
  mkdirSync(resolve(temp, 'docs'));
  const files = ['LICENSE', 'README.md', 'docs/runtime.md', 'docs/process-file-format.md', 'docs/migration.md', 'docs/miku-soft-reference.md'];
  for (const file of files) {
    if (!file.endsWith('.md')) {
      copyFileSync(file, resolve(temp, file));
      continue;
    }
    // Links to files outside the ZIP point to the same version on GitHub.
    const content = readFileSync(file, 'utf8').replace(/\]\((?![a-z]+:|#)([^)#\s]+)(#[^)\s]*)?\)/g, (link, target, anchor = '') => {
      const path = posix.join(dirname(file), target);
      if (files.includes(path)) return link;
      if (!existsSync(path)) throw Error(file + ': missing link target ' + target);
      return '](https://github.com/igapyon/miku-bpmn/blob/v' + version + '/' + path + anchor + ')';
    });
    writeFileSync(resolve(temp, file), content);
  }
  copyFileSync('workplace/miku-bpmn/miku-bpmn.mjs', resolve(temp, 'miku-bpmn.mjs'));
  const actual = execFileSync(process.execPath, ['miku-bpmn.mjs', '--version'], { cwd: temp, encoding: 'utf8' });
  if (actual.trim() !== version) throw Error('CLI version mismatch');
  execFileSync('zip', ['-Xqr', 'runtime.zip', 'LICENSE', 'README.md', 'docs', 'miku-bpmn.mjs'], { cwd: temp });
  renameSync(resolve(temp, 'runtime.zip'), resolve('bundle', 'miku-bpmn-' + version + '.zip'));
} finally {
  rmSync(temp, { recursive: true, force: true });
}
