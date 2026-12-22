---
title: 快速开始 - React 封装库
contentOnly: true
---

## 安装
安装 React 封装包。

```bash
npm install tvision-charts-react
```

## 使用

React 库采用透传参数的方案，在入口 HTML 中准备 `<div id="app"></div>`。

```jsx
import { Component } from 'react';
import TvisionCharts from 'tvision-charts-react';

class App extends Component {
  state = {
    chartType: 'line',
    options: {
      xAxis: {
        type: 'category',
        data: ['0:00', '1:00', '2:00', '3:00', '4:00', '5:00', '6:00', '7:00', '8:00', '9:00', '10:00', '11:00', '12:00'],
      },
      yAxis: {
        axisLabel: { inside: false },
      },
      series: [
        {
          data: [820, 932, 901, 934, 600, 500, 700, 900, 1330, 1320, 1200, 1300, 1100],
          type: 'line',
        },
      ],
    },
  };
  render() {
    return (
      <div className="App">
        <div style={{
          width: 800,
          height: 500,
        }}>
          <TvisionCharts
            chartType={this.state.chartType}
            options={this.state.options}
            onChartReady={() => console.log('ready')}
            onChartDestroyed={() => console.log('destroyed')}
            onChartUpdated={() => console.log('updated')}
          />
        </div>
      </div>
    );
  }
}

export default App;
```

## 支持的组件 Props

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
  // 图表实例创建后触发，回调参数是图表实例
  onChartReady?: (chart: Chart) => void;
  // 配置更新后触发（首次初始化不触发），回调参数是图表实例
  onChartUpdated?: (chart: Chart) => void;
  // 图表销毁后触发
  onChartDestroyed?: () => void;
}
```
