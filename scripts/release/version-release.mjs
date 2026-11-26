import { readFileSync, writeFileSync } from 'node:fs';
import semver from 'semver';
import { RELEASE_ORDER } from './check-package-entries.mjs';

function syncVersions() {
  if (process.argv.length !== 2) {
    throw new Error('用法：先更新 tvision-t1/package.json 的 version，再运行 pnpm version:release。');
  }

  const packages = RELEASE_ORDER.map(({ file, core }) => {
    const url = new URL(`../../${file}`, import.meta.url);
    return { url, core, manifest: JSON.parse(readFileSync(url, 'utf8')) };
  });
  const { manifest: source } = packages.find(pkg => pkg.core);
  if (!semver.valid(source.version)) {
    throw new Error(`${source.name} 的版本无效：${source.version}`);
  }

  const dependents = packages.filter(pkg => !pkg.core);
  for (const { manifest } of dependents) {
    if (!semver.valid(manifest.version)) {
      throw new Error(`${manifest.name} 的版本无效：${manifest.version}`);
    }
    if (semver.gt(manifest.version, source.version)) {
      throw new Error(`${manifest.name}@${manifest.version} 高于 ${source.name}@${source.version}`);
    }
  }

  const range = `^${source.version}`;
  for (const { url, manifest } of dependents) {
    if (manifest.version === source.version && manifest.dependencies?.[source.name] === range) continue;

    manifest.version = source.version;
    manifest.dependencies = { ...manifest.dependencies, [source.name]: range };
    writeFileSync(url, JSON.stringify(manifest, null, 2) + '\n');
  }
}

try {
  syncVersions();
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
