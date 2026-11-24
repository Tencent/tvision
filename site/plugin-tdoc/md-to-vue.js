/* eslint-disable no-useless-call */
import fs from 'fs'
import path from 'path'
import matter from 'gray-matter'
import { getGitTimestamp } from './compile'
import { applyIndent } from './apply-indent'
import { applyGrayHeaderTag } from './apply-gray-header-tag'

const DEFAULT_TABS = [
  { tab: 'demo', name: '图表示例' },
  { tab: 'design', name: '使用指南' }
]

export default async function mdToVue (options) {
  const mdSegment = await customRender(options)
  if (mdSegment.isComponent) return generateComponentSfc(options, mdSegment)
  return genenrateDocSfc(options, mdSegment)
}

function generateComponentSfc (options, mdSegment) {
  const {
    demoDefsStr,
    demoCodesDefsStr,
    demoInstallStr,
    demoCodeInstallStr,
    demoCodeDynamicImportStr
  } = options

  // 自己实现一个import.meta.glob的对象
  const demoCodeDynamicImports = processDemoCodeImportMeta(demoCodeDynamicImportStr)

  // if (mdSegment.isDesign) {
  //   return `
  //     <template>
  //       <div name="DESIGN">${mdSegment.docMd}</div>
  //     </template>
  //   `
  // }

  const sfc = `
    <template>
      <td-doc-content ref="tdDocContent" page-status="hidden">
        ${
  mdSegment.tdDocHeader
    ? `
            <td-doc-header
              slot="doc-header"
              ref="tdDocHeader"
              spline="${mdSegment.spline}"
              platform="web"
            >
            </td-doc-header>`
    : ''
}
        <td-doc-tabs ref="tdDocTabs" :tab="tab"></td-doc-tabs>

        <div v-show="tab === 'demo'">
          <div name="DEMO">${mdSegment.demoMd}</div>
          <td-contributors
            platform="web"
            framework="vue"
            component-name="${mdSegment.componentName}"
          ></td-contributors>
        </div>
        <div v-show="tab === 'design'" name="DESIGN">${mdSegment.designMd}</div>
        <div style="margin-top: 48px;">
          <td-doc-history :time="lastUpdated" :key="lastUpdated"></td-doc-history>
        </div>
        <tvision-footer slot="doc-footer"></tvision-footer>
      </td-doc-content>
    </template>

    <script>
      ${demoDefsStr}
      ${demoCodesDefsStr}
      import Prismjs from 'prismjs';
      import DeferRender from '../../../../components/defer-render.vue'

      const demoCodeImportMeta = ${demoCodeDynamicImports}
      const nativeDemoCodes = { ${demoCodeInstallStr} }

      export default {

        components: {
          DeferRender,
          ${demoInstallStr}
        },

        inject: ['themeData'],

        data() {
          return {
            ${[
    demoCodeInstallStr,
    `theme: { ${demoInstallStr.split(',').map(name => `${name}: 'light'`)} }`
  ].filter(_ => _).join(',')}
          };
        },

        computed: {
          lastUpdated() {
            if (this.tab === 'design') return ${mdSegment.designDocLastUpdated};
            return ${mdSegment.lastUpdated};
          },
          tab: {
            get() {
              return this.$route.query.tab || 'demo';
            },
            set(v) {
              if (this.$route.query.tab !== v) {
                this.$router.push({ query: {
                  ...this.$route.query,
                  tab: v
                } });
              }
            }
          },
        },
        methods: {
          pageInit () {
            const { meta } = this.$route
            if (meta.title) {
              this.$refs.tdDocHeader.docInfo = meta
            }
            if (meta.spline) {
              this.$refs.tdDocHeader.spline = meta.spline
            }
          },
          onThemeChange (key, { detail }) {
            this.theme[key] = detail.value
          },
          changeDemoCode () {
              const framework = this.$route.query.framework ?? 'native';
              if (!['native', 'vue', 'react'].includes(framework)) return;
  
              [${demoCodeInstallStr.split(',').map(str => `'${str}'`).join(',')}].forEach(key => {
                const codePromise = framework === 'native'
                  ? Promise.resolve(nativeDemoCodes[key])
                  : demoCodeImportMeta[key][framework]().then(({ default: code }) => code);
                codePromise.then((code) => {
                  this[key] = code;
                  this.$refs[key].code = code;
                });
              });
            }
        },
        watch: {
            '$route.query.framework': function() {
              this.changeDemoCode()
            }
        },

        mounted() {
          const { tdDocContent, tdDocHeader, tdDocTabs } = this.$refs;
          if (tdDocHeader) {
            tdDocHeader.docInfo = {
              title: \`${mdSegment.title}\`,
              desc: \`${mdSegment.description}\`,
            };
          }
          document.title = \`${mdSegment.title} | TVision\`;

          if (tdDocTabs) {
            tdDocTabs.tabs = ${JSON.stringify(mdSegment.tdDocTabs)};
            tdDocTabs.onchange = ({ detail: currentTab }) => this.tab = currentTab;
          }
          this.pageInit();
          Prismjs.highlightAll();

          this.changeDemoCode()
    
          this.$emit('loaded', () => {
            tdDocContent.pageStatus = 'show';
          });
        }
      };
    </script>
    `
  return sfc
}

