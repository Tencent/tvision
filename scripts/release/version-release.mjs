/**
 * 用法
 * - 修改根目录 package.json 的 version，再运行 pnpm version:async。
 * - 核对预览的包名和目标版本，输入 y 确认同步。传入 -y 可跳过交互确认。
 *
 * 注意事项
 * - 同步前验证根版本及四个发布包版本的 SemVer，并检查目标版本是否会降级。
 * - 保留 workspace: 依赖声明，将现有的普通 tvision-charts 依赖范围更新为 ^<根版本>。
 * - 同步结果写入工作区，需自行暂存并提交。若依赖声明有变更，同时更新锁文件。
 */

import { createInterface } from 'node:readline';
import { pathToFileURL } from 'node:url';
import semver from 'semver';
import { readVersionManifests, validateVersions, writeVersionManifests } from './version-manifests.mjs';

async function confirmSync() {
  const input = createInterface({ input: process.stdin });
  process.stdout.write('确认同步？ [y/N] ');
  try {
    for await (const answer of input) {
      return answer.trim().toLowerCase() === 'y';
    }
    return false;
  } finally {
    input.close();
  }
}

export async function syncVersions({ assumeYes = false } = {}) {
  const { rootManifest, packages } = readVersionManifests();
  const manifests = [rootManifest, ...packages];
  validateVersions(manifests);

  const version = rootManifest.json.version;
  const downgrades = packages.filter(({ json }) => semver.gt(json.version, version));
  if (downgrades.length) {
    const details = downgrades.map(({ json }) => `${json.name}@${json.version}`).join('\n');
    throw new Error(`根版本 ${version} 低于以下子包的当前版本：\n${details}`);
  }

  const coreName = packages.find(({ file }) => file === 'packages/tvision-charts/package.json')?.json.name;
  const updates = [];
  for (const manifest of packages) {
    const { json } = manifest;
    const currentRange = coreName && json.dependencies?.[coreName];
    const range = `^${version}`;
    const updateRange = typeof currentRange === 'string'
      && !currentRange.startsWith('workspace:') && currentRange !== range;
    if (json.version === version && !updateRange) continue;

    const updated = { ...json, version };
    if (updateRange) updated.dependencies = { ...json.dependencies, [coreName]: range };
    updates.push({ ...manifest, json: updated });
  }

  console.log('预期版本');
  for (const { json } of packages) {
    console.log(`${json.name}@${version}`);
  }
  if (!updates.length) {
    console.log('四个发布包已同步。');
    return;
  }
  if (!assumeYes && !(await confirmSync())) {
    console.log('已取消同步。');
    return;
  }
  writeVersionManifests(manifests, updates);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    const args = process.argv.slice(2);
    const assumeYes = args.length === 1 && args[0] === '-y';
    if (args.length && !assumeYes) {
      throw new Error('用法：pnpm version:async [-y]');
    }
    await syncVersions({ assumeYes });
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
