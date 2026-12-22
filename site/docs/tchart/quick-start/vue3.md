---
title: 快速开始 - Vue 3 封装库
contentOnly: true
---

## 安装
安装 Vue 3 封装包。

```bash
npm install tvision-charts-vue-next
```

## 使用

在入口 HTML 中准备 `<div id="app"></div>`。

### 注册组件
```js
import { createApp } from 'vue';
import TvisionCharts from 'tvision-charts-vue-next';
import App from './app.vue';

const app = createApp(App);
app.use(TvisionCharts);
app.mount('#app');
```

### 使用组件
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

## 支持的组件 Props

```ts
import type { Chart } from 'tvision-charts';

interface ChartProps {
  // 图表类型，对应 Chart 构造函数的第一个参数
  chartType: string;
  // 图表配置，完整配置可以查看配置项文档
  options: object;
  // 可选的主题名称
  theme?: string;
  // 图表实例创建后触发，回调参数是图表实例
  onChartReady?: (chart: Chart) => void;
  // 配置更新后触发（首次初始化不触发），回调参数是图表实例
  onChartUpdated?: (chart: Chart) => void;
  // 图表销毁后触发
  onChartDestroyed?: () => void;
}
```
