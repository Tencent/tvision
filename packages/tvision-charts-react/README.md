# [<img src="https://tvision.tencent.com/favicon.ico" alt="TVision" width="42" align="top">](https://tvision.tencent.com/)  TVision Charts · React

[![tvision-charts-react](https://nodei.co/npm/tvision-charts-react.svg?style=flat&data=n,v,d&color=blue)](https://www.npmjs.com/package/tvision-charts-react) [![License](https://img.shields.io/badge/license-MIT-blue.svg?style=flat&color=brightgreen)](https://github.com/Tencent/tvision/blob/develop/LICENSE)

TVision Charts 是基于 Canvas 的高性能图表库，面向大数据可视化场景。

支持折线图、柱状图、瀑布图、饼图、热力图、散点图、仪表盘、统计数字、漏斗图、地图、关系拓扑图、桑基图、词云等十余种图表。

在 React 项目中使用默认导出的 `TvisionCharts` 组件。项目需提供 React 和 React DOM 16.3.2 或更高版本。

通过 `chartType` 指定图表类型，通过 `options` 传入图表配置，可用 `theme` 指定主题。请为图表容器设置宽高。

- `onChartReady(chart)` 在实例创建后、首次设置配置前调用。
- `onChartUpdated(chart)` 在后续配置更新时调用。
- `onChartDestroyed()` 在实例销毁后调用。

## 安装

```bash
npm install tvision-charts-react
```

## 使用

```jsx
import React, { Component } from 'react';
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
