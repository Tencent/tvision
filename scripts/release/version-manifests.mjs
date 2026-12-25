import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import semver from 'semver';

const root = fileURLToPath(new URL('../../', import.meta.url));

const releasePackages = [
  'tvision-charts',
  'tvision-charts-vue-next',
  'tvision-charts-react',
  'tvision-charts-component',
];

function readManifest(file, committed) {
  const path = resolve(root, file);
  const source = committed
    ? execFileSync('git', ['show', `HEAD:${file}`], { cwd: root, encoding: 'utf8' })
    : readFileSync(path, 'utf8');
  return { file, path, source, json: JSON.parse(source) };
}

export function readVersionManifests({ committed = false } = {}) {
  return {
    rootManifest: readManifest('package.json', committed),
    packages: releasePackages.map(name => readManifest(`packages/${name}/package.json`, committed)),
  };
}

export function validateVersions(manifests) {
  const invalid = manifests.filter(({ json }) => !semver.valid(json.version));
  if (invalid.length) {
    const details = invalid.map(({ file, json }) => `${file} 的 version 为 ${json.version}`).join('\n');
    throw new Error(`以下版本不符合 SemVer：\n${details}`);
  }
}

export function writeVersionManifests(manifests, updates) {
  for (const { file, path, source } of manifests) {
    if (readFileSync(path, 'utf8') !== source) {
      throw new Error(`${file} 在同步期间发生变更，请重新运行 pnpm version:async。`);
    }
  }
  for (const { path, json } of updates) {
    writeFileSync(path, JSON.stringify(json, null, 2) + '\n');
  }
}
