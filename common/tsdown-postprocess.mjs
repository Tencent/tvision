import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { transform } from '@swc/core';
import { minify } from 'terser';

async function minifyBundle(format, file) {
  const code = await readFile(file, 'utf8');
  let sourceMap;

  try {
    sourceMap = await readFile(`${file}.map`, 'utf8');
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
  }

  const filename = path.basename(file);
  const transformed = await transform(code, {
    filename,
    sourceMaps: Boolean(sourceMap),
    inputSourceMap: sourceMap,
    module: format === 'esm' ? { type: 'es6' } : undefined,
    jsc: {
      target: 'es5',
      parser: {
        syntax: 'ecmascript',
      },
    },
  });
  const result = await minify({ [filename]: transformed.code }, {
    ecma: 5,
    module: format === 'esm',
    compress: true,
    mangle: true,
    format: {
      ecma: 5,
      comments: false,
    },
    sourceMap: transformed.map
      ? {
        content: transformed.map,
        filename,
        url: `${filename}.map`,
      }
      : false,
  });

  if (!result.code) {
    throw new Error(`Terser did not produce output for ${file}`);
  }

  await writeFile(file, result.code);
  if (result.map) {
    await writeFile(`${file}.map`, result.map);
  }
}

/**
 * 等所有 tsdown 配置构建完成后，再统一做 SWC 降级和 Terser 压缩。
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
