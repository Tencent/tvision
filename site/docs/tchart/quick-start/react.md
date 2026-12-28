---
title: 快速开始 - React 封装库
contentOnly: true
---

## 安装

项目需提供 React 和 React DOM 16.3.2 或更高版本。请使用现代浏览器，图表库不支持 IE 11。

```bash
npm install tvision-charts-react
```

## 使用

### 创建组件

将以下代码保存为 `App.jsx`。已有 React 项目可直接在页面中使用 `<App />`。

```jsx
import React from 'react';
import TvisionCharts from 'tvision-charts-react';

const options = {
  xAxis: { type: 'category', data: ['周一', '周二', '周三', '周四', '周五'] },
  yAxis: { type: 'value' },
  series: [{ name: '访问量', type: 'line', data: [120, 200, 150, 80, 70] }],
};

export default function App() {
  return (
    <TvisionCharts
      chartType="line"
      options={options}
      style={{ width: '100%', height: 320 }}
    />
  );
}
```

### 挂载组件

如果项目尚未挂载根组件，在入口 HTML 中添加 `<div id="app"></div>`，再根据 React 版本选择一种写法放入 `main.jsx`。

**React 18 及以上**

```jsx
import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';

createRoot(document.getElementById('app')).render(<App />);
```

**React 16.3.2 至 17**

```jsx
import React from 'react';
import ReactDOM from 'react-dom';
import App from './App.jsx';

ReactDOM.render(<App />, document.getElementById('app'));
```

## 组件属性

上面的示例只需安装封装包。若在 TypeScript 项目中直接导入 `Chart` 类型，请将 `tvision-charts` 添加为项目的直接依赖，版本与封装包保持一致。

```ts
import type { Chart } from 'tvision-charts';
import type { CSSProperties } from 'react';

interface TvisionChartsProps {
  // 图表类型，对应 Chart 构造函数的第一个参数
  chartType: string;
  // 图表配置，完整配置可以查看配置项文档
  options: any;
  // 可选的主题名称
  theme?: string;
  // 最外层容器类名与样式
  className?: string;
  style?: CSSProperties;
  // 实例创建后、首次设置配置前调用
  onChartReady?: (chart: Chart) => void;
  // 后续配置更新完成后调用
  onChartUpdated?: (chart: Chart) => void;
  // 图表销毁后触发
  onChartDestroyed?: () => void;
}
```
