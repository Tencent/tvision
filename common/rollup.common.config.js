/* eslint-disable @typescript-eslint/no-require-imports */
const nodeResolve = require('@rollup/plugin-node-resolve');
const babel = require('@rollup/plugin-babel');
const commonjs = require('@rollup/plugin-commonjs');
const esbuild = require('rollup-plugin-esbuild').default;
const { terser } = require('rollup-plugin-terser');
const alias = require('@rollup/plugin-alias');
const { visualizer } = require('rollup-plugin-visualizer');
const { resolve } = require('path');
const path = require('path');

const repoRoot = process.cwd();

const isInternal = process.env.BUILD_TARGET === 'internal';
const isProd = !isInternal || process.env.NODE_ENV === 'production';

const input = 'src/index.ts';

/**
 * rollup 错误处理函数，用来过滤掉第三方的意外错误
 * antv/layout 会出现this的警告
 * @param warning
 * @param warn
 * @return {void}
 */
function onWarn(warning, warn) {
  // 过滤掉依赖相关的错误
  if (warning?.importer?.includes('node_modules')) {
    return;
  }

  // 过滤掉依赖相关的错误
  if (warning?.id?.includes('node_modules')) {
    return;
  }

  warn(warning);
}

function getExternalDeps(pkg, framework) {
  const externalDeps = Object.keys(pkg.dependencies || {}).concat([framework, /@babel\/runtime/]);
  const externalPeerDeps = Object.keys(pkg.peerDependencies || {});
  return [...externalDeps, ...externalPeerDeps];
}

/**
 *
 * @param {{
 *  jail: boolean;
 *  minify: boolean;
 *  analyze: boolean;
 * }} options
 * @returns
 */
function getPlugins(framework, options = {}) {
  const esbuildOption = {
    target: 'esnext',
    minify: false,
    jsx: 'preserve',
    tsconfig: resolve(repoRoot, './tsconfig.build.json'),
  };
  if (framework === 'react') {
    esbuildOption.include = /\.[jt]sx?$/;
    esbuildOption.jsx = 'transform';
    esbuildOption.jsxFactory = 'React.createElement';
    esbuildOption.jsxFragment = 'React.Fragment';
  }
  return [
    nodeResolve({
      extensions: ['.mjs', '.js', '.ts', '.jsx', '.tsx', '.json'],
    }),
    commonjs(),
    esbuild(esbuildOption),
    babel({
      babelHelpers: 'runtime',
      extensions: ['.js', '.jsx', '.ts', '.tsx'],
      configFile: resolve(repoRoot, './babel.config.js'),
    }),
    (!isInternal || options.minify) && terser(),
    // vue 和 react 的封装库，直接使用 tvision-charts 的源码进行构建，不依赖主包
    alias({
      entries: {
        'tvision-charts': path.resolve(__dirname, '../packages/tvision-charts/src'),
      },
    }),
    options.analyze && visualizer({
      open: true,
    }),
  ];
};

/**
 * 获取构建配置
 * @param {'vue'|'react'} framework
 */
function getBuildConfig(framework) {
  if (framework !== 'vue' && framework !== 'react') {
    throw new TypeError('获取构建配置的参数值错误');
  }
  const pkg = require(resolve(repoRoot, './package.json'));
  const pkgName = pkg.name.replace('', '');
  const external = getExternalDeps(pkg, framework);

  /** @type {import('rollup').RollupOptions} */
  const esmConfig = {
    input,
    treeshake: true,
    plugins: getPlugins(framework, {
      jail: true,
    }),
    external,
    onwarn: onWarn,
    output: {
      format: 'esm',
      dir: 'dist/esm',
      preserveModules: isInternal,
      sourcemap: !isProd,
    },
  };

  /** @type {import('rollup').RollupOptions} */
  const cjsConfig = {
    input,
    treeshake: true,
    plugins: getPlugins(framework, {
      jail: true,
    }),
    external,
    onwarn: onWarn,
    output: {
      format: 'cjs',
      dir: 'dist/cjs',
      preserveModules: isInternal,
      sourcemap: !isProd,
    },
  };

  /** @type {import('rollup').RollupOptions} */
  const umdConfig = {
    input,
    treeshake: true,
    plugins: getPlugins(framework),
    external: [framework],
    onwarn: onWarn,
    output: {
      name: 'TvisionCharts',
      format: 'umd',
      exports: 'default',
      globals: {
        [framework]: framework.replace(/^[a-z]/, $0 => $0.toUpperCase()),
      },
      file: `dist/${pkgName}.js`,
      sourcemap: !isProd,
    },
  };

  /** @type {import('rollup').RollupOptions} */
  const umdMinConfig = {
    input,
    treeshake: true,
    plugins: getPlugins(framework, {
      minify: true,
    }),
    external: [framework],
    onwarn: onWarn,
    output: {
      name: 'TvisionCharts',
      format: 'umd',
      exports: 'default',
      globals: {
        [framework]: framework.replace(/^[a-z]/, $0 => $0.toUpperCase()),
      },
      file: `dist/${pkgName}.min.js`,
      sourcemap: !isProd,
    },
  };

  const configs = [
    esmConfig,
    cjsConfig,
    umdMinConfig,
  ];
  if (isInternal) configs.push(umdConfig);

  return configs;
}

module.exports = getBuildConfig;


