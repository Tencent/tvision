import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import semver from 'semver';

const root = fileURLToPath(new URL('../', import.meta.url));
const manifests = [
  'packages/tvision-t1/package.json',
  'packages/tvision-t1-react/package.json',
  'packages/tvision-t1-vue-next/package.json',
  'packages/tvision-t1-component/package.json',
];
const lockfile = 'pnpm-lock.yaml';
const lockfileUrl = new URL('../' + lockfile, import.meta.url);
const releaseTypes = ['patch', 'minor', 'major'];

function run(command, args, capture = false) {
  return execFileSync(command, args, { cwd: root, encoding: 'utf8', stdio: capture ? ['ignore', 'pipe', 'inherit'] : 'inherit' });
}

function releaseVersion(args) {
  if (args.length !== 1) {
    throw new Error('用法：pnpm version:release <patch|minor|major|版本号>');
  }
  if (run('git', ['status', '--porcelain'], true).trim()) {
    throw new Error('请先提交工作区改动或执行 git stash，再更新版本。');
  }
  if (!run('git', ['branch', '--show-current'], true).trim()) {
    throw new Error('请在分支上执行版本更新。');
  }

  const original = new Map(manifests.map(file => [file, readFileSync(new URL('../' + file, import.meta.url), 'utf8')]));
  const originalLockfile = existsSync(lockfileUrl) ? readFileSync(lockfileUrl) : undefined;
  const packages = manifests.map(file => JSON.parse(original.get(file)));
  const current = packages[0].version;
  const coreName = packages[0].name;
  if (!semver.valid(current) || packages.some(pkg => pkg.version !== current)
      || packages.slice(1).some(pkg => pkg.dependencies?.[coreName] !== `^${current}`)) {
    throw new Error('四个包的版本或核心包依赖范围不一致，请先核对。');
  }

  const [requested] = args;
  const next = releaseTypes.includes(requested) ? semver.inc(current, requested) : semver.valid(requested);
  if (!next || !semver.gt(next, current)) {
    throw new Error(`需要指定高于 ${current} 的有效版本。`);
  }
  const tag = `v${next}`;
  if (run('git', ['tag', '--list', tag], true).trim()) {
    throw new Error(`Git 标签 ${tag} 已存在。`);
  }

  try {
    for (const [index, file] of manifests.entries()) {
      const pkg = packages[index];
      pkg.version = next;
      if (index > 0) pkg.dependencies[coreName] = `^${next}`;
      writeFileSync(new URL('../' + file, import.meta.url), JSON.stringify(pkg, null, 2) + '\n');
    }
    run('pnpm', ['install', '--lockfile-only', '--ignore-scripts']);
  } catch (error) {
    for (const [file, content] of original) {
      writeFileSync(new URL('../' + file, import.meta.url), content);
    }
    if (originalLockfile === undefined) rmSync(lockfileUrl, { force: true });
    else writeFileSync(lockfileUrl, originalLockfile);
    throw error;
  }
  const message = `chore(release): publish ${tag}`;
  run('git', ['add', '--', ...manifests, lockfile]);
  run('git', ['commit', '-m', message, '--', ...manifests, lockfile]);
  run('git', ['tag', '-a', tag, '-m', message]);
}

try {
  releaseVersion(process.argv.slice(2));
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
