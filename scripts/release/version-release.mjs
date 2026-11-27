import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import semver from 'semver';

const root = fileURLToPath(new URL('../../', import.meta.url));
export const rootManifest = 'package.json';
export const packageManifests = ':(glob)packages/**/package.json';
const coreManifest = 'packages/tvision-charts/package.json';

export function git(...args) {
  return execFileSync('git', args, { cwd: root, encoding: 'utf8' });
}

export function gitPaths(...args) {
  return git(...args).split('\0').filter(Boolean);
}

export function readManifest(file, ref) {
  const content = ref ? git('show', `${ref}:${file}`) : readFileSync(resolve(root, file), 'utf8');
  return JSON.parse(content);
}

export function readRootVersion(ref) {
  const { version } = readManifest(rootManifest, ref);
  if (!semver.valid(version)) {
    throw new Error(`根目录 package.json 的 version 无效：${version}`);
  }
  return version;
}

export function syncVersions() {
  const version = readRootVersion();
  const files = new Set(gitPaths('ls-files', '-z', '--cached', '--others', '--exclude-standard', '--', packageManifests));
  const manifests = [...files]
    .filter(file => existsSync(resolve(root, file)))
    .map(file => ({ file, json: readManifest(file) }));
  const coreName = manifests.find(({ file }) => file === coreManifest)?.json.name;
  const updates = [];

  for (const manifest of manifests) {
    const { json } = manifest;
    const currentRange = coreName && json.dependencies?.[coreName];
    const updateRange = typeof currentRange === 'string'
      && !currentRange.startsWith('workspace:') && currentRange !== `^${version}`;
    if (json.version === version && !updateRange) continue;

    json.version = version;
    if (updateRange) json.dependencies[coreName] = `^${version}`;
    updates.push(manifest);
  }

  for (const { file, json } of updates) {
    writeFileSync(resolve(root, file), JSON.stringify(json, null, 2) + '\n');
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    if (process.argv.length !== 2) {
      throw new Error('用法：pnpm version:async');
    }
    syncVersions();
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
