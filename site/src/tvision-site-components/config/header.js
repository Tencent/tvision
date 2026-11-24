import vueIcon from '../images/vue-logo.svg?url';
import tchartIcon from '../images/tchart.png?url';

// import reactIcon from '../images/react-logo.svg?url';
// import wxIcon from '../images/wx-logo.svg?url';
// import qqIcon from '../images/qq-logo.svg?url';
// import taroIcon from '../images/taro-logo.png?url';
// import flutterIcon from '../images/flutter-logo.svg?url';

const headerList = [
  {
    name: '设计',
    path: '/design',
    type: 'main',
    target: '_self',
  },
  {
    name: '图表组件',
    path: '/tchart/chart/overview',
    type: 'base',
    target: '_self',
  },
  {
    name: 'API 文档',
    path: '/tchart/docs/option/title',
    type: 'main',
    target: '_self',
  },
  {
    name: '资源',
    path: '/source',
    type: 'main',
    target: '_self',
  },
  {
    name: '关于',
    path: '/about',
    type: 'main',
    target: '_self',
  },
];

const baseComponentTools = {
  links: [
    // {
    //   name: 'Echarts-TVision迁移工具',
    //   desc: '一键生成从 ECharts 平滑迁移到 TVision 的图表配色方案',
    //   icon: vueIcon,
    //   path: '/transfer',
    //   status: 0,
    // },
  ]
}


const baseComponentsLinks = {
  links: [
    {
      name: '桌面图表库',
      desc: '腾讯自研的高性能桌面图表库',
      icon: tchartIcon,
      path: '/tchart/',
      status: 2,
      links: [
        { name: '简介', path: 'intro' },
        { name: '示例', path: 'chart' }, // react vue vuenext
        { name: '文档', path: 'docs' },
      ]
    },
  ],
};

const baseComponentPrefix = ['vue', 'react', 'mobile-vue', 'mobile-react', 'vue-next', 'flutter', 'miniprogram'];

export default {
  headerList,
  baseComponentTools,
  baseComponentsLinks,
  baseComponentPrefix,
};
