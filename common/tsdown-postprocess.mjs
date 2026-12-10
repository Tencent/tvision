import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { transform } from '@swc/core';

async function minifyBundle(format, file) {
  const code = await readFile(file, 'utf8');
  let sourceMap;

  try {
    sourceMap = await readFile(`${file}.map`, 'utf8');
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
  }

  const result = await transform(code, {
    filename: path.basename(file),
    sourceMaps: Boolean(sourceMap),
    inputSourceMap: sourceMap,
    module: format === 'esm' ? { type: 'es6' } : undefined,
    jsc: {
      target: 'es5',
      parser: {
        syntax: 'ecmascript',
      },
    },
    minify: true,
  });

  await writeFile(file, result.code);
  if (result.map) {
    await writeFile(`${file}.map`, result.map);
  }
}

/**
 * 等所有 tsdown 配置构建完成后，再统一做 SWC 降级和压缩。
 * 这样各包 build 脚本只需要执行 tsdown。
 */
export function addPostprocess(configs, bundles) {
  let completed = 0;
  const postprocess = async () => {
    completed += 1;
    if (completed < configs.length) return;
    await Promise.all(bundles.map(([format, file]) => minifyBundle(format, file)));
  };

  for (const config of configs) {
    config.hooks = {
      ...config.hooks,
      'build:done': postprocess,
    };
  }

  return configs;
}
