import path from 'path'
import fs from 'fs'
import mdToVue from './md-to-vue.js'
let demoImports = {}
let demoCodesImports = {}
let demoCodesDynamicImports = {}

export default {
  before ({ source, file }) {
    const resourceDir = path.dirname(file)
    const reg = file.match(/([\w-]+)\.?([\w-]+)?\.md/)
    const componentName = reg && reg[1]
    demoImports = {}
    demoCodesImports = {}
    demoCodesDynamicImports = {}

    // 替换成对应 demo 文件
    source = source.replace(/\{\{\s+(.+)\s+\}\}/g, (demoStr, demoFileName) => {
      const defaultDemoPath = path.resolve(resourceDir, `./_demo/${demoFileName}.vue`)
      // localeDemo 优先级最高
      if (fs.existsSync(defaultDemoPath)) {
        return `\n::: demo _demo/${demoFileName} ${componentName}\n:::\n`
      }
      if (!fs.existsSync(defaultDemoPath)) {
        console.log('\x1B[36m%s\x1B[0m', `${componentName} 组件需要实现 _demo/${demoFileName}.vue 示例!`)
        return '\n<h3>DEMO (🚧建设中）...</h3>'
      }

      return `\n::: demo _demo/${demoFileName} ${componentName}\n:::\n`
    })

    source.replace(/:::\s*demo\s+([\\/.\w-]+)/g, (demoStr, relativeDemoPath) => {
      const demoPathOnlyLetters = relativeDemoPath.replace(/[^a-zA-Z\d]/g, '')
      const demoDefName = `Demo${demoPathOnlyLetters}`
      const demoCodeDefName = `Demo${demoPathOnlyLetters}Code`
      demoImports[demoDefName] = `import ${demoDefName} from './${relativeDemoPath}.vue';`
      // 这里前提是确保 demo 组件在 _demo 目录，示例代码在 _raw 目录
      demoCodesImports[demoCodeDefName] = `import ${demoCodeDefName} from './${relativeDemoPath.replace(/^_demo/, '_raw')}.js?raw';`
      demoCodesDynamicImports[demoCodeDefName] = {
        native: `./${relativeDemoPath.replace(/^_demo/, '_raw')}.js?raw`,
        react: `./${relativeDemoPath.replace(/^_demo/, '_raw')}.jsx?raw`,
        vue: `./${relativeDemoPath.replace(/^_demo/, '_raw')}.next.vue?raw`
      }
    })

    return source
  },
  render ({ source, file, md }) {
    // console.log(demoCodesImports)
    const demoDefsStr = Object.keys(demoImports)
      .map((key) => demoImports[key])
      .join(';\n')
    const demoCodesDefsStr = Object.keys(demoCodesImports)
      .map((key) => demoCodesImports[key])
      .join(';\n')
    // console.log(demoCodesDefsStr)

    const demoInstallStr = Object.keys(demoImports).join(',')
    const demoCodeInstallStr = Object.keys(demoCodesImports).join(',')
    const demoCodeDynamicImportStr = JSON.stringify(demoCodesDynamicImports)

    const sfc = mdToVue({
      md,
      file,
      source,
      demoDefsStr,
      demoCodesDefsStr,
      demoInstallStr,
      demoCodeInstallStr,
      demoCodeDynamicImportStr
    })

    return sfc
  }
}
