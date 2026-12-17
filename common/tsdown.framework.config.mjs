import { fileURLToPath } from 'node:url';
import babel from '@rolldown/plugin-babel';
import { defineConfig } from 'tsdown';
import { addPostprocess } from './tsdown-postprocess.mjs';

const coreEntry = fileURLToPath(new URL('../packages/tvision-charts/src', import.meta.url));

export default function getFrameworkConfig(framework, packageName) {
  const presets = [
    ['@babel/preset-env', {
      targets: { ie: '11' },
      modules: false,
    }],
    '@babel/preset-typescript',
  ];

  if (framework === 'react') {
    presets.push('@babel/preset-react');
  }

  const sharedConfig = {
    entry: 'src/index.ts',
    minify: false,
    sourcemap: false,
    target: 'ie11',
    platform: 'browser',
    clean: false,
    fixedExtension: false,
    outExtensions: () => ({ js: '.js', dts: '.d.ts' }),
    dts: false,
    plugins: [
      babel({
        presets,
        plugins: [
          ['@babel/plugin-transform-runtime', {
            absoluteRuntime: false,
            helpers: true,
            regenerator: true,
            version: '7.21.0',
          }],
        ],
        exclude: /\0rolldown\/runtime\.js/,
      }),
    ],
    deps: {
      onlyBundle: false,
      neverBundle: [
        new RegExp(`^${framework}(?:/|$)`),
        /^tvision-charts(?:\/|$)/,
      ],
    },
    inputOptions: {
      platform: 'browser',
    },
  };

  const umdConfig = {
    ...sharedConfig,
    format: 'umd',
    outDir: 'dist',
    globalName: 'TvisionCharts',
    alias: {
      'tvision-charts': coreEntry,
    },
    deps: {
      onlyBundle: false,
      neverBundle: [new RegExp(`^${framework}(?:/|$)`)],
      alwaysBundle: [new RegExp(`^(?!${framework}(?:/|$)).+`)],
    },
    outputOptions: {
      entryFileNames: `${packageName}.min.js`,
      exports: 'default',
      globals: {
        [framework]: framework === 'react' ? 'React' : 'Vue',
      },
    },
  };

  const configs = [
    {
      ...sharedConfig,
      format: 'esm',
      outDir: 'dist/esm',
      clean: ['dist'],
    },
    {
      ...sharedConfig,
      format: 'cjs',
      outDir: 'dist/cjs',
    },
    {
      ...sharedConfig,
      entry: 'src/index.ts',
      outDir: 'dist/types',
      plugins: [],
      dts: {
        dtsOnly: true,
        generator: 'tsc',
        resolver: 'tsc',
        tsc: {
          parallel: true,
        },
        tsconfig: './tsconfig.build.json',
      },
    },
    umdConfig,
  ];

  return defineConfig(addPostprocess(configs, [
    ['esm', 'dist/esm/index.js'],
    ['cjs', 'dist/cjs/index.js'],
    ['umd', `dist/${packageName}.min.js`],
  ]));
}
