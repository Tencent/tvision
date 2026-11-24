export default {
  title: '不显示图标的拓扑图',
  type: 'topo',
  sync: true,
  tooltip: {
    trigger: 'item',
    formatter: (items) => {
      const content = '节点ID: ' + items.id + '<br />'
      return content
    }
  },
  option: {
    node: {
      maxLabelLen: 80
    }
  }
}
