import TencentBlue from '../assets/TencentBlue?raw' // 腾讯蓝
import HyacinthBlue from '../assets/HyacinthBlue?raw' // 风信子蓝
import PetelotiiYellow from '../assets/PetelotiiYellow?raw' // 金茶花黄

import AgapanthusPurple from '../assets/AgapanthusPurple?raw' // 百子莲紫
import DavidiaGreen from '../assets/DavidiaGreen?raw' // 珙桐绿
import MarigoldOrange from '../assets/MarigoldOrange?raw' // 万寿菊橙
import ViridifloraGreen from '../assets/ViridifloraGreen?raw' // 鸢尾绿

import TencentCloud from '../assets/TencentCloud?raw' // 云控制台
import WechatAds from '../assets/WechatAds?raw' // 微信
import TencentSecurity from '../assets/TencentSecurity?raw' // 腾讯安全
import TCloudTcop from '../assets/TCloudTcop?raw' // 云监控
import DeltaVerse from '../assets/DeltaVerse?raw'
import TencentSurvey from '../assets/TencentSurvey?raw' // 腾讯问卷

export const DEFAULT_THEME = [
  {
    name: 'tvision',
    title: '腾讯蓝',
    subtitle: TencentBlue,
    value: '#0052d9'
  },
  {
    name: 'hyacinth',
    title: '风信子蓝',
    subtitle: HyacinthBlue,
    value: '#0894fa',
    light: [
      '#0894fa', '#4cbf66', '#eebe44', '#ef9035', '#e6615b', '#dd5ca3', '#8e56dd', '#8edbb6',
      '#5ab8fc', '#ace1b8', '#f9e9be', '#f8cda3', '#ee9793', '#e994c3', '#ac84e6', '#d2f1e2',
      '#0264cb', '#1d9a2f', '#cd8a0b', '#dc5e0c', '#c7120e', '#bf1276', '#5d14cd', '#1fc572'
    ]
  },
  {
    name: 'petelotii',
    title: '金花茶黄',
    subtitle: PetelotiiYellow,
    value: '#f3b814',
    light: [
      '#f3b814', '#cc7b3f', '#ca5c41', '#ca4188', '#9c3097', '#5b2d8a', '#6666dd', '#6ea6ec',
      '#fbe8b5', '#e3b796', '#df9c8b', '#db80af', '#db80af', '#8d54c7', '#8f8fe6', '#bfd7f7',
      '#cd8b08', '#b3561e', '#b2301d', '#a3125e', '#a3125e', '#4f1f80', '#1e2ee1', '#3686eb'
    ]
  }
]

export const RECOMMEND_THEMES = {
  title: '主题色板',
  desc: '选择主题色板定制你喜欢的设计风格！',
  options: [
    {
      name: 'davidia',
      title: '珙桐绿',
      subtitle: DavidiaGreen,
      value: '#45c58b',
      light: [
        '#45c58b', '#f4d34a', '#aad643', '#5ec9c8', '#ec9c4d', '#7878e6', '#59abf8', '#be73bf',
        '#a4e2c6', '#faeaa7', '#e1f0bc', '#d1f0ef', '#f6cea6', '#a5a5ee', '#b6dafc', '#dbb3dc',
        '#19994d', '#d6a508', '#6ba814', '#1faaab', '#d5620e', '#3d49e6', '#1a88f8', '#b538b8'
      ]
    },
    {
      name: 'viridiflora',
      title: '鸢尾绿',
      subtitle: ViridifloraGreen,
      value: '#0ed6ca'
    },
    {
      name: 'agapanthus',
      title: '百子莲紫',
      subtitle: AgapanthusPurple,
      value: '#7a5af8',
      light: [
        '#7a5af8', '#5bc8e4', '#f9ab56', '#f7c530', '#73cf68', '#5c7cfd', '#f98062', '#e972c6',
        '#9e87fa', '#d1f0f7', '#fde6cd', '#fce8af', '#d7f1d3', '#96abfe', '#fcc9bd', '#f2acde',
        '#250df9', '#15a6d4', '#f37106', '#e29f06', '#26b01d', '#1f4ffd', '#f93d1d', '#d911a4'
      ]
    },
    {
      name: 'marigold',
      title: '万寿菊橙',
      subtitle: MarigoldOrange,
      value: '#fd853a',
      light: [
        '#fd853a', '#ffd376', '#b5dca9', '#81c2a9', '#ef9e51', '#c47f54', '#9ed4eb', '#6797bf',
        '#fecbaa', '#ffe7b6', '#dceed6', '#dbede6', '#f7cda4', '#deb79f', '#d8edf7', '#a8c3da',
        '#f64302', '#ed9900', '#53c136', '#29aa7b', '#d9600c', '#b05824', '#48b7e5', '#2b76b1'
      ]
    }
  ]
}

