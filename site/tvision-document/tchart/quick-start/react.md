---
title: 快速开始 - React 封装库
contentOnly: true
---

## 安装
TVision-charts 基于原生 js 进行开发，后基于 `React` 进行封装，使用 npm 方式进行安装。

```bash
npm install tvision-charts-react
```


## 使用

React 库采用透传参数的方案，具体使用方式如下。


```js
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
