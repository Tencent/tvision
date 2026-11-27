/**
 * 用法
 * - 本地在修改根目录 package.json 后运行 pnpm version:check。
 * - GitHub Actions 运行 pnpm version:check --ci HEAD^1，以 PR 合并提交的第一父提交为基准。
 *
 * 注意事项
 * - 根清单有变更时才校验。变更的子包版本必须与根版本一致。
 * - 本地在 release/ 分支校验通过后会同步子包清单，结果写入工作区，需自行暂存并提交。
 * - CI 仅读取已提交的清单，根据 GITHUB_HEAD_REF 识别 release PR，并检查其所有子包版本。
 */

import {
  git,
  gitPaths,
  packageManifests,
  readManifest,
  readRootVersion,
  rootManifest,
  syncVersions,
} from './version-release.mjs';

function checkVersions(base) {
  const ref = base ? 'HEAD' : undefined;
  const pathspecs = [`:(top,literal)${rootManifest}`, packageManifests];
  const revisions = base ? [base, ref] : ['HEAD'];
  const changed = new Set(gitPaths(
    'diff', '--name-only', '--no-renames', '--diff-filter=ACMT', '-z', ...revisions, '--', ...pathspecs,
  ));
  if (!base) {
    for (const file of gitPaths('ls-files', '--others', '--exclude-standard', '-z', '--', ...pathspecs)) {
      changed.add(file);
    }
  }
  if (!changed.delete(rootManifest)) return;

  const branch = base ? process.env.GITHUB_HEAD_REF : git('branch', '--show-current').trim();
  const isRelease = branch?.startsWith('release/');
  const files = base && isRelease
    ? gitPaths('ls-tree', '-r', '--name-only', '-z', ref, '--', 'packages/')
      .filter(file => /^packages\/.+\/package\.json$/.test(file))
    : changed;
  const version = readRootVersion(ref);
  const mismatches = [];
  for (const file of files) {
    const { version: packageVersion } = readManifest(file, ref);
    if (packageVersion !== version) {
      mismatches.push(`${file} 的 version 为 ${packageVersion}`);
    }
  }
  if (mismatches.length) {
    const hint = base && isRelease ? '\n请在本地运行 pnpm version:async 并提交同步结果。' : '';
    throw new Error(`子包版本必须与根目录 package.json 的 ${version} 一致：\n${mismatches.join('\n')}${hint}`);
  }

  if (!base && isRelease) {
    syncVersions();
  }
}

try {
  const args = process.argv.slice(2);
  if (args.length === 0) {
    checkVersions();
  } else if (args.length === 2 && args[0] === '--ci' && args[1] && !args[1].startsWith('-')) {
    checkVersions(args[1]);
  } else {
    throw new Error('用法：pnpm version:check 或 pnpm version:check --ci <base>');
  }
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
