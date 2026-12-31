---
title: 主题配置
description: TVision 内置多套浅色与深色主题，通过主题名切换图表配色。
---

## 配置方式

主题按图表实例生效，在 `setOption` 的第二个参数传入主题名。未传主题名或传入未注册的主题名时，使用默认主题 `default`。`options` 中显式配置的字段优先于主题配置。

### 原生

```js
import Chart from 'tvision-charts';

const chart = new Chart('line', document.getElementById('chart'));
chart.setOption(options, 'tvision');
```

切换主题时重新调用 `setOption` 并传入目标主题：

```js
chart.setOption(options, 'tvision.dark');
```

### Vue 3

```vue
<script setup>
import { ref } from 'vue';
import TvisionCharts from 'tvision-charts-vue-next';

const theme = ref('tvision');
</script>

<template>
  <tvision-charts chart-type="line" :options="options" :theme="theme" style="height: 320px" />
</template>
```

修改 `theme` 后组件会使用新的主题重新渲染图表。

### React

```jsx
import React from 'react';
import TvisionCharts from 'tvision-charts-react';

export default function App() {
  const [theme, setTheme] = React.useState('tvision');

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

## 内置主题

| 主题名 | 说明 |
| --- | --- |
| `default` | 默认浅色主题（云监控主题） |
| `tvision` | TVision 浅色主题 |
| `cloud` | 云控制台主题 |
| `cloud3` | TCloud3 主题 |
| `dark` | 云监控深色主题 |
| `tvision.dark` | TVision 深色主题 |
| `cloud.dark` | 云控制台深色主题 |
| `cloud3.dark` | TCloud3 深色主题 |

深色主题的配置方式见[深色模式](/tchart/global/dark-mode)。
