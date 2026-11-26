const fs = require('fs')
const path = require('path')

const examplesSource = path.join(__dirname, '../src/pages/tchart/examples')
const examplesDestination = path.join(__dirname, '../public/examples')

fs.rmSync(examplesDestination, { recursive: true, force: true })
console.log('清空public/examples目录')

for (const example of fs.readdirSync(examplesSource)) {
  const source = path.join(examplesSource, example, 'images')
  if (fs.existsSync(source)) {
    const destination = path.join(examplesDestination, example, 'images')
    fs.cpSync(source, destination, { recursive: true, verbatimSymlinks: true })
    console.log(`${source} 目录同步完成`)
  }
}
