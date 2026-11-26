const path = require('path');

const babelOption = {
  presets: [[
    '@babel/preset-env',
    {
      targets: {
        browsers: '> 1%, IE 11, not dead',
      },
    }
  ]],
  plugins: [ 
    [
      "@babel/plugin-transform-runtime"
    ]
  ]
};
module.exports = {
  entry: {
    index: './src/index.ts',
  },
  plugins: [
    // Add your plugins here
    // Learn more obout plugins from https://webpack.js.org/configuration/plugins/
  ],
  output: {
    libraryTarget: 'umd',
    filename: 'index.js',
    path: path.resolve(__dirname, '../dist/umd'),
    clean: true,
  },
  module: {
    rules: [
      {
        test: /\.(ts|tsx)$/,
        use: [{
          loader: 'babel-loader',
          options:  babelOption
        },
        {
          loader: 'ts-loader',
          options: {
            transpileOnly: true, // 生成d.ts的事情另外执行
          },
        }],
      },
      {
        test: /\.js?$/,
        use: {

          loader: 'babel-loader',
          options: babelOption,
        },
        include: [
          path.resolve('src'), 
        ],
      },
      // Add your rules for custom modules here
      // Learn more about loaders from https://webpack.js.org/loaders/
    ],
  },
  resolve: {
    extensions: ['.ts', '.tsx', '.js', '.json'],
  },
  // externals: ['lodash-es'],
};