function genenrateDocSfc (options, mdSegment) {
  const {
    demoDefsStr,
    demoCodesDefsStr,
    demoInstallStr,
    demoCodeInstallStr
  } = options

  const sfc = `
    <template>
      <td-doc-content ref="tdDocContent" page-status="hidden">
        ${
  mdSegment.tdDocHeader
    ? `
            <td-doc-header
              slot="doc-header"
              ref="tdDocHeader"
              spline="${mdSegment.spline}"
              platform="web"
            >
            </td-doc-header>`
    : ''
}
        <div name="DOC">${mdSegment.docMd}</div>
        <div style="margin-top: 48px;">
          <td-doc-history :time="lastUpdated" :key="lastUpdated"></td-doc-history>
        </div>
        <tvision-footer slot="doc-footer"></tvision-footer>
      </td-doc-content>
    </template>

    <script>
      ${demoDefsStr}
      ${demoCodesDefsStr}
      import Prismjs from 'prismjs';

      export default {

        components: {
          ${demoInstallStr}
        },

        data() {
          return {
            ${demoCodeInstallStr}
          };
        },

        computed: {
          lastUpdated() {
            if (this.tab === 'design') return ${mdSegment.designDocLastUpdated};
            return ${mdSegment.lastUpdated};
          },
          tab: {
            get() {
              return this.$route.query.tab || 'demo';
            },
            set(v) {
              if (this.$route.query.tab !== v) {
                this.$router.push({ query: {
                  ...this.$route.query,
                  tab: v
                } });
              }
            }
          },
        },
        methods: {
          pageInit () {
            const { meta } = this.$route
            if (meta.title) {
              this.$refs.tdDocHeader.docInfo = meta
            }
            if (meta.spline) {
              this.$refs.tdDocHeader.spline = meta.spline
            }
          },
        },
        mounted() {
          const { tdDocContent, tdDocHeader, tdDocTabs } = this.$refs;
          if (tdDocHeader) {
            tdDocHeader.docInfo = {
              title: \`${mdSegment.title}\`,
              desc: \`${mdSegment.description}\`,
            };
          }
          document.title = \`${mdSegment.title} | TVision\`;

          if (tdDocTabs) {
            tdDocTabs.tabs = ${JSON.stringify(mdSegment.tdDocTabs)};
            tdDocTabs.onchange = ({ detail: currentTab }) => this.tab = currentTab;
          }
          this.pageInit();
          Prismjs.highlightAll();
    
          this.$emit('loaded', () => {
            tdDocContent.pageStatus = 'show';
          });
        }
      };
    </script>
    `
  return sfc
}

