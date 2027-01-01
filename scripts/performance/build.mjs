import { mkdtemp, rm } from 'node:fs/promises';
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

// Keep both versions alive for the entire run, including retries.
export async function withBundles(base, root, run, compile = bundle) {
  const temp = await mkdtemp(path.join(os.tmpdir(), 'tvision-render-perf-'));
  try {
    const baseline = base ? await compile(base, path.join(temp, 'base')) : undefined;
    const current = await compile(root, path.join(temp, 'current'));
    await run({ baseline, current });
  } finally {
    await rm(temp, { recursive: true, force: true });
  }
}
