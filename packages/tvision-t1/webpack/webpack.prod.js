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
    path: path.resolve(__dirname, '../dist2/esm'),
    clean: true,
  },
  optimization: {
    minimizer: [
      new UglifyJsPlugin({
        sourceMap: true,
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
    path: path.resolve(__dirname, '../dist2/cjs'),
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


