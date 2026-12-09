// 改写自 https://github.com/Tencent/tdesign/tree/main/packages/site-components/src/components/td-contributors
// TVision 定制：数据取自接口的 chart 分类，按图表名匹配，不再区分 platform / framework
import { html, define } from 'hybrids'
import { getLang } from '@/components/utils'

import style from './style.less?inline'

const CONTRIBUTORS_API = 'https://service-edbzjd6y-1257786608.hk.apigw.tencentcs.com/release/github-contributors/list'
const CACHE_KEY = '__tvision_chart_contributors__'
const CATEGORY = 'chart'

const ROLE_NAMES = {
  zh: { dev: '开发', design: '设计' },
  en: { dev: 'Developer', design: 'Designer' }
}

let pending = null

function fetchChartContributors () {
  const cached = sessionStorage.getItem(CACHE_KEY)
  if (cached) return Promise.resolve(JSON.parse(cached))

  pending = pending || fetch(CONTRIBUTORS_API)
    .then((response) => {
      if (!response.ok) throw new Error(`Failed to fetch contributors: ${response.status}`)
      return response.json()
    })
    .then((data) => {
      const list = Array.isArray(data?.[CATEGORY]) ? data[CATEGORY] : []
      sessionStorage.setItem(CACHE_KEY, JSON.stringify(list))
      return list
    })
    .finally(() => {
      pending = null
    })
  return pending
}

function getRoleName (task) {
  return ROLE_NAMES[getLang()][task.name] || task.fullName || task.name
}

function getContributors (list, componentName) {
  if (!componentName) return []
  const chart = list.find((item) => item.name === componentName)
  if (!chart) return []

  const userMap = new Map()
  chart.tasks.forEach((task) => {
    const users = [...(task.contributors || []), ...(task.pmcs || [])]
    users.forEach((username) => {
      const roles = userMap.get(username) || new Set()
      roles.add(getRoleName(task))
      userMap.set(username, roles)
    })
  })

  return Array.from(userMap, ([username, roles]) => ({
    username,
    roleNames: [...roles].join('/')
  }))
}

function renderContributors (contributors) {
  if (!contributors.length) return html``
  return html`
    <section class="TDesign-contributors">
      <h3 class="title">Contributors</h3>
      <div class="TDesign-contributors__content">
        ${contributors.map(({ username, roleNames }) => html`
          <td-avatar username="${username}" content="${roleNames} ${username}"></td-avatar>
        `)}
      </div>
    </section>
  `
}

export default define({
  tag: 'tvision-contributors',
  componentName: '',
  contributorsData: {
    value: (_host, value) => value || [],
    connect: (host, key) => {
      fetchChartContributors()
        .then((list) => {
          host[key] = list
        })
        .catch(console.error)
    }
  },
  render: (host) => renderContributors(getContributors(host.contributorsData, host.componentName)).css`${style}`
})
