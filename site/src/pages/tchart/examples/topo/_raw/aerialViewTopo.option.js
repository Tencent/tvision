export default {
  title: '鸟瞰图',
  description: '',
  type: 'topo',
  sync: true,
  tooltip: {
    trigger: 'item',
    formatter: (items) => {
      const content = '节点ID: ' + items.id + '<br />'
      return content
    }
  },
  option: {}
}