export const SCENE_THEMES = {
  title: '场景色板',
  desc: '使用场景色板快速贴近你的业务品牌！',
  options: [
    {
      name: 'tencentcloud',
      title: '云控制台',
      subtitle: TencentCloud,
      value: '#006eff',
      light: ['#006eff', '#29cc85', '#ffbb00', '#655ce6', '#1fc0cc', '#f54e4e', '#ff9c19', '#7dd936', '#e63984', '#9741d9']
    },
    {
      name: 'wechat',
      title: '微信',
      subtitle: WechatAds,
      value: '#07c160',
      light: [
        '#07c160', '#9dd900', '#f99837', '#33acff', '#fad311', '#10ccc9', '#ca6dc3', '#7876ee',
        '#ff6666', '#61da9b', '#d2f27e', '#fcc58e', '#80ccff', '#fff6cd', '#79e6e4', '#da9cd5',
        '#a1a0f0', '#ff9d9d', '#058642', '#79a800', '#bd6f21', '#1a77b7', '#c8a90c', '#0a9795'
      ]
    },
    {
      name: 'tencentsecurity',
      title: '腾讯安全',
      subtitle: TencentSecurity,
      value: '#3179ff',
      light: [
        '#3179ff', '#47d05d', '#f5ae59', '#626fe0', '#33cca7', '#ffcb47', '#e55e66', '#2cccdb',
        '#f48a68', '#9d62e2', '#48aee7', '#d871c7', '#82aeff', '#8fe29c', '#f9ce9a', '#9fa7ec',
        '#83e0ca', '#ffde87', '#ef9da2', '#7fe0e9', '#f8b8a3', '#c39fed', '#8fcef1', '#e7a9dd'
      ],
      dark: [
        '#00b42a', '#30c147', '#f4a547', '#515fdd', '#1dc79e', '#ffcb47', '#d74851', '#14bdcc',
        '#e77754', '#9251df', '#00b42a', '#c95db7', '#5f97ff', '#70da81', '#f7c07e', '#858fe7',
        '#60d8bb', '#ffd364', '#eb8188', '#5bd8e3', '#f7a48a', '#b285e8', '#70c0ed', '#e191d3'
      ]
    },
    {
      name: 'tcloudtcop',
      title: '云监控',
      subtitle: TCloudTcop,
      value: '#529dff',
      light: ['#529dff', '#78bd6d', '#63cdd6', '#dbba37', '#7269f0', '#37bf86', '#ff7f47', '#f54e4e', '#a463d6', '#db4b8e']
    },
    {
      name: 'deltaverse',
      title: 'DeltaVerse',
      subtitle: DeltaVerse,
      value: '#ff8f6c',
      light: [
        '#ff8f6c', '#6690f1', '#59cef5', '#b691ff', '#4eb596', '#fcc04d', '#a5cf67', '#6b7b9c',
        '#de6139', '#4674dd', '#26b3e3', '#9c70f3', '#289574', '#e49c11', '#75a232', '#556586',
        '#b14320', '#2f59c3', '#0495c7', '#7d48e8', '#16795b', '#b77903', '#537f11', '#43516f'
      ]
    },
    {
      name: 'tencentsurvey',
      title: '腾讯问卷',
      subtitle: TencentSurvey,
      value: '#0F6BFF',
      light: [
        '#0f6bff', '#00c4ff', '#00cd9d', '#6ace14', '#fac916', '#ff9a37', '#fc7549', '#7079f6',
        '#7dafff', '#c3e9ff', '#c1f3dd', '#ccf5aa', '#fff5e5', '#ffdabe', '#ffb8a3', '#c1c4ff',
        '#0040c8', '#0081a9', '#008766', '#418600', '#cea500', '#b26200', '#a5360e', '#464fcb'
      ]
    }
  ]
}
