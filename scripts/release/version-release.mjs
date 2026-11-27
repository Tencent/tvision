import { readFileSync, writeFileSync } from 'node:fs';
import semver from 'semver';

const manifests = [
  'packages/tvision-charts/package.json',
  'packages/tvision-charts-react/package.json',
  'packages/tvision-charts-vue-next/package.json',
  'packages/tvision-charts-component/package.json',
];

function syncVersions() {
  if (process.argv.length !== 2) {
    throw new Error('用法：先更新 tvision-charts/package.json 的 version，再运行 pnpm version:async。');
  }

  const [source, ...dependents] = manifests.map(file => {
    const url = new URL(`../../${file}`, import.meta.url);
    return { url, manifest: JSON.parse(readFileSync(url, 'utf8')) };
  });
  const { manifest: core } = source;
  if (!semver.valid(core.version)) {
    throw new Error(`${core.name} 的版本无效：${core.version}`);
  }

  for (const { manifest } of dependents) {
    if (!semver.valid(manifest.version)) {
      throw new Error(`${manifest.name} 的版本无效：${manifest.version}`);
    }
    if (semver.gt(manifest.version, core.version)) {
      throw new Error(`${manifest.name}@${manifest.version} 高于 ${core.name}@${core.version}`);
    }
  }

  for (const { url, manifest } of dependents) {
    const currentRange = manifest.dependencies?.[core.name];
    const range = currentRange?.startsWith('workspace:') ? currentRange : `^${core.version}`;
    if (manifest.version === core.version && currentRange === range) continue;

    manifest.version = core.version;
    manifest.dependencies = { ...manifest.dependencies, [core.name]: range };
    writeFileSync(url, JSON.stringify(manifest, null, 2) + '\n');
  }
}

try {
  syncVersions();
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
