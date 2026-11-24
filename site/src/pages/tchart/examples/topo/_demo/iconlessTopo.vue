<template>
  <div class="tvision-demo__container">
    <div class="tvision-demo__body">
      <tvision-charts class="tvision-demo__content" chartType="topo" :options="options" :theme="theme"
        :onChartReady="renderTopo" :onChartUpdated="renderTopo" />

    </div>
  </div>
</template>

<script lang="jsx">

export default {
  props: ['theme'],
  data () {
    return {
      options: {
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
    }
  },
  methods: {
    renderTopo (chart) {
      this.$nextTick(() => {
        chart.network.registerImages([
          {
            id: 'application',
            path: 'M48.872727 446.836364C23.272727 446.836364 0 425.890909 0 397.963636v-349.090909C0 20.945455 20.945455 0 48.872727 0h351.418182c25.6 0 48.872727 20.945455 48.872727 48.872727v351.418182c0 25.6-20.945455 48.872727-48.872727 48.872727H48.872727zM623.709091 446.836364c-25.6 0-48.872727-20.945455-48.872727-48.872728v-349.090909c0-25.6 20.945455-48.872727 48.872727-48.872727h351.418182c27.927273 0 48.872727 20.945455 48.872727 48.872727v351.418182c0 25.6-20.945455 48.872727-48.872727 48.872727H623.709091zM48.872727 1024C20.945455 1024 0 1003.054545 0 975.127273V623.709091c0-25.6 20.945455-48.872727 48.872727-48.872727h351.418182c25.6 0 48.872727 20.945455 48.872727 48.872727v351.418182c0 25.6-20.945455 48.872727-48.872727 48.872727H48.872727zM623.709091 1024c-25.6 0-48.872727-20.945455-48.872727-48.872727V623.709091c0-25.6 20.945455-48.872727 48.872727-48.872727h351.418182c25.6 0 48.872727 20.945455 48.872727 48.872727v351.418182c0 25.6-20.945455 48.872727-48.872727 48.872727H623.709091z',
            color: '#AAAAAA',
            width: 32,
            height: 32
          }
        ])
        chart.network.registerImages([
          {
            id: 'database',
            path: 'M170.666667 798.464V262.101333C170.666667 235.178667 192.512 213.333333 219.434667 213.333333h585.130666C831.488 213.333333 853.333333 235.178667 853.333333 262.101333v536.362667c0 26.922667-21.845333 48.768-48.768 48.768H219.434667A48.768 48.768 0 0 1 170.666667 798.464z m48.768-146.261333v146.261333h585.130666v-146.261333H219.434667z m0-48.768h585.130666v-146.304H219.434667v146.304z m0-195.072h585.130666V262.101333H219.434667V408.32z m73.130666-97.493334h97.536a24.362667 24.362667 0 1 1 0 48.768H292.565333a24.362667 24.362667 0 1 1 0-48.768z m0 195.029334h97.536a24.362667 24.362667 0 1 1 0 48.768H292.565333a24.362667 24.362667 0 0 1 0-48.768z m0 195.072h97.536a24.362667 24.362667 0 0 1 0 48.725333H292.565333a24.362667 24.362667 0 0 1 0-48.725333z',
            color: '#AAAAAA',
            width: 32,
            height: 32
          }
        ])
        const nodeAndLink = [
          { group: 'nodes', data: { id: 'n0', name: 'watch', selectable: true, animation: false }, labels: [{ text: 'watch', textStyle: { fontSize: '12px' }, color: 'rgba(0,0,0,0.6)' }], position: { x: 100, y: 100 }, style: { width: 20, height: 20, color: '#0052D9', borer: 2, imageStyle: 'auto' }, property: { type: 'server' } },
          { group: 'nodes', data: { id: 'n1', name: 'agent', grabbable: false, selectable: false }, labels: [{ text: 'agent', textStyle: { fontSize: '12px' }, color: 'rgba(0,0,0,0.6)' }], position: { x: 300, y: 300 }, style: { width: 20, height: 20, color: '#0052D9', border: 2, imageStyle: 'auto' }, property: { type: 'cpu' } },
          { group: 'nodes', data: { id: 'n2', name: 'agent2' }, labels: [{ text: 'agent2', textStyle: { fontSize: '12px' }, color: 'rgba(0,0,0,0.6)' }], position: { x: 500, y: 100 }, style: { width: 20, height: 20, imageStyle: 'auto', color: '#0052D9' } },
          { group: 'nodes', data: { id: 'n3', name: 'agent3' }, labels: [{ text: 'agent3', textStyle: { fontSize: '12px' }, color: 'rgba(0,0,0,0.6)' }], position: { x: 300, y: 500 }, style: { width: 20, height: 20, color: '#0052D9', border: 2, imageStyle: 'auto' } },
          { group: 'nodes', data: { id: 'n4', name: 'agent4', animation: false }, labels: [{ text: 'agent4', textStyle: { fontSize: '12px' }, color: 'rgba(0,0,0,0.6)' }], position: { x: 200, y: 600 }, style: { width: 20, height: 20, color: '#0052D9', border: 2, imageStyle: 'auto' } },
          { group: 'nodes', data: { id: 'n5', name: 'agent5', animation: false }, labels: [{ text: 'agent5', textStyle: { fontSize: '12px' }, color: 'rgba(0,0,0,0.6)' }], position: { x: 400, y: 600 }, style: { width: 20, height: 20, color: '#0052D9', border: 2, imageStyle: 'auto' } },
          { group: 'nodes', data: { id: 'n6', name: 'agent6', animation: false }, labels: [{ text: 'agent6', textStyle: { fontSize: '12px' }, color: 'rgba(0,0,0,0.6)' }], position: { x: 400, y: 400 }, style: { width: 20, height: 20, color: '#0052D9', border: 2, imageStyle: 'auto' } },
          { group: 'nodes', data: { id: 'n7', name: 'agent-v1' }, labels: [{ text: 'agent-v1', textStyle: { fontSize: '12px' }, color: 'rgba(0,0,0,0.6)' }], position: { x: 300, y: 300 }, style: { width: 20, height: 20, color: '#029CD4', border: 2, imageStyle: 'auto' }, property: { type: 'cpu' } },
          { group: 'nodes', data: { id: 'n8', name: 'agent-v2' }, labels: [{ text: 'agent-v2', textStyle: { fontSize: '12px' }, color: 'rgba(0,0,0,0.6)' }], position: { x: 300, y: 300 }, style: { width: 20, height: 20, color: '#029CD4', border: 2, imageStyle: 'auto' }, property: { type: 'cpu' } },
          { group: 'nodes', data: { id: 'n9', name: 'agent-v3' }, labels: [{ text: 'agent-v3', textStyle: { fontSize: '12px' }, color: 'rgba(0,0,0,0.6)' }], position: { x: 300, y: 300 }, style: { width: 30, height: 30, color: '#2BA471', border: 2, imageStyle: 'auto' }, property: { type: 'cpu' } },
          { group: 'nodes', data: { id: 'n10', name: 'agent-v4' }, labels: [{ text: 'agent-v4', textStyle: { fontSize: '12px' }, color: 'rgba(0,0,0,0.6)' }], position: { x: 300, y: 300 }, style: { width: 30, height: 30, color: '#2BA471', border: 2, imageStyle: 'auto' }, property: { type: 'cpu' } },
          { group: 'edges', data: { id: 'e0', name: '', source: 'n0', target: 'n1', selectable: false }, style: { color: 'rgba(24, 24, 24, 0.1)', width: 1 } },
          { group: 'edges', data: { id: 'e1', name: '', source: 'n1', target: 'n2' }, style: { color: 'rgba(24, 24, 24, 0.1)', width: 1 } },
          { group: 'edges', data: { id: 'e2', name: '', source: 'n1', target: 'n3' }, style: { color: 'rgba(24, 24, 24, 0.1)', width: 1 } },
          { group: 'edges', data: { id: 'e3', name: '', source: 'n3', target: 'n4' }, style: { color: 'rgba(24, 24, 24, 0.1)', width: 1 } },
          { group: 'edges', data: { id: 'e4', source: 'n3', target: 'n5' }, style: { color: 'rgba(24, 24, 24, 0.1)', width: 1 } },
          { group: 'edges', data: { id: 'e6', source: 'n4', target: 'n5' }, style: { color: 'rgba(24, 24, 24, 0.1)', width: 1 } },
          { group: 'edges', data: { id: 'e7', source: 'n2', target: 'n6' }, style: { color: 'rgba(24, 24, 24, 0.1)', width: 1 } },
          { group: 'edges', data: { id: 'e8', source: 'n1', target: 'n7' }, style: { color: 'rgba(24, 24, 24, 0.1)', width: 1 } },
          { group: 'edges', data: { id: 'e9', source: 'n1', target: 'n8' }, style: { color: 'rgba(24, 24, 24, 0.1)', width: 1 } },
          { group: 'edges', data: { id: 'e10', source: 'n1', target: 'n9' }, style: { color: 'rgba(24, 24, 24, 0.1)', width: 1 } },
          { group: 'edges', data: { id: 'e11', source: 'n1', target: 'n10' }, style: { color: 'rgba(24, 24, 24, 0.1)', width: 1 } },
          { group: 'edges', data: { id: 'e8', source: 'n6', target: 'n6' }, style: { color: 'rgba(24, 24, 24, 0.1)', width: 1 } } // 回环链路
        ]
        chart.network.add(nodeAndLink)
        chart.network.layout('FruchtermanLayout')
      })
    }
  }
}
</script>

<style lang="less">
.tvision-demo {
  &__container {
    transition: all .3s;
  }

  &__toolbar {
    position: relative;
    height: 40px;
  }

  &__theme {
    position: absolute;
    bottom: 0;
    right: 16px;
  }

  &__body {
    padding: 8px 32px 16px;
  }

  &__content {
    height: 350px;
  }
}
</style>
