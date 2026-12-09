import { execFileSync } from 'node:child_process';
import { readFile, writeFile } from 'node:fs/promises';
import prettier from 'prettier';

const write = process.argv.includes('--write');
const base = process.env.GITHUB_BASE_REF ? `origin/${process.env.GITHUB_BASE_REF}` : 'origin/main';
const changed = new Set(
  execFileSync('git', ['diff', '--name-only', '--diff-filter=ACMR', base], { encoding: 'utf8' })
    .split(/\r?\n/)
    .filter(Boolean)
);

for (const line of execFileSync('git', ['status', '--porcelain', '--untracked-files=all'], {
  encoding: 'utf8'
}).split(/\r?\n/)) {
  if (!line) continue;
  changed.add(line.slice(3).split(' -> ').pop());
}

const failures = [];
for (const file of changed) {
  const info = await prettier.getFileInfo(file, { ignorePath: '.prettierignore' });
  if (info.ignored || !info.inferredParser) continue;
  const source = await readFile(file, 'utf8');
  const options = await prettier.resolveConfig(file);
  if (write) {
    const formatted = await prettier.format(source, { ...options, filepath: file });
    await writeFile(file, formatted);
  } else if (!(await prettier.check(source, { ...options, filepath: file }))) {
    failures.push(file);
  }
}

if (write) {
  console.log('Formatted changed files.');
} else if (failures.length) {
  console.error(`Prettier check failed for:\n${failures.map((file) => `  ${file}`).join('\n')}`);
  process.exitCode = 1;
} else {
  console.log('All changed files are formatted.');
}
