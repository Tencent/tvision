const { merge } = require('webpack-merge');
const UglifyJsPlugin = require('uglifyjs-webpack-plugin');
const common = require('./webpack.common.js');
const path = require('path');

/**
 * umd配置
 */
const umdConfig = merge(common, {
  mode: 'production',
  optimization: {
    minimizer: [
      new UglifyJsPlugin({
        sourceMap: true,
      }),
    ],
  },
});

/**
 * esm配置
 */
const esmConfig = merge(common, {
  mode: 'production',
  // CJS / ESM 使用补齐了 default 导出的入口；UMD 保持原入口
  entry: {
    app: './src/cjs-esm.ts',
  },
  output: {
    libraryTarget: 'module',
    filename: 'index.js',
    path: path.resolve(__dirname, '../dist/esm'),
    clean: true,
  },
  optimization: {
    minimizer: [
      new UglifyJsPlugin({
        sourceMap: true,
        // ESM 产物顶层没有函数包裹，需开启顶层改名，避免内部的 __webpack_require__
        // 覆盖接入方 webpack 注入的同名参数
        uglifyOptions: {
          mangle: {
            toplevel: true,
          },
        },
      }),
    ],
  },
  experiments: {
    outputModule: true
  },
});

/**
 * cjs配置
 */
const cjsConfig = merge(common, {
  mode: 'production',
  entry: {
    app: './src/cjs-esm.ts',
  },
  output: {
    // common 里的 libraryTarget 是 'umd'，这里必须一并覆盖，否则会生成 UMD 包装；
    // 不能指定 export: 'default'，那样 module.exports 只有默认导出，
    // 通过 require('tvision-charts').ChartCore 具名读取会报错
    libraryTarget: 'commonjs2',
    library: undefined,
    filename: 'index.js',
    path: path.resolve(__dirname, '../dist/cjs'),
    clean: true,
  },
  optimization: {
    minimizer: [
      new UglifyJsPlugin({
        sourceMap: true,
      }),
    ],
  },
});

module.exports = [umdConfig, esmConfig, cjsConfig];


