import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { transform as swcTransform } from '@swc/core';
import remapping from '@jridgewell/remapping';
import { transform as esbuildTransform } from 'esbuild';

async function minifyBundle(format, file) {
  const code = await readFile(file, 'utf8');
  let sourceMap;

  try {
    sourceMap = await readFile(`${file}.map`, 'utf8');
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
  }

  const transformed = await swcTransform(code, {
    filename: file,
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
  const minified = await esbuildTransform(transformed.code, {
    minify: true,
    target: 'es5',
    legalComments: 'none',
    sourcefile: path.basename(file),
    sourcemap: Boolean(transformed.map),
  });
  const sourceMapChain = [minified.map, transformed.map].filter(Boolean);

  await writeFile(file, minified.code);
  if (sourceMapChain.length) {
    await writeFile(`${file}.map`, remapping(sourceMapChain, () => null).toString());
  }
}

/**
 * tsdown 构建后由 SWC 降级 ES5、esbuild 压缩，并合并 sourcemap。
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
