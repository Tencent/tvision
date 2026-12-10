import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { transform as swcTransform } from '@swc/core';
import { transform as esbuildTransform } from 'esbuild';

async function minifyBundle(format, file) {
  const code = await readFile(file, 'utf8');
  let sourceMap;

  try {
    sourceMap = await readFile(`${file}.map`, 'utf8');
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
  }

  const filename = path.basename(file);
  const transformed = await swcTransform(code, {
    filename,
    module: format === 'esm' ? { type: 'es6' } : undefined,
    jsc: {
      target: 'es5',
      parser: {
        syntax: 'ecmascript',
      },
    },
  });
  const result = await esbuildTransform(transformed.code, {
    minify: true,
    target: 'es5',
    legalComments: 'none',
    sourcefile: filename,
    sourcemap: Boolean(sourceMap),
  });

  await writeFile(file, result.code);
  if (result.map) {
    await writeFile(`${file}.map`, result.map);
  }
}

/**
 * 等所有 tsdown 配置构建完成后，再统一做 SWC 降级和 esbuild 压缩。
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
