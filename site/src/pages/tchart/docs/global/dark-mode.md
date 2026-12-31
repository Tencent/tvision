---
title: 深色模式
description: 通过深色主题与 theme-mode 属性为图表和页面配置深色模式。
---

## 图表深色模式

TVision 图表使用 Canvas 绘制，深色模式通过传入深色主题名启用，推荐使用 `tvision.dark`。图表本身不读取页面样式，需要在 `setOption` 时指定主题。

### 原生

```js
import Chart from 'tvision-charts';

const chart = new Chart('line', document.getElementById('chart'));
chart.setOption(options, 'tvision.dark');
```

### Vue 3

```vue
<script setup>
import { ref } from 'vue';
import TvisionCharts from 'tvision-charts-vue-next';

const theme = ref('tvision.dark');
</script>

<template>
  <tvision-charts chart-type="line" :options="options" :theme="theme" style="height: 320px" />
</template>
```

### React

```jsx
import React from 'react';
import TvisionCharts from 'tvision-charts-react';

export default function App() {
  return (
    <TvisionCharts
      chartType="line"
      options={options}
      theme="tvision.dark"
      style={{ height: 320 }}
    />
  );
}
```

### 内置深色主题

| 主题名 | 说明 |
| --- | --- |
| `tvision.dark` | TVision 深色主题，推荐使用 |
| `dark` | 云监控深色主题 |
| `cloud.dark` | 云控制台深色主题 |
| `cloud3.dark` | TCloud3 深色主题 |

## 跟随页面或系统主题

### 使用 theme-mode

页面可通过设置 `html` 的 `theme-mode` 属性切换深浅模式：

```js
// 深色模式
document.documentElement.setAttribute('theme-mode', 'dark');
// 浅色模式
document.documentElement.removeAttribute('theme-mode');
```

图表不会自动读取 `theme-mode`，需要把当前模式映射为图表主题：

```js
const isDark = document.documentElement.getAttribute('theme-mode') === 'dark';
chart.setOption(options, isDark ? 'tvision.dark' : 'tvision');
```

Vue 和 React 中建议把当前模式保存为响应式状态，再计算传给组件的 `theme`，例如 `siteTheme === 'dark' ? 'tvision.dark' : 'tvision'`。

### 跟随系统偏好

```js
const media = window.matchMedia('(prefers-color-scheme: dark)');

const syncTheme = () => {
  chart.setOption(options, media.matches ? 'tvision.dark' : 'tvision');
};

syncTheme();
media.addEventListener('change', syncTheme);
```

## 页面与容器背景

图表不负责设置容器背景，需要为容器设置与主题匹配的背景色，例如站点示例使用的浅色 `#fff` 和深色 `#242424`。TVision 的深色设计 token 可从 `tvision-token/esm/dark` 导入。

## 自定义配色适配

示例配置里如果写了固定色值，需要按当前主题区分深浅配色：

- 在 `options.ts` 中根据传入的 `theme` 判断，例如 `theme === 'tvision.dark'`。
- 在需要图表实例的绘制逻辑中调用 `chart.optionManager.isDarkTheme()` 判断。