// 解析 markdown 内容
async function customRender ({ source, file, md }) {
  const { content, data } = matter(source)
  const lastUpdated = (await getGitTimestamp(file)) || Math.round(fs.statSync(file).mtimeMs)

  // md top data
  const pageData = {
    spline: '',
    toc: true,
    title: '',
    isApi: false,
    description: '',
    isComponent: false,
    tdDocHeader: true,
    tdDocTabs: DEFAULT_TABS,
    usage: null,
    lastUpdated,
    designDocLastUpdated: lastUpdated,
    docMd: '<td-doc-empty></td-doc-empty>',
    demoMd: '<td-doc-empty></td-doc-empty>',
    designMd: '<td-doc-empty></td-doc-empty>',
    ...data
  }

  const reg = file.match(/([\w-]+)\.?([\w-]+)?\.md/)
  const componentName = reg && reg[1]

  const mdSegment = {
    ...pageData,
    componentName,
    docMd: md.render.call(md, `${pageData.toc ? '[toc]\n' : ''}${content}`).html
  }

  if (pageData.isComponent) {
    mdSegment.demoMd = md.render.call(
      md,
      `${pageData.toc ? '[toc]\n' : ''}${content.replace(/<!--[\s\S]+?-->/g, '')}`
    ).html
  } else {
    let doc = md.render.call(
      md,
      `${pageData.toc ? '[toc]\n' : ''}${content.replace(/<!--[\s\S]+?-->/g, '')}`
    ).html
    if (pageData.isApi) {
      doc = applyGrayHeaderTag(doc)
      doc = applyIndent(doc)
    }
    mdSegment.docMd = doc
  }

  // 设计指南内容 不展示 design Tab 则不解析
  if (pageData.isComponent && pageData.tdDocTabs.some((item) => item.tab === 'design')) {
    const designDocPath = path.resolve(__dirname, `../src/pages/tchart/examples/${componentName}/design.md`)

    if (fs.existsSync(designDocPath)) {
      const designDocLastUpdated =
        (await getGitTimestamp(designDocPath)) || Math.round(fs.statSync(designDocPath).mtimeMs)
      mdSegment.designDocLastUpdated = designDocLastUpdated
      const designMd = fs.readFileSync(designDocPath, 'utf-8')
      // design.md 文档内容不为空，才渲染design文档
      if (designMd !== '') {
        mdSegment.designMd = md.render.call(md, `${pageData.toc ? '[toc]\n' : ''}${designMd}`).html
      }
    } else {
      console.log(`[vite-plugin-tdoc]: 未找到 ${designDocPath} 文件`)
    }
  }

  return mdSegment
}

/**
 * 将不同示例的不同框架引入路径，转换成类似 import.meta.glob 的效果。
 * @example
 * 传入的结构：
 * ```js
 * {
 *    example1: {
 *      native: './xx/a.js',
 *      react: './xx/a.jsx',
 *      vue: './xx/a.next.vue',
 *    }
 * }
 * ```
 * 转为：
 * ```js
 * {
 *    example1: {
 *      native: () => import('./xx/a.js'),
 *      react: () => import('./xx/a.jsx'),
 *      vue: () => import('./xx/a.next.vue'),
 *    }
 * }
 * ```
 * @param {string} demoCodeDynamicImportStr 各框架示例代码动态引入路径
 * @returns {string} 返回的是一个经过简单 stringify 的字符串，直接放入 vue 文件
 */
function processDemoCodeImportMeta (demoCodeDynamicImportStr) {
  const demoCodeDynamicImports = JSON.parse(demoCodeDynamicImportStr)
  Object.values(demoCodeDynamicImports).forEach(exampleImports => {
    Object.keys(exampleImports).forEach(framework => {
      if (framework === 'native') {
        delete exampleImports[framework]
      } else {
        exampleImports[framework] = `() => import('${exampleImports[framework]}')`
      }
    })
  })
  const ret = JSON.stringify(demoCodeDynamicImports)
    .replace(/"(\(\)\s*=>\s*import\([\s\S]*?\))"/g, '$1')
  return ret
}
