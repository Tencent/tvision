export const CDN_BASE = 'https://tdesign.gtimg.com'

export const figmaWebUrl = 'https://www.figma.com/community/file/1202507505468414219'
export const figmaMobileUrl = 'https://www.figma.com/file/RIfCDGO5MIcsAQnTLzmFmy/TVision%E7%A7%BB%E5%8A%A8%E5%9B%BE%E8%A1%A8%E7%BB%84%E4%BB%B6%E5%BA%93?type=design&t=Q8JQ3wV31mbw67nn-6'
export const figma3DUrl = 'https://www.figma.com/file/2YKOb6kj5dMP57aiOfVVxc/TVision3D%E5%9B%BE%E8%A1%A8%E7%BB%84%E4%BB%B6%E5%BA%93?type=design&t=Q8JQ3wV31mbw67nn-6'
export const figmaWebStarterUrl = ''

export const sketchWebUrl = 'https://codesign.qq.com/s/Mx86jz7LOL9brz3?feature_aside=resource'

export const sketchMobileUrl = `${CDN_BASE}/design-source/TDesign_Sketch_Library_Mobile_1.0.1.sketch`

// export const axWebUrl = `${CDN_BASE}/design-source/TDesign_Axure_Library_Web_1.1.0.rplib`

export const axWebUrl = 'https://codesign.qq.com/s/xDP39q3qYmZwlKp?feature_aside=resource'

export const xdWebUrl = 'https://codesign.qq.com/s/NlO1ZnlleX9LMV2?feature_aside=resource'

export const webSourceList = [
  {
    title: 'Figma 设计资源',
    eventLabel: 'Figma 桌面端组件库',
    actionUrl: figmaWebUrl,
    description: '完整组件资源，官方标准，持续更新',
    status: 1,
    icon: 'figma',
    actionType: 'jump',
    id: 'figma_web_down'
  },
  {
    title: 'Sketch 设计资源',
    eventLabel: 'Sketch 桌面端组件库',
    actionUrl: sketchWebUrl,
    description: '内置丰富的图表资源',
    status: 1,
    icon: 'sketch',
    actionType: 'jump',
    id: 'sketch_web_down'
  },
  // {
  //   title: 'Axure 设计资源',
  //   eventLabel: 'Axure 桌面端组件库',
  //   actionUrl: axWebUrl,
  //   lastUpdated: '11/02/2022',
  //   status: 1,
  //   icon: 'axure',
  //   actionType: 'jump',
  //   id: 'axure_web_down'
  // },
  // {
  //   title: 'Mastergo 设计资源',
  //   eventLabel: 'Mastergo 桌面端组件库',
  //   actionUrl: 'https://mastergo.com/community/resource/85006181962555?from=card',
  //   lastUpdated: '02/03/2023',
  //   status: 1,
  //   icon: 'mastergo',
  //   actionType: 'jump',
  //   id: 'mastergo_web_down'
  // },
  // {
  //   title: 'Adobe XD 设计资源',
  //   eventLabel: 'Adobe XD 桌面端组件库',
  //   actionUrl: xdWebUrl,
  //   lastUpdated: '01/07/2022',
  //   status: 0,
  //   icon: 'xd',
  //   actionType: 'jump',
  //   id: 'adobe_web_down'
  // },
  // {
  //   title: 'CoDesign & TDesign',
  //   eventLabel: 'CoDesign x TDesign 桌面端组件库',
  //   actionUrl: 'https://codesign.qq.com/?utm_source=tdesign&utm_medium=tdesign',
  //   lastUpdated: '08/24/2022',
  //   status: 0,
  //   icon: 'codesign',
  //   actionType: 'jump',
  //   id: 'codesign_tdesign_web_down'
  // },
  {
    title: '即时设计 & TVision',
    eventLabel: '即时设计 x TVision 开源的企业级设计体系',
    actionUrl: 'https://js.design/community?category=detail&type=resource&id=64b7a7ac64a907c86b6ced06',
    description: '开源图表组件库',
    status: 1,
    icon: 'jssj',
    actionType: 'jump',
    id: 'jsdesign_tdesign_web_down'
  }
  // {
  //   title: 'Pixso & TDesign',
  //   eventLabel: 'Pixso x TDesign 桌面端组件库',
  //   actionUrl: 'https://pixso.cn/community/file/rHGnmqg_TSuh_Z3y2d6IfA',
  //   lastUpdated: '01/28/2022',
  //   status: 0,
  //   icon: 'pixso',
  //   actionType: 'jump',
  //   id: 'pixso_tdesign_web_down'
  // },
  // {
  //   title: '墨刀 & TDesign',
  //   eventLabel: '墨刀 x TDesign 桌面端组件库',
  //   actionUrl: 'https://modao.cc/community?page=1&type=find&order=search_order&keyword=TDesign%E6%A1%8C%E9%9D%A2%E7%AB%AF%E7%BB%84%E4%BB%B6%E5%BA%93',
  //   lastUpdated: '09/02/2022',
  //   status: 0,
  //   icon: 'md',
  //   actionType: 'jump',
  //   id: 'md_tdesign_web_down'
  // }
]

export const mobileSourceList = [
  {
    title: 'Figma 移动端组件库',
    eventLabel: 'Figma 移动端组件库',
    actionUrl: figmaMobileUrl,
    lastUpdated: '08/31/2023',
    status: 1,
    icon: 'figma',
    actionType: 'jump',
    id: 'figma_mobile_down'
  }
  // {
  //   title: 'Sketch 设计资源',
  //   eventLabel: 'Sketch 移动端组件库',
  //   actionUrl: sketchMobileUrl,
  //   lastUpdated: '03/01/2022',
  //   status: 2,
  //   icon: 'sketch',
  //   actionType: 'download',
  //   id: 'sketch_mobile_down'
  // },
  // {
  //   title: 'Axure 设计资源',
  //   eventLabel: 'Axure 移动端组件库',
  //   actionUrl: axWebUrl,
  //   lastUpdated: '待上线',
  //   status: -1,
  //   icon: 'axure',
  //   actionType: 'jump',
  //   id: 'axure_mobile_down'
  // },
  // {
  //   title: 'Adobe XD 设计资源',
  //   eventLabel: 'Adobe XD 移动端组件库',
  //   actionUrl: xdWebUrl,
  //   lastUpdated: '待上线',
  //   status: -1,
  //   icon: 'xd',
  //   actionType: 'download',
  //   id: 'axure_mobile_down'
  // }
]

export const threeDSourceList = [
  {
    title: 'Figma 3D组件库',
    eventLabel: 'Figma 3D组件库',
    actionUrl: figma3DUrl,
    lastUpdated: '08/31/2023',
    status: 1,
    icon: 'figma',
    actionType: 'jump',
    id: 'figma_mobile_down'
  }
]

export const webChartSourceList = [
  // {
  //   title: 'Figma 设计资源',
  //   eventLabel: 'TVision Charts for Figma',
  //   actionUrl: 'https://www.figma.com/community/file/1202507505468414219',
  //   lastUpdated: '02/01/2023',
  //   status: 1,
  //   icon: 'figma',
  //   actionType: 'jump',
  //   id: 'tvision_charts_web_figma_down'
  // },
  // {
  //   title: 'Sketch 设计资源',
  //   eventLabel: 'TVision Charts for Sketch',
  //   actionUrl: 'https://codesign.qq.com/s/Mx86jz7LOL9brz3?feature_aside=resource',
  //   lastUpdated: '02/01/2023',
  //   status: 1,
  //   icon: 'sketch',
  //   actionType: 'jump',
  //   id: 'tvision_charts_web_sketch_down'
  // }
]
