import { defineConfig } from 'tsdown';
import babel from '@rolldown/plugin-babel';
import { addPostprocess } from '../../common/tsdown-postprocess.mjs';

const babelPlugin = babel({
  presets: [
    ['@babel/preset-env', {
      targets: { ie: '11' },
      modules: false,
    }],
    '@babel/preset-typescript',
  ],
  plugins: [
    ['@babel/plugin-transform-runtime', {
      absoluteRuntime: false,
      corejs: 3,
      helpers: true,
      regenerator: true,
      version: '7.17.0',
    }],
  ],
  include: [
    /[\\/]packages[\\/]tvision-charts[\\/]src[\\/]/,
    /[\\/]node_modules[\\/](?:@antv[\\/]layout|d3-dispatch|d3-force|ml-matrix)(?:[\\/]|$)/,
  ],
  exclude: /\0rolldown\/runtime\.js/,
});

const stripDagreReference = {
  name: 'strip-dagre-reference',
  generateBundle(_options, bundle) {
    for (const chunk of Object.values(bundle)) {
      if (chunk.type === 'chunk' && chunk.fileName.endsWith('.d.ts')) {
        chunk.code = chunk.code.replace(/^\/\/\/ <reference path="types\/dagre\.d\.ts" \/>\r?\n?/, '');
      }
    }
  },
};

const sharedConfig = {
  minify: false,
  sourcemap: process.env.SOURCE_MAP === 'true',
  target: 'ie11',
  platform: 'browser',
  clean: false,
  fixedExtension: false,
  outExtensions: () => ({ js: '.js', dts: '.d.ts' }),
  dts: false,
  plugins: [babelPlugin],
  deps: {
    onlyBundle: false,
    alwaysBundle: [
      /^@antv\/layout(?:\/|$)/,
      /^d3-hierarchy(?:\/|$)/,
      /^ml-matrix(?:\/|$)/,
      /^proj4(?:\/|$)/,
      /^tvision-token(?:\/|$)/,
    ],
  },
};

const configs = [
  {
    ...sharedConfig,
    entry: {
      index: 'src/umd.ts',
    },
    format: 'esm',
    outDir: 'dist/esm',
    clean: ['dist'],
  },
  {
    ...sharedConfig,
    entry: {
      index: 'src/umd.ts',
    },
    format: 'cjs',
    outDir: 'dist/cjs',
    inputOptions: {
      platform: 'browser',
    },
    outputOptions: {
      // 保持旧 CJS 产物 require('tvision-charts') 直接返回 Chart
      footer: 'module.exports = module.exports.default;',
    },
  },
  {
    ...sharedConfig,
    entry: {
      index: 'src/umd.ts',
    },
    format: 'umd',
    outDir: 'dist/umd',
    globalName: 'TvisionCharts',
    deps: {
      ...sharedConfig.deps,
      alwaysBundle: [
        ...sharedConfig.deps.alwaysBundle,
        /^@babel\/runtime(?:-corejs3)?(?:\/|$)/,
      ],
    },
    treeshake: {
      moduleSideEffects: (id) => id.includes('core-js-pure'),
    },
    outputOptions: {
      entryFileNames: 'index.js',
    },
  },
  {
    ...sharedConfig,
    entry: 'src/index.ts',
    outDir: 'dist/esm',
    plugins: [stripDagreReference],
    dts: {
      dtsOnly: true,
      generator: 'tsc',
      resolver: 'tsc',
      tsc: {
        parallel: true,
      },
      tsconfig: 'tsconfig.json',
    },
  },
  {
    ...sharedConfig,
    entry: ['src/export/**/*.ts', '!src/export/index.ts'],
    root: 'src',
    outDir: 'dist/types',
    plugins: [stripDagreReference],
    dts: {
      dtsOnly: true,
      generator: 'tsc',
      resolver: 'tsc',
      tsc: {
        parallel: true,
      },
      tsconfig: 'tsconfig.export.json',
    },
  },
];

export default defineConfig(addPostprocess(configs, [
  ['esm', 'dist/esm/index.js'],
  ['cjs', 'dist/cjs/index.js'],
  ['umd', 'dist/umd/index.js'],
]));
