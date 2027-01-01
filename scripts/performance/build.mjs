import { execFileSync } from 'node:child_process';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'vite';

const folder = path.dirname(fileURLToPath(import.meta.url));

async function bundle(source, output) {
  const buildResult = await build({
    configFile: false, root: folder, publicDir: false,
    resolve: { alias: { src: path.resolve(source, 'packages/tvision-charts/src') } },
    build: { outDir: output, reportCompressedSize: false, chunkSizeWarningLimit: 2_000 },
    logLevel: 'error',
  });
  const outputs = Array.isArray(buildResult) ? buildResult : [buildResult];
  const assets = new Set(['index.html', ...outputs.flatMap(item => item.output.map(asset => asset.fileName))]);
  return { source, output, assets };
}

export async function identicalAssets({ baseline, current }) {
  if (!baseline || baseline.assets.size !== current.assets.size) return false;
  for (const name of current.assets) {
    if (!baseline.assets.has(name)) return false;
    const [a, b] = await Promise.all([baseline, current].map(bundle => readFile(path.join(bundle.output, name))));
    if (!a.equals(b)) return false;
  }
  return true;
}

// Export only chart sources. Never switch branches or overwrite tracked files.
function developSource(root, temp) {
  const git = (...args) => execFileSync('git', args, { cwd: root, encoding: 'utf8' });
  git('fetch', '--no-tags', 'origin', 'refs/heads/develop:refs/remotes/origin/develop');
  const sha = git('rev-parse', 'refs/remotes/origin/develop').trim();
  console.log('Baseline origin/develop', sha);
  const archive = path.join(temp, 'develop.tar');
  git('archive', '--output', archive, sha, 'packages/tvision-charts/src');
  execFileSync('tar', ['-xf', archive, '-C', temp]);
  return temp;
}

// Keep both versions alive for the entire run, including retries.
export async function withBundles(base, root, run, compile = bundle) {
  // Local baseline imports resolve dependencies from the repository's node_modules.
  const parent = base === null ? path.join(root, 'benchmark-results') : os.tmpdir();
  const temp = await mkdtemp(path.join(parent, 'tvision-render-perf-'));
  try {
    if (base === null) base = developSource(root, temp);
    const baseline = base ? await compile(base, path.join(temp, 'base')) : undefined;
    const current = await compile(root, path.join(temp, 'current'));
    await run({ baseline, current });
  } finally {
    await rm(temp, { recursive: true, force: true });
  }
}
