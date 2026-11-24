// module.exports = {
//   presets: [
//     [
//       '@babel/preset-env',
//       {
//         targets: {
//           browsers: '> 1%, IE 11, not dead',
//         },
//         modules: false,
//       },
//     ],
//     '@babel/preset-react',
//     '@babel/preset-typescript',
//   ],
//   plugins: [
//     '@babel/plugin-transform-runtime',
//     '@babel/plugin-proposal-class-properties',
//   ],
// };

module.exports = {
  presets: [
    [
      '@babel/preset-env',
      {
        targets: {
          browsers: '> 1%, IE 11, not dead',
        },
        modules: false,
      },
    ],
  ],
  env: {
    test: {
      presets: [
        [
          '@babel/preset-env',
          {
            targets: {
              node: 'current',
            },
            modules: 'commonjs',
          },
        ],
      ],
    },
    production: {
      presets: [
        [
          '@babel/preset-env',
          {
            modules: false,
          },
        ],
      ],
      plugins: [
        '@babel/plugin-transform-runtime',
        '@babel/plugin-proposal-class-properties',
      ],
    },
  },
};

