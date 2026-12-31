---
title: 深色模式
description: 为图表切换深色主题，适配深色模式下的展示效果。
---

## 启用深色模式

TVision 图表通过主题控制配色，传入深色主题名即可启用深色模式，推荐使用 `tvision.dark`。图表不会自动读取页面或系统主题，需要在 `setOption` 的第二个参数或组件 `theme` 属性中指定。

图表不负责设置容器背景，请自行配置与主题匹配的背景色，例如深色模式使用 `#242424`。

### 原生

```js
import Chart from 'tvision-charts';

const chart = new Chart('line', document.getElementById('chart'));
chart.setOption(options, 'tvision.dark');
```

切换深浅模式时，使用目标主题名重新调用 `setOption` 即可；Vue 3 和 React 组件更新 `theme` 后会自动切换。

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

修改 `theme` 后组件会自动更新图表主题。

### React

```jsx
import React from 'react';
import TvisionCharts from 'tvision-charts-react';

export default function App() {
  const [theme, setTheme] = React.useState('tvision.dark');

  return (
    <TvisionCharts
      chartType="line"
      options={options}
      theme={theme}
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

## 自定义配色

主题只提供默认配色。如果 `options` 中使用了固定色值，需要按当前主题分别设置浅色和深色值，可使用 `tvision-token` 提供的浅色、深色 token：

```js
import { COLOR_SERIE_1 as LIGHT_COLOR } from 'tvision-token/esm/light';
import { COLOR_SERIE_1 as DARK_COLOR } from 'tvision-token/esm/dark';

const barColor = theme === 'tvision.dark' ? DARK_COLOR : LIGHT_COLOR;
```

需要在图表实例中判断当前是否为深色主题时，可调用 `chart.optionManager.isDarkTheme()`。
