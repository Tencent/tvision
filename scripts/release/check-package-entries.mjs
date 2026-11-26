import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

export const RELEASE_ORDER = [
  { file: 'packages/tvision-t1/package.json', dir: 'packages/tvision-t1', core: true },
  { file: 'packages/tvision-t1-react/package.json', dir: 'packages/tvision-t1-react' },
  { file: 'packages/tvision-t1-vue-next/package.json', dir: 'packages/tvision-t1-vue-next' },
  { file: 'packages/tvision-t1-component/package.json', dir: 'packages/tvision-t1-component' },
];

export function checkPackageEntries(packages, destination) {
  for (const pkg of packages) {
    const cwd = fileURLToPath(new URL(`../../${pkg.dir}`, import.meta.url));
    const packArgs = destination ? ['--pack-destination', destination] : ['--dry-run'];
    const [archive] = JSON.parse(execFileSync('npm', ['pack', '--json', ...packArgs], {
      cwd,
      encoding: 'utf8',
      shell: process.platform === 'win32',
    }));
    const files = new Set(archive.files.filter(file => file.size > 0).map(file => file.path));
    const entries = [pkg.main, pkg.module, pkg.types].filter(Boolean);
    if (pkg.core) entries.push('dist/umd/index.js', 'dist/types/export/options.d.ts');

    const missing = entries.filter(entry => !files.has(entry.replace(/^\.\//, '')));
    if (missing.length) {
      throw new Error(`${pkg.name} 的 npm 包缺少入口：${missing.join(', ')}。请先执行 pnpm build。`);
    }
    console.log(`已验证 ${pkg.name} 的打包入口`);
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const packages = RELEASE_ORDER.map(({ file, ...pkg }) => ({
    ...JSON.parse(readFileSync(new URL(`../../${file}`, import.meta.url), 'utf8')),
    ...pkg,
  }));
  const [name, ...extra] = process.argv.slice(2);
  const selected = name ? packages.filter(pkg => pkg.name === name) : packages;
  if (!selected.length || extra.length) {
    throw new Error('用法：node scripts/release/check-package-entries.mjs [包名]，包名必须是四个发布包之一。');
  }
  const destination = mkdtempSync(join(tmpdir(), 'tvision-pack-'));
  try {
    checkPackageEntries(selected, destination);
  } finally {
    rmSync(destination, { recursive: true, force: true });
  }
}
