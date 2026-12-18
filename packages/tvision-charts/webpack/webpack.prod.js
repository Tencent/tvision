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
          module: true,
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
    library: {
      type: 'commonjs2',
      export: 'default',
    },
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


