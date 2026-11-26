import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import semver from 'semver';

const root = fileURLToPath(new URL('../', import.meta.url));
const isWindows = process.platform === 'win32';

// 发布顺序：原生核心包优先，其余包依赖其已可从 registry 获取后再发布
const RELEASE_ORDER = [
  { file: 'packages/tvision-t1/package.json', dir: 'packages/tvision-t1', core: true },
  { file: 'packages/tvision-t1-react/package.json', dir: 'packages/tvision-t1-react' },
  { file: 'packages/tvision-t1-vue-next/package.json', dir: 'packages/tvision-t1-vue-next' },
  { file: 'packages/tvision-t1-component/package.json', dir: 'packages/tvision-t1-component' },
];

const options = parseArgs(process.argv.slice(2));

function parseArgs(args) {
  const result = { dryRun: false, tag: 'latest', registry: undefined };
  for (let i = 0; i < args.length; i += 1) {
    const arg = args[i];
    if (arg === '--dry-run') result.dryRun = true;
    else if (arg === '--tag') result.tag = args[i += 1];
    else if (arg === '--registry') result.registry = args[i += 1];
    else throw new Error(`未知参数：${arg}\n用法：pnpm publish:release [--dry-run] [--tag <dist-tag>] [--registry <url>]`);
  }
  return result;
}

function run(command, args, { cwd = root, capture = true } = {}) {
  return execFileSync(command, args, {
    cwd,
    encoding: 'utf8',
    shell: isWindows,
    stdio: capture ? ['ignore', 'pipe', 'pipe'] : 'inherit',
  });
}

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

function registryArgs() {
  return options.registry ? ['--registry', options.registry] : [];
}

/** 读取并校验四个包的版本一致性 */
function loadPackages() {
  const packages = RELEASE_ORDER.map(({ file, dir, core }) => {
    const manifest = JSON.parse(readFileSync(new URL(`../${file}`, import.meta.url), 'utf8'));
    return { ...manifest, dir, core };
  });
  const core = packages.find(pkg => pkg.core);
  const version = core.version;
  if (!semver.valid(version)) throw new Error(`核心包版本无效：${version}`);

  const mismatched = packages.filter(pkg => pkg.version !== version);
  if (mismatched.length) {
    const detail = mismatched.map(pkg => `  ${pkg.name}: ${pkg.version}`).join('\n');
    throw new Error(`四个包版本不一致（核心包 ${core.name}@${version}）：\n${detail}\n请先执行 pnpm version:release <版本>。`);
  }

  const badRange = packages.filter(pkg => !pkg.core && pkg.dependencies?.[core.name] !== `^${version}`);
  if (badRange.length) {
    const detail = badRange.map(pkg => `  ${pkg.name}: ${pkg.dependencies?.[core.name] ?? '(未声明)'}`).join('\n');
    throw new Error(`以下包对 ${core.name} 的依赖范围不是 ^${version}：\n${detail}\n请先执行 pnpm version:release <版本>。`);
  }
  return { packages, core, version };
}

/** 发布前检查：工作区干净、产物存在、版本未被占用 */
function preflight(packages, version) {
  const dirty = run('git', ['status', '--porcelain']).trim();
  if (dirty) throw new Error('请先提交工作区改动，再执行发布。');

  for (const pkg of packages) {
    const cwd = fileURLToPath(new URL(`../${pkg.dir}`, import.meta.url));
    const [archive] = JSON.parse(run('npm', ['pack', '--dry-run', '--json'], { cwd }));
    const files = new Set(archive.files.filter(file => file.size > 0).map(file => file.path));
    const entries = [pkg.main, pkg.module, pkg.types].filter(Boolean);
    if (pkg.core) entries.push('dist/umd/index.js', 'dist/types/export/options.d.ts');

    const missing = entries.filter(entry => !files.has(entry.replace(/^\.\//, '')));
    if (missing.length) {
      throw new Error(`${pkg.name} 的 npm 包缺少入口：${missing.join(', ')}。请先执行 pnpm build。`);
    }
  }

  const tagName = `v${version}`;
  if (!run('git', ['tag', '--list', tagName]).trim()) {
    throw new Error(`未找到 Git 标签 ${tagName}，请先执行 pnpm version:release <版本>。`);
  }

  const published = packages.filter(pkg => isPublished(pkg.name, version));
  if (published.length) {
    throw new Error(`以下版本已存在于 registry，请提升版本号：\n${published.map(pkg => `  ${pkg.name}@${version}`).join('\n')}`);
  }
  return tagName;
}

function isPublished(name, version) {
  try {
    const out = run('npm', ['view', `${name}@${version}`, 'version', ...registryArgs()]).trim();
    return out === version;
  } catch {
    return false; // view 失败通常代表不存在
  }
}

/** 等待核心包版本可从 registry 查询（npm 传播有延迟） */
async function waitForCore(name, version, timeoutMs = 180_000, intervalMs = 5_000) {
  const started = Date.now();
  let attempt = 0;
  while (Date.now() - started < timeoutMs) {
    attempt += 1;
    if (isPublished(name, version)) {
      console.log(`  ✓ ${name}@${version} 已可从 registry 查询（第 ${attempt} 次探测）`);
      return;
    }
    console.log(`  … 等待 ${name}@${version} 在 registry 生效（第 ${attempt} 次探测）`);
    await sleep(intervalMs);
  }
  throw new Error(`${name}@${version} 在 ${timeoutMs / 1000}s 内仍未可从 registry 查询，已中止后续发布。`);
}

async function publish() {
  const { packages, core, version } = loadPackages();
  const tagName = preflight(packages, version);

  console.log(`发布版本 ${version}（${tagName}），顺序：${packages.map(pkg => pkg.name).join(' → ')}`);
  if (options.dryRun) {
    console.log('--dry-run：仅校验，不执行发布。');
    return;
  }

  for (const pkg of packages) {
    console.log(`\n[${pkg.name}] 发布中…`);
    run('npm', ['publish', '--tag', options.tag, '--access', 'public', '--no-git-checks', ...registryArgs()], {
      cwd: fileURLToPath(new URL(`../${pkg.dir}`, import.meta.url)),
      capture: false,
    });
    console.log(`  ✓ ${pkg.name}@${version} 已提交发布`);
    if (pkg.core) await waitForCore(core.name, version);
  }

  const missing = packages.filter(pkg => !isPublished(pkg.name, version));
  if (missing.length) {
    throw new Error(`发布后校验失败，以下包未能从 registry 查询到 ${version}：\n${missing.map(pkg => `  ${pkg.name}`).join('\n')}`);
  }
  console.log(`\n全部完成：${packages.map(pkg => `${pkg.name}@${version}`).join(', ')}`);
}

try {
  await publish();
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
