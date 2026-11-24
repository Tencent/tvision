export default {
  title: '调用链拓扑图',
  description: '',
  type: 'topo',
  sync: true,
  tooltip: {
    trigger: 'item',
    formatter: (items) => {
      const content = '节点ID: ' + items.id + '<br />'
      return content
    },
    enterable: true
  },
  option: {
    // 如果需要定制节点label的最大长度，在props中增加node配置
    node: {
      maxLabelLen: 130,
      hideLabel: false
    },
    link: {
      curve: {
        direction: { x: 0, y: 1 },
        type: 'bazier'
      }
    }
  }
}

