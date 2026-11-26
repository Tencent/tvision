export default {
  loading: '正在加载设计资源…',
  loadFailed: '加载失败',
  retry: '重试',
  emptyPages: '暂无可预览的设计页面',
  pageList: '页面列表',
  searchPlaceholder: '搜索页面',
  all: '全部',
  collapseSidebar: '收起目录',
  expandSidebar: '展开目录',
  noMatchedPages: '没有匹配的页面',
  untitled: '未命名',
  inspector: {
    label: '图层属性',
    deselect: '取消选中（Esc）',
    style: '样式',
    variant: '变体属性',
    size: '尺寸',
    fills: '填充',
    textColor: '文字颜色',
    radius: '圆角'
  },
  copyName: '复制名称',
  copiedName: '已复制名称',
  copyFailed: '复制失败，请检查浏览器权限',
  zoomOut: '缩小',
  zoomIn: '放大',
  fitCanvas: '适应画布',
  openInFigma: '打开 Figma',
  errors: {
    http: status => `加载失败（${status}）`,
    missingPages: '设计资源清单缺少页面数据',
    legacySchema: '设计资源清单版本不受支持',
    svgParse: 'SVG 解析失败'
  }
}
