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
