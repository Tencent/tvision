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
        title: '支持子网和分组的拓扑图',
        description: '',
        type: 'topo',
        sync: true,
        option: {}
      }
    }
  },
  methods: {
    renderTopo (chart) {
      this.$nextTick(() => {
        chart.network.registerImages([
          {
            id: 'cdn',
            path: 'M851.6 661.5l-3.1-306.7c-0.1-6-0.9-11.8-2.3-17.4l-0.1-8.7c-0.1-8.9-4.9-17.1-12.7-21.5l-7.6-4.3c-4.2-4-9-7.5-14.1-10.4L544.5 141.8c-5.2-2.9-10.6-5.2-16.3-6.7l-8.4-4.7c-7.8-4.4-17.3-4.3-25 0.3l-10 5.9c-4.4 1.6-8.7 3.5-12.9 6L208 298.5c-4.1 2.4-7.9 5.2-11.4 8.4l-11.5 6.8c-7.7 4.5-12.4 12.8-12.3 21.8l0.2 16.5c-0.4 3.2-0.6 6.4-0.6 9.6l3.1 306.7c0 3.2 0.3 6.5 0.7 9.6l0.2 17.4c0.1 8.9 4.9 17.1 12.7 21.5l15.1 8.5c2.6 1.9 5.3 3.7 8.1 5.3l267.1 150.7c2.8 1.6 5.8 3 8.7 4.2l14.4 8.1c3.8 2.2 8 3.2 12.3 3.2 4.4 0 8.8-1.2 12.7-3.5l11.5-6.8c4.4-1.6 8.8-3.5 12.9-6l264.1-156c4.1-2.4 8-5.3 11.5-8.4l9.9-5.9c7.7-4.5 12.4-12.8 12.3-21.8l-0.1-9.6c1.4-5.5 2.1-11.3 2-17.3z m-55 14.9L519.1 840.3c-3.3 0.6-6.8 0.4-10.1-0.5L232.6 684c-3.1-2.9-5.4-6.7-6.4-10.9L223 355.8c0.8-3.3 2.3-6.5 4.5-9.1l277.4-163.9c1.3-0.2 2.7-0.4 4-0.4 0.5 0 1.1 0 1.6 0.1l283.8 160.1c0.7 1 1.4 2.1 1.9 3.2l3.3 325.8c-0.7 1.7-1.8 3.3-2.9 4.8zM681.7 426.2c-0.1-8.9-4.9-17.1-12.7-21.5L472.4 293.8c-12-6.8-27.3-2.5-34.1 9.5s-2.5 27.3 9.5 34.1l184 103.8 2.1 211.2c0.1 13.7 11.3 24.7 25 24.7h0.3c13.8-0.1 24.9-11.4 24.7-25.2l-2.2-225.7zM565.9 493.6c-0.1-8.9-4.9-17.1-12.7-21.5L360.8 363.6c-4.4-3.7-10.1-5.9-16.3-5.8-13.8 0.1-24.9 11.4-24.7 25.2l2.3 225.7c0.1 8.9 4.9 17.1 12.7 21.5L531.2 741c0.1 0 0.1 0.1 0.2 0.1 3.9 2.2 8.1 3.2 12.3 3.2 8.7 0 17.2-4.6 21.8-12.7 3.1-5.5 3.9-11.7 2.7-17.4l-2.3-220.6z m-195.7-67.3L516 508.5l1.7 167.5-145.8-82.2-1.7-167.5z',
            color: '#8a8a8a',
            width: 24,
            height: 24.0
          },
          {
            id: 'subnet',
            path: 'M659.2 67.648a64 64 0 0 1 64 64V302.08h167.936a64 64 0 0 1 64 64v526.272a64 64 0 0 1-64 64H364.8a64 64 0 0 1-64-64V721.92H132.8a64 64 0 0 1-64-64V131.648a64 64 0 0 1 64-64H659.2z m104.384 361.92h-40.448l0.064 228.352a64 64 0 0 1-64 64H428.288v42.88a64 64 0 0 0 56.576 63.616l7.488 0.448h271.232a64 64 0 0 0 63.552-56.576l0.448-7.424V493.568a64 64 0 0 0-56.512-63.552l-7.488-0.448z',
            color: '#1296db',
            width: 24,
            height: 24.0
          },
          {
            id: 'attachment',
            path: 'M939.52 331.38A465.39 465.39 0 1 0 976 512a462.4 462.4 0 0 0-36.48-180.62zM512 896c-211.74 0-384-172.26-384-384a382.29 382.29 0 0 1 90.31-247.12l540.81 540.81A382.29 382.29 0 0 1 512 896z m302.65-147.92L275.92 209.35A382.1 382.1 0 0 1 512 128c211.74 0 384 172.26 384 384a382.1 382.1 0 0 1-81.35 236.08z',
            color: '#d81e06',
            width: 12,
            height: 12
          }
        ])
        chart.network.add([
        {
          group: 'groups',
          data: {
            id: 'layer-access',
            name: '接入层',
            collapsed: false,
          },
          style: {
            image: 'subnet',
            width: 1000,
            height: 100,
            border: 3,
            color: 'rgba(24,24,24,0.15)',
            lineDash: [4, 4],
          },
        },
        {
          group: 'groups',
          data: {
            id: 'layer-relay',
            name: '中继层',
            collapsed: false,
          },
          style: {
            image: 'subnet',
            width: 1000,
            height: 100,
            border: 3,
            color: 'rgba(24,24,24,0.15)',
            lineDash: [4, 4],
          },
        },
        {
          group: 'groups',
          data: {
            id: 'layer-aggregation',
            name: '汇聚层',
            collapsed: false,
          },
          style: {
            image: 'subnet',
            width: 1000,
            height: 100,
            border: 3,
            color: 'rgba(24,24,24,0.15)',
            lineDash: [4, 4],
          },
        },
        {
          group: 'groups',
          data: {
            id: 'layer-origin',
            name: '外部服务层',
            collapsed: false,
          },
          style: {
            image: 'subnet',
            width: 1000,
            height: 100,
            border: 3,
            color: 'rgba(24,24,24,0.15)',
            lineDash: [4, 4],
          },
        },
        {
          group: 'groups',
          data: {
            id: 'layer-other',
            name: '其他',
            collapsed: false,
          },
          style: {
            image: 'subnet',
            width: 1000,
            height: 100,
            border: 3,
            color: 'rgba(24,24,24,0.15)',
            lineDash: [4, 4],
          },
        },
        {
          group: 'nodes',
          data: {
            id: 'node-1',
            parentId: 'layer-relay',
            name: '节点-1',
          },
          position: { x: 350, y: 520 },
          style: {
            width: 60,
            height: 60,
            image: 'cdn',
            imageStyle: 'auto',
            color: '#029CD4',
          },
        },
        {
          group: 'nodes',
          data: {
            id: 'node-2',
            parentId: 'layer-access',
            name: '节点-2',
          },
          position: { x: 350, y: 100 },
          style: {
            width: 60,
            height: 60,
            image: 'cdn',
            imageStyle: 'auto',
            color: '#0052D9',
          },
        },
        {
          group: 'nodes',
          data: {
            id: 'node-3',
            parentId: 'layer-aggregation',
            name: '节点-3',
          },
          position: { x: 550, y: 840 },
          style: {
            width: 60,
            height: 60,
            image: 'cdn',
            imageStyle: 'auto',
            color: '#2BA471',
          },
        },
        {
          group: 'nodes',
          data: {
            id: 'node-4',
            parentId: 'layer-aggregation',
            name: '节点-4',
          },
          position: { x: 350, y: 840 },
          style: {
            width: 60,
            height: 60,
            image: 'cdn',
            imageStyle: 'auto',
            color: '#2BA471',
          },
        },
        {
          group: 'nodes',
          data: {
            id: 'node-5',
            parentId: 'layer-access',
            name: '节点-5',
          },
          position: { x: 150, y: 250 },
          style: {
            width: 60,
            height: 60,
            image: 'cdn',
            imageStyle: 'auto',
            color: '#0052D9',
          },
        },
        {
          group: 'nodes',
          data: {
            id: 'node-6',
            parentId: 'layer-access',
            name: '节点-6',
          },
          position: { x: 350, y: 250 },
          style: {
            width: 60,
            height: 60,
            image: 'cdn',
            imageStyle: 'auto',
            color: '#0052D9',
          },
        },
        {
          group: 'nodes',
          data: {
            id: 'node-7',
            parentId: 'layer-relay',
            name: '节点-7',
          },
          position: { x: 150, y: 520 },
          style: {
            width: 60,
            height: 60,
            image: 'cdn',
            imageStyle: 'auto',
            color: '#029CD4',
          },
        },
        {
          group: 'nodes',
          data: {
            id: 'node-8',
            parentId: 'layer-relay',
            name: '节点-8',
          },
          position: { x: 150, y: 670 },
          style: {
            width: 60,
            height: 60,
            image: 'cdn',
            imageStyle: 'auto',
            color: '#029CD4',
          },
        },
        {
          group: 'nodes',
          data: {
            id: 'node-9',
            parentId: 'layer-aggregation',
            name: '节点-9',
          },
          position: { x: 150, y: 840 },
          style: {
            width: 60,
            height: 60,
            image: 'cdn',
            imageStyle: 'auto',
            color: '#2BA471',
          },
        },
        {
          group: 'nodes',
          data: {
            id: 'node-10',
            parentId: 'layer-access',
            name: '节点-10',
          },
          position: { x: 150, y: 100 },
          style: {
            width: 60,
            height: 60,
            image: 'cdn',
            imageStyle: 'auto',
            color: '#0052D9',
          },
        },
        {
          group: 'nodes',
          data: {
            id: 'node-11',
            parentId: 'layer-origin',
            name: '节点-11',
          },
          position: { x: 150, y: 1110 },
          style: {
            width: 60,
            height: 60,
            image: 'cdn',
            imageStyle: 'auto',
            color: '#F5BA18',
          },
        },
        {
          group: 'nodes',
          data: {
            id: 'node-12',
            parentId: 'layer-origin',
            name: '节点-12',
          },
          position: { x: 350, y: 1110 },
          style: {
            width: 60,
            height: 60,
            image: 'cdn',
            imageStyle: 'auto',
            color: '#F5BA18',
          },
        },
        {
          group: 'nodes',
          data: {
            id: 'node-13',
            parentId: 'layer-origin',
            name: '节点-13',
          },
          position: { x: 550, y: 1110 },
          style: {
            width: 60,
            height: 60,
            image: 'cdn',
            imageStyle: 'auto',
            color: '#F5BA18',
          },
        },
        {
          group: 'edges',
          data: {
            id: 'edge-1',
            source: 'node-1',
            target: 'node-4',
            name: '请求',
          },
          style: {
            color: 'rgba(24,24,24,0.3)',
            width: 1,
          },
        },
        {
          group: 'edges',
          data: {
            id: 'edge-2',
            source: 'node-5',
            target: 'node-1',
            name: '请求',
          },
          style: {
            color: 'rgba(24,24,24,0.3)',
            width: 1,
          },
        },
        {
          group: 'edges',
          data: {
            id: 'edge-3',
            source: 'node-5',
            target: 'node-7',
            name: '请求',
          },
          style: {
            color: 'rgba(24,24,24,0.3)',
            width: 1,
          },
        },
        {
          group: 'edges',
          data: {
            id: 'edge-4',
            source: 'node-6',
            target: 'node-1',
            name: '请求',
          },
          style: {
            color: 'rgba(24,24,24,0.3)',
            width: 1,
          },
        },
        {
          group: 'edges',
          data: {
            id: 'edge-5',
            source: 'node-6',
            target: 'node-7',
            name: '请求',
          },
          style: {
            color: 'rgba(24,24,24,0.3)',
            width: 1,
          },
        },
        {
          group: 'edges',
          data: {
            id: 'edge-6',
            source: 'node-9',
            target: 'node-13',
            name: '请求',
          },
          style: {
            color: 'rgba(24,24,24,0.3)',
            width: 1,
          },
        },
        {
          group: 'edges',
          data: {
            id: 'edge-7',
            source: 'node-4',
            target: 'node-11',
            name: '请求',
          },
          style: {
            color: 'rgba(24,24,24,0.3)',
            width: 1,
          },
        },
        {
          group: 'edges',
          data: {
            id: 'edge-8',
            source: 'node-3',
            target: 'node-11',
            name: '请求',
          },
          style: {
            color: 'rgba(24,24,24,0.3)',
            width: 1,
          },
        },
        {
          group: 'edges',
          data: {
            id: 'edge-9',
            source: 'node-2',
            target: 'node-5',
            name: '组内调用',
          },
          style: {
            color: 'rgba(24,24,24,0.3)',
            width: 1,
          },
        },
        {
          group: 'edges',
          data: {
            id: 'edge-10',
            source: 'node-2',
            target: 'node-6',
            name: '组内调用',
          },
          style: {
            color: 'rgba(24,24,24,0.3)',
            width: 1,
          },
        },
        {
          group: 'edges',
          data: {
            id: 'edge-11',
            source: 'node-7',
            target: 'node-8',
            name: '组内调用',
          },
          style: {
            color: 'rgba(24,24,24,0.3)',
            width: 1,
          },
        },
        {
          group: 'edges',
          data: {
            id: 'edge-12',
            source: 'node-8',
            target: 'node-9',
            name: '组内调用',
          },
          style: {
            color: 'rgba(24,24,24,0.3)',
            width: 1,
          },
        },
        {
          group: 'edges',
          data: {
            id: 'edge-13',
            source: 'node-10',
            target: 'node-5',
            name: '组内调用',
          },
          style: {
            color: 'rgba(24,24,24,0.3)',
            width: 1,
          },
        },
        {
          group: 'edges',
          data: {
            id: 'edge-14',
            source: 'node-10',
            target: 'node-6',
            name: '组内调用',
          },
          style: {
            color: 'rgba(24,24,24,0.3)',
            width: 1,
          },
        },
        {
          group: 'edges',
          data: {
            id: 'edge-15',
            source: 'node-1',
            target: 'node-3',
            name: '备用请求',
          },
          style: {
            color: 'rgba(24,24,24,0.3)',
            width: 1,
            lineDash: [2, 2],
          },
        },
        {
          group: 'edges',
          data: {
            id: 'edge-16',
            source: 'node-2',
            target: 'node-1',
            name: '备用请求',
          },
          style: {
            color: 'rgba(24,24,24,0.3)',
            width: 1,
            lineDash: [2, 2],
          },
        },
        {
          group: 'edges',
          data: {
            id: 'edge-17',
            source: 'node-2',
            target: 'node-7',
            name: '备用请求',
          },
          style: {
            color: 'rgba(24,24,24,0.3)',
            width: 1,
            lineDash: [2, 2],
          },
        },
        {
          group: 'edges',
          data: {
            id: 'edge-18',
            source: 'node-5',
            target: 'node-1',
            name: '备用请求',
          },
          style: {
            color: 'rgba(24,24,24,0.3)',
            width: 1,
            lineDash: [2, 2],
          },
        },
        {
          group: 'edges',
          data: {
            id: 'edge-19',
            source: 'node-5',
            target: 'node-7',
            name: '备用请求',
          },
          style: {
            color: 'rgba(24,24,24,0.3)',
            width: 1,
            lineDash: [2, 2],
          },
        },
        {
          group: 'edges',
          data: {
            id: 'edge-20',
            source: 'node-6',
            target: 'node-1',
            name: '备用请求',
          },
          style: {
            color: 'rgba(24,24,24,0.3)',
            width: 1,
            lineDash: [2, 2],
          },
        },
        {
          group: 'edges',
          data: {
            id: 'edge-21',
            source: 'node-6',
            target: 'node-7',
            name: '备用请求',
          },
          style: {
            color: 'rgba(24,24,24,0.3)',
            width: 1,
            lineDash: [2, 2],
          },
        },
        {
          group: 'edges',
          data: {
            id: 'edge-22',
            source: 'node-10',
            target: 'node-1',
            name: '备用请求',
          },
          style: {
            color: 'rgba(24,24,24,0.3)',
            width: 1,
            lineDash: [2, 2],
          },
        },
        {
          group: 'edges',
          data: {
            id: 'edge-23',
            source: 'node-10',
            target: 'node-7',
            name: '备用请求',
          },
          style: {
            color: 'rgba(24,24,24,0.3)',
            width: 1,
            lineDash: [2, 2],
          },
        },
        {
          group: 'edges',
          data: {
            id: 'edge-24',
            source: 'node-9',
            target: 'node-11',
            name: '备用请求',
          },
          style: {
            color: 'rgba(24,24,24,0.3)',
            width: 1,
            lineDash: [2, 2],
          },
        },
        {
          group: 'edges',
          data: {
            id: 'edge-25',
            source: 'node-4',
            target: 'node-12',
            name: '备用请求',
          },
          style: {
            color: 'rgba(24,24,24,0.3)',
            width: 1,
            lineDash: [2, 2],
          },
        },
        {
          group: 'edges',
          data: {
            id: 'edge-26',
            source: 'node-3',
            target: 'node-12',
            name: '备用请求',
          },
          style: {
            color: 'rgba(24,24,24,0.3)',
            width: 1,
            lineDash: [2, 2],
          },
        },
        {
          group: 'edges',
          data: {
            id: 'edge-27',
            source: 'node-2',
            target: 'node-1',
            name: '请求',
          },
          style: {
            color: 'rgba(0,82,217,0.5)',
            width: 1,
            lineDash: [2, 2],
          },
        },
        {
          group: 'edges',
          data: {
            id: 'edge-28',
            source: 'node-2',
            target: 'node-7',
            name: '请求',
          },
          style: {
            color: 'rgba(0,82,217,0.5)',
            width: 1,
            lineDash: [2, 2],
          },
        },
        {
          group: 'edges',
          data: {
            id: 'edge-29',
            source: 'node-7',
            target: 'node-1',
            name: '请求',
          },
          style: {
            color: 'rgba(2,156,212,0.5)',
            width: 1,
            lineDash: [2, 2],
          },
        },
        {
          group: 'edges',
          data: {
            id: 'edge-30',
            source: 'node-8',
            target: 'node-1',
            name: '请求',
          },
          style: {
            color: 'rgba(2,156,212,0.5)',
            width: 1,
            lineDash: [2, 2],
          },
        },
        {
          group: 'edges',
          data: {
            id: 'edge-31',
            source: 'node-10',
            target: 'node-1',
            name: '请求',
          },
          style: {
            color: 'rgba(0,82,217,0.5)',
            width: 1,
            lineDash: [2, 2],
          },
        },
        {
          group: 'edges',
          data: {
            id: 'edge-32',
            source: 'node-10',
            target: 'node-7',
            name: '请求',
          },
          style: {
            color: 'rgba(0,82,217,0.5)',
            width: 1,
            lineDash: [2, 2],
          },
        },
      ])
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
