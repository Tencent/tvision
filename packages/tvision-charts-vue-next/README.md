# [<img src="https://tvision.tencent.com/favicon.ico" alt="TVision" width="42" align="top">](https://tvision.tencent.com/)  TVision Charts · Vue 3

[![tvision-charts-vue-next](https://nodei.co/npm/tvision-charts-vue-next.svg?style=flat&data=n,v,d&color=blue)](https://www.npmjs.com/package/tvision-charts-vue-next) [![License](https://img.shields.io/badge/license-MIT-blue.svg?style=flat&color=brightgreen)](https://github.com/Tencent/tvision/blob/develop/LICENSE)

TVision Charts 是基于 Canvas 的高性能图表库，面向大数据可视化场景。

支持折线图、柱状图、瀑布图、饼图、热力图、散点图、仪表盘、统计数字、漏斗图、地图、关系拓扑图、桑基图、词云等十余种图表。

通过 `app.use(TvisionCharts)` 在 Vue 3 项目中注册 `<tvision-charts>`。

通过 `chartType` 指定图表类型，通过 `options` 传入图表配置，可用 `theme` 指定主题。请为图表容器设置宽高。

- `onChartReady(chart)` 在实例创建后、首次设置配置前调用。
- `onChartUpdated(chart)` 在后续配置更新时调用。
- `onChartDestroyed()` 在实例销毁后调用。

## 安装

```bash
npm install tvision-charts-vue-next
```

## 注册组件

在入口 HTML 中添加 `<div id="app"></div>`。

```js
import { createApp } from 'vue';
import TvisionCharts from 'tvision-charts-vue-next';
import App from './app.vue';

const app = createApp(App);
app.use(TvisionCharts);
app.mount('#app');
```

## 使用组件

```vue
<script setup lang="ts">
import { ref } from 'vue';

const options = ref({
  title: {
    text: '即时通信用户职业分布',
    show: true,
  },
  xAxis: {
    boundaryGap: true,
    data: ['学生', '体制内', '白领', '蓝领', '农民', '个体户', '无业者', '其他'],
    title: {
      text: '职业',
      show: true,
    }
  },
  yAxis: {
    type: 'value',
    title: {
      text: '分布',
      show: true,
    }
  },
  series: [
    {
      name: '产品A',
      type: 'bar',
      data: [320, 332, 301, 334, 390, 320, 332, 301],
      stack: 'a',
    },
    {
      name: '产品B',
      type: 'bar',
      data: [220, 182, 191, 234, 290, 220, 182, 191],
      stack: 'a',
    },
    {
      name: '产品C',
      type: 'bar',
      data: [150, 232, 201, 154, 190, 150, 232, 201],
      stack: 'a',
    },
  ],
})
const theme = ref();
const chartType = ref('bar');
const updated = (...args: any[]) => {
  console.log('updated', ...args);
}
</script>

<template>
  <div>
    <p>TVision Vue 3 示例</p>
    <tvision-charts class="chart" :chartType="chartType" :options="options" :theme="theme" :onChartUpdated="updated" />
  </div>
</template>

<style scoped>
.chart {
  width: 800px;
  height: 500px;
}
</style>

```
