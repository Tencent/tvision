import { readFileSync, writeFileSync } from 'node:fs';
import semver from 'semver';

const manifests = [
  'packages/tvision-charts/package.json',
  'packages/tvision-charts-react/package.json',
  'packages/tvision-charts-vue-next/package.json',
  'packages/tvision-charts-component/package.json',
];

function syncVersions() {
  const args = process.argv.slice(2);
  const check = args.length === 1 && args[0] === '--check';
  if (args.length && !check) {
    throw new Error('用法：pnpm version:async [--check]');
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

  const range = `^${core.version}`;
  for (const { url, manifest } of dependents) {
    if (manifest.version === core.version && manifest.dependencies?.[core.name] === range) continue;

    if (check) {
      throw new Error(`${manifest.name} 的版本应为 ${core.version}，对 ${core.name} 的依赖应为 ${range}。请运行 pnpm version:async。`);
    }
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
