const path = require('path');
// const BundleAnalyzerPlugin = require('webpack-bundle-analyzer').BundleAnalyzerPlugin;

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
      "@babel/plugin-transform-runtime",
      {
        absoluteRuntime: false,
        corejs: 3,
        helpers: true,
        regenerator: true,
        version: '7.17.0'
      }
    ]
  ]
};
module.exports = {
  entry: {
    app: './src/umd.ts', // 使用 UMD 入口文件
  },
  target:['web','es5'],
  // 添加 sideEffects 配置，标记有副作用的模块
  optimization: {
    sideEffects: true,
  },
  plugins: [
    // Add your plugins here
    // Learn more obout plugins from https://webpack.js.org/configuration/plugins/
    // new BundleAnalyzerPlugin(),
  ],
  output: {
    libraryTarget: 'umd',
    filename: 'index.js',
    path: path.resolve(__dirname, '../dist2/umd'),
    clean: true,
  },
  module: {
    rules: [
      {
        include: /core-js-pure/, // core-js-pure sideEffect 有问题
        sideEffects: true,
      },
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
        // exclude: ['/node_modules/'],
        include: [
          path.resolve('src'), 
          path.resolve('node_modules/@antv/layout'),
          path.resolve('node_modules/d3-dispatch'),
          path.resolve('node_modules/d3-force'),
          path.resolve('node_modules/ml-matrix'),
        ]
      },
      {
        test: /\.css$/i,
        use: ['style-loader', 'css-loader'],
      },
      {
        test: /\.less$/i,
        use: ['less-loader'],
      },
      {
        test: /\.(eot|svg|ttf|woff|woff2|png|jpg|gif)$/,
        type: 'asset',
      },
      {
        test: /\.js$/,
        // exclude: /node_modules/,
        include: [
          path.resolve('src'), 
          path.resolve('node_modules/@antv/layout'),
          path.resolve('node_modules/d3-dispatch'),
          path.resolve('node_modules/d3-force'),
          path.resolve('node_modules/ml-matrix'),
        ],
        loader: "babel-loader",
        options: babelOption
      }

      // Add your rules for custom modules here
      // Learn more about loaders from https://webpack.js.org/loaders/
    ],
  },
  resolve: {
    extensions: ['.tsx', '.ts', '.js'],
  },
};
