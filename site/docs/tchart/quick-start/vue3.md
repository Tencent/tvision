---
title: 快速开始 - Vue 3 封装库
contentOnly: true
---

## 安装

```bash
npm install tvision-charts-vue-next
```

## 使用

### 注册组件

在入口 HTML 中添加 `<div id="app"></div>`，然后在 `main.js` 中注册组件。

```js
import { createApp } from 'vue';
import TvisionCharts from 'tvision-charts-vue-next';
import App from './App.vue';

createApp(App).use(TvisionCharts).mount('#app');
```

### 使用组件

在 `App.vue` 中配置图表并设置容器宽高。

```vue
<script setup>
const options = {
  xAxis: { type: 'category', data: ['周一', '周二', '周三', '周四', '周五'] },
  yAxis: { type: 'value' },
  series: [{ name: '访问量', type: 'line', data: [120, 200, 150, 80, 70] }],
};
</script>

<template>
  <tvision-charts chart-type="line" :options="options" style="width: 100%; height: 320px" />
</template>
```

## 组件属性

上面的示例只需安装封装包。若在 TypeScript 项目中直接导入 `Chart` 类型，请将 `tvision-charts` 添加为项目的直接依赖，版本与封装包保持一致。

```ts
import type { Chart } from 'tvision-charts';

interface ChartProps {
  // 图表类型，对应 Chart 构造函数的第一个参数
  chartType: string;
  // 图表配置，完整配置可以查看配置项文档
  options: object;
  // 可选的主题名称
  theme?: string;
  // 实例创建后、首次设置配置前调用
  onChartReady?: (chart: Chart) => void;
  // 后续配置更新完成后调用
  onChartUpdated?: (chart: Chart) => void;
  // 图表销毁后触发
  onChartDestroyed?: () => void;
}
```
