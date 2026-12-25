/**
 * 用法
 * - 本地运行 pnpm version:check，校验工作区中的版本。
 * - GitHub Actions 运行 pnpm version:check --ci，校验 HEAD 中已提交的版本。
 *
 * 注意事项
 * - 先检查四个发布包的版本是否与根版本完全一致，再验证根清单和各子包的 SemVer。
 * - 校验仅读取清单。需要同步时运行 pnpm version:async。
 */

import { readVersionManifests, validateVersions } from './version-manifests.mjs';

function checkVersions(committed) {
  const { rootManifest, packages } = readVersionManifests({ committed });
  const version = rootManifest.json.version;
  const mismatches = packages.filter(({ json }) => json.version !== version);
  if (mismatches.length) {
    const details = mismatches.map(({ file, json }) => `${file} 的 version 为 ${json.version}`).join('\n');
    throw new Error(`子包版本必须与根目录 package.json 的 ${version} 一致：\n${details}\n请运行 pnpm version:async 同步。`);
  }
  validateVersions([rootManifest, ...packages]);
}

try {
  const args = process.argv.slice(2);
  const committed = args.length === 1 && args[0] === '--ci';
  if (args.length && !committed) {
    throw new Error('用法：pnpm version:check [--ci]');
  }
  checkVersions(committed);
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
