export default {
  title: '折线/总线型链路的拓扑图',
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
      maxLabelLen: 130,
      hideLabel: false
    },
    link: {
      curve: {
        direction: { x: 0, y: 1 },
        type: 'bazier'
      },
      curveStyle: 'visio'
    }
  }
}
