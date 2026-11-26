const { merge } = require('webpack-merge');
const common = require('./webpack.common.js');
const path = require('path');

module.exports = merge(common, {
  mode: 'development',
  devtool: 'inline-source-map',
    // devServer配置
    devServer: {
      static: './',
      open: true,
      host: '127.0.0.1',
      // 热更新
      hot: true,
      devMiddleware: {
        writeToDisk: true,
      },
    },
    entry: {
      index: './demo-src/index.tsx',
    },
    plugins: [
      // Add your plugins here
      // Learn more obout plugins from https://webpack.js.org/configuration/plugins/
    ],
    output: {
      filename: 'index.js',
      path: path.resolve(__dirname, '../demo-dist'),
      clean: true,
    },
});
