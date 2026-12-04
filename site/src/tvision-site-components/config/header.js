import tchartIcon from '../images/tchart.png?url'
import relationChartIcon from '../images/tvision-relation.png?url'
import mobileChartIcon from '../images/tvision-mobile.png?url'
import chart3dIcon from '../images/tvision-3d.png?url'
import { getSiteNavigation } from './navigation'

// import reactIcon from '../images/react-logo.svg?url';
// import wxIcon from '../images/wx-logo.svg?url';
// import qqIcon from '../images/qq-logo.svg?url';
// import taroIcon from '../images/taro-logo.png?url';
// import flutterIcon from '../images/flutter-logo.svg?url';

const { chartComponents } = getSiteNavigation(location.hostname, import.meta.env.VITE_INTERNAL_HOSTS)

const headerList = [
  {
    name: '设计语言',
    path: '/design',
    type: 'link',
    target: '_self'
  },
  {
    name: '设计资源',
    path: '/source',
    type: 'link',
    target: '_self'
  },
  {
    name: '图表组件',
    ...chartComponents,
    groups: [
      {
        name: '桌面图表库',
        desc: '腾讯自研的高性能桌面图表库',
        icon: tchartIcon,
        path: '/tchart/',
        status: 2,
        links: [
          { name: '简介', path: 'intro' },
          { name: '示例', path: 'chart' },
          { name: '文档', path: 'docs' }
        ]
      },
      {
        name: '关系图表库',
        desc: '聚焦关系数据的可视化分析',
        icon: relationChartIcon,
        status: -1,
        links: [{ name: '示例', path: 'https://tvision.woa.com/old/docs/t3/start', target: '_blank' }]
      },
      {
        name: '移动图表库',
        desc: '贴合移动端特性的可视化解决方案',
        icon: mobileChartIcon,
        status: -1,
        links: [{ name: '示例', path: 'https://tvision.woa.com/old/docs/t4/examples/line', target: '_blank' }]
      },
      {
        name: '3D图表库',
        desc: '低门槛、可配置的3D可视化组件',
        icon: chart3dIcon,
        status: -1,
        links: [{ name: '示例', path: 'https://tvision.woa.com/old/docs/t5/layer/chart-pie', target: '_blank' }]
      }
    ],
    target: '_self'
  },
  {
    name: 'API 文档',
    path: '/tchart/docs/option/title',
    type: 'link',
    target: '_self'
  },
  {
    name: '关于',
    path: '/about',
    type: 'link',
    target: '_self'
  }
]

const baseComponentPrefix = ['vue', 'react', 'mobile-vue', 'mobile-react', 'vue-next', 'flutter', 'miniprogram']

export default {
  headerList,
  baseComponentPrefix
}
