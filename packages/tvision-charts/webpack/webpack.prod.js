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
  output: {
    // common 里的 libraryTarget 是 'umd'，这里必须一并覆盖，否则会生成 UMD 包装；
    // 不能指定 export: 'default'，入口是 `export *`，没有 default 时工厂返回 undefined，
    // 导致 require('tvision-charts') 为 undefined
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


