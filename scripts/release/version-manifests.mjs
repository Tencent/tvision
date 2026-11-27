import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import semver from 'semver';

const root = fileURLToPath(new URL('../../', import.meta.url));

function git(...args) {
  return execFileSync('git', args, { cwd: root, encoding: 'utf8' });
}

function readManifest(file, committed) {
  const path = resolve(root, file);
  const source = committed ? git('show', `HEAD:${file}`) : readFileSync(path, 'utf8');
  return { file, path, source, json: JSON.parse(source) };
}

export function readVersionManifests({ committed = false } = {}) {
  const paths = committed
    ? git('ls-tree', '-r', '--name-only', '-z', 'HEAD', '--', 'packages/')
      .split('\0').filter(file => file.endsWith('/package.json'))
    : git('ls-files', '-z', '--cached', '--others', '--exclude-standard', '--', ':(glob)packages/**/package.json')
      .split('\0').filter(file => file && existsSync(resolve(root, file)));
  return {
    rootManifest: readManifest('package.json', committed),
    packages: [...new Set(paths)].map(file => readManifest(file, committed)),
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
