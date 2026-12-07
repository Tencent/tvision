// 同步自 https://github.com/Tencent/tdesign/tree/main/packages/site-components/config
// (footer.ts / locale.ts / ecosystem.ts)，TVision 定制项已标注
import { getLang, isEn, isIntranet, jumpLocation } from '@/tvision-site-components/utils'

const ecosystemConfigCdn = 'https://tdesign.gtimg.com/site/info/ecosystem.json'
const ecosystemConfigWoaCdn = 'https://tdesign.gtimg.com/site/info/ecosystem-woa.json'

export const getFooterConfig = () => {
  const en = isEn()

  return [
    {
      title: en ? 'Resources' : '资源',
      links: [
        { name: en ? 'Design Resources' : '设计资源', url: jumpLocation('/source'), target: '_self' },
        // TVision 定制
        { name: en ? 'Design Language' : '设计语言', url: jumpLocation('/design'), target: '_self' }
      ]
    },
    {
      title: en ? 'Tencent Ecosystem' : '腾讯生态',
      links: [
        { name: 'TDesign', url: 'https://tdesign.tencent.com', target: '_self' },
        { name: 'TDS', url: 'https://tds.qq.com/', target: '_blank' },
        { name: 'TVision', url: 'https://tvision.tencent.com', target: '_blank' }
      ],
      desktopOnly: true
    },
    {
      title: en ? 'About' : '关于',
      links: [
        { name: en ? 'About Us' : '关于我们', url: jumpLocation('/about/introduce'), target: '_self' },
        { name: en ? 'Contact Us' : '联系我们', url: jumpLocation('/about/contact'), target: '_self' }
      ]
    }
  ]
}

export const getFooterLocale = () => {
  const locale = {
    zh: {
      brandDescription: '企业级数据可视化解决方案',
      navigationLabel: '页脚导航',
      tencentCloud: '腾讯云',
      copyright: '腾讯公司 版权所有'
    },
    en: {
      brandDescription: 'Enterprise data visualization solution',
      navigationLabel: 'Footer navigation',
      tencentCloud: 'Tencent Cloud',
      copyright: ''
    }
  }

  return locale[getLang()]
}

export function getEcosystemLinkTarget (url) {
  return url.includes('tdesign') ? '_self' : '_blank'
}

export async function fetchEcosystemConfig () {
  const endpoint = isIntranet() ? ecosystemConfigWoaCdn : ecosystemConfigCdn
  const response = await fetch(endpoint)

  if (!response.ok) throw new Error(`Failed to fetch ecosystem config: ${response.status}`)
  return response.json()
}
