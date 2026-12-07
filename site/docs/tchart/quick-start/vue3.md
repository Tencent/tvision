---
title: 快速开始 - Vue@3 封装库
contentOnly: true
---

## 安装
TVision-charts 基于原生 js 进行开发，后基于 `Vue@3` 进行封装，使用 npm 方式进行安装。

```bash
npm install tvision-charts-vue-next
```


## 使用

具体使用方式如下。

### 注册组件
```js
import { createApp } from 'vue';
import TvisionTcharts from 'tvision-charts-vue-next';
import App from './app.vue';

const app = createApp(App);
app.use(TvisionTcharts);
app.mount('#app');
```

### 使用组件
```js
<script setup lang="ts">
import { ref } from 'vue';

const options = ref({
  title: {
    text: '即时通讯社会族群分布',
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
```js
interface TvisionTchartsProps {
  // 图表类型，对应 Tcharts 构造函数的第一个参数
  chartType: string;
  // 图表配置，完整配置可以查看配置项文档
  options: any;
  // 图表主题，默认为 tvision，tvision.dark 为相应的暗黑模式
  theme?: 'tvision' | 'tvision.dark';
  // 示例初始化时的回调函数
  onChartReady?: () => void;
  // 示例更新时的回调函数
  onChartUpdated?: () => void;
  // 示例销毁时的回调函数
  onChartDestroyed?: () => void;
}
```
