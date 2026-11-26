const { merge } = require('webpack-merge');
const common = require('./webpack.common.js');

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
});
