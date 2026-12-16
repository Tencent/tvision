export function createOptions () {
  return {
    animation: true,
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
}

function drawTopology (chart) {
  chart.network.registerImages([
    {
      id: 'application',
      path: 'M48.872727 446.836364C23.272727 446.836364 0 425.890909 0 397.963636v-349.090909C0 20.945455 20.945455 0 48.872727 0h351.418182c25.6 0 48.872727 20.945455 48.872727 48.872727v351.418182c0 25.6-20.945455 48.872727-48.872727 48.872727H48.872727zM623.709091 446.836364c-25.6 0-48.872727-20.945455-48.872727-48.872728v-349.090909c0-25.6 20.945455-48.872727 48.872727-48.872727h351.418182c27.927273 0 48.872727 20.945455 48.872727 48.872727v351.418182c0 25.6-20.945455 48.872727-48.872727 48.872727H623.709091zM48.872727 1024C20.945455 1024 0 1003.054545 0 975.127273V623.709091c0-25.6 20.945455-48.872727 48.872727-48.872727h351.418182c25.6 0 48.872727 20.945455 48.872727 48.872727v351.418182c0 25.6-20.945455 48.872727-48.872727 48.872727H48.872727zM623.709091 1024c-25.6 0-48.872727-20.945455-48.872727-48.872727V623.709091c0-25.6 20.945455-48.872727 48.872727-48.872727h351.418182c25.6 0 48.872727 20.945455 48.872727 48.872727v351.418182c0 25.6-20.945455 48.872727-48.872727 48.872727H623.709091z',
      color: '#AAAAAA',
      width: 32,
      height: 32.0
    }
  ])
  chart.network.registerImages([
    {
      id: 'database',
      path: 'M170.666667 798.464V262.101333C170.666667 235.178667 192.512 213.333333 219.434667 213.333333h585.130666C831.488 213.333333 853.333333 235.178667 853.333333 262.101333v536.362667c0 26.922667-21.845333 48.768-48.768 48.768H219.434667A48.768 48.768 0 0 1 170.666667 798.464z m48.768-146.261333v146.261333h585.130666v-146.261333H219.434667z m0-48.768h585.130666v-146.304H219.434667v146.304z m0-195.072h585.130666V262.101333H219.434667V408.32z m73.130666-97.493334h97.536a24.362667 24.362667 0 1 1 0 48.768H292.565333a24.362667 24.362667 0 1 1 0-48.768z m0 195.029334h97.536a24.362667 24.362667 0 1 1 0 48.768H292.565333a24.362667 24.362667 0 0 1 0-48.768z m0 195.072h97.536a24.362667 24.362667 0 0 1 0 48.725333H292.565333a24.362667 24.362667 0 0 1 0-48.725333z',
      color: '#AAAAAA',
      width: 32,
      height: 32.0
    }
  ])
  const linkColor = chart.optionManager.isDarkTheme() ? 'rgba(255, 255, 255, 0.5)' : 'rgba(24, 24, 24, 0.3)'
  const nodeAndLink = [
    {
      group: 'nodes',
      data: { id: 'n0', name: 'skywalk-watch', selectable: true, animation: false },
      position: { x: 100, y: 100 },
      style: {
        width: 40,
        height: 40,
        image: 'application',
        color: '#0052D9',
        borer: 2,
        imageStyle: 'auto',
        labelOffset: { y: 20 }
      },
      property: { type: 'server' }
    },
    {
      group: 'nodes',
      data: { id: 'n1', name: 'skywalk-agent', selectable: true },
      position: { x: 300, y: 300 },
      style: {
        width: 60,
        height: 60,
        image: 'database',
        color: '#0052D9',
        border: 2,
        imageStyle: 'auto',
        background: {}
      },
      property: { type: 'cpu' }
    },
    {
      group: 'nodes',
      data: { id: 'n2', name: 'skywalk-agent2' },
      position: { x: 500, y: 100 },
      style: {
        width: 60,
        height: 60,
        image: 'application',
        color: '#0052D9',
        imageStyle: 'auto',
        background: {}
      }
    },
    {
      group: 'nodes',
      data: { id: 'n3', name: 'skywalk-agent3' },
      position: { x: 300, y: 500 },
      style: {
        width: 100,
        height: 100,
        image: 'database',
        color: '#029CD4',
        border: 2,
        imageStyle: 'auto',
        background: {}
      }
    },
    {
      group: 'nodes',
      data: { id: 'n4', name: 'skywalk-agent4', animation: false },
      position: { x: 200, y: 600 },
      style: {
        width: 60,
        height: 60,
        image: 'application',
        color: '#029CD4',
        border: 2,
        imageStyle: 'auto',
        background: {}
      }
    },
    {
      group: 'nodes',
      data: { id: 'n5', name: 'skywalk-agent5', animation: false },
      position: { x: 400, y: 600 },
      style: {
        width: 60,
        height: 60,
        image: 'database',
        color: '#029CD4',
        border: 2,
        imageStyle: 'auto',
        background: {}
      }
    },
    {
      group: 'nodes',
      data: { id: 'n7', name: 'skywalk-agent-v1' },
      position: { x: 300, y: 300 },
      style: {
        width: 60,
        height: 60,
        image: 'database',
        color: '#0052D9',
        border: 2,
        imageStyle: 'auto',
        background: {}
      },
      property: { type: 'cpu' }
    },
    {
      group: 'nodes',
      data: { id: 'n8', name: 'skywalk-agent-v2' },
      position: { x: 300, y: 300 },
      style: {
        width: 60,
        height: 60,
        image: 'database',
        color: '#0052D9',
        border: 2,
        imageStyle: 'auto',
        background: {}
      },
      property: { type: 'cpu' }
    },
    {
      group: 'nodes',
      data: { id: 'n9', name: 'skywalk-agent-v3' },
      position: { x: 300, y: 300 },
      style: {
        width: 60,
        height: 60,
        image: 'database',
        color: '#0052D9',
        border: 2,
        imageStyle: 'auto',
        background: {}
      },
      property: { type: 'cpu' }
    },
    {
      group: 'nodes',
      data: { id: 'n10', name: 'skywalk-agent-v4' },
      position: { x: 300, y: 300 },
      style: {
        width: 60,
        height: 60,
        image: 'database',
        color: '#0052D9',
        border: 2,
        imageStyle: 'auto',
        background: {}
      },
      property: { type: 'cpu' }
    },
    {
      group: 'edges',
      data: { id: 'e0', source: 'n0', target: 'n1', selectable: true },
      style: { color: linkColor, width: 1 }
    },
    {
      group: 'edges',
      data: { id: 'e1', name: 'e1111111', source: 'n1', target: 'n2' },
      style: { color: linkColor, width: 1 }
    },
    {
      group: 'edges',
      data: { id: 'e2', name: 'e222222', source: 'n1', target: 'n3' },
      style: { color: linkColor, width: 1, curveStyle: 'visio' }
    },
    {
      group: 'edges',
      data: { id: 'e3', source: 'n3', target: 'n4' },
      style: { color: linkColor, width: 1 }
    },
    {
      group: 'edges',
      data: { id: 'e4', source: 'n3', target: 'n5' },
      style: { color: linkColor, width: 1 }
    },
    {
      group: 'edges',
      data: { id: 'e6', source: 'n4', target: 'n5' },
      style: { color: linkColor, width: 1 }
    },
    {
      group: 'edges',
      data: { id: 'e8', source: 'n1', target: 'n7' },
      style: { color: linkColor, width: 1 }
    },
    {
      group: 'edges',
      data: { id: 'e9', source: 'n1', target: 'n8' },
      style: { color: linkColor, width: 1 }
    },
    {
      group: 'edges',
      data: { id: 'e10', source: 'n1', target: 'n9' },
      style: { color: linkColor, width: 1 }
    },
    {
      group: 'edges',
      data: { id: 'e11', source: 'n1', target: 'n10' },
      style: { color: linkColor, width: 1 }
    },
    {
      group: 'edges',
      data: { id: 'e8', source: 'n6', target: 'n6' },
      style: { color: linkColor, width: 1 }
    } // 回环链路
  ]
  chart.network.add(nodeAndLink)
  chart.network.layout('dagre', { rankDir: 'LR' }, { alignHCenter: false, alignVCenter: true })
}

// 三套入口和编辑器都会调用；拓扑 network 在首次 setOption 时创建，延迟到微任务再绘制
export function draw (chart) {
  queueMicrotask(() => {
    if (chart.container?.isConnected && chart.network) drawTopology(chart)
  })
}
