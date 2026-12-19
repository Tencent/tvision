const plugins = [
  require('autoprefixer'),
  require('cssnano')({
    preset: [
      'default',
      {
        calc: false,
        discardComments: {
          removeAll: true
        }
      }
    ]
  })
]

module.exports = {
  plugins
}
