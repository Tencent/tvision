# TCharts 图表的 React 封装

## 产品架构图

```text
原生 JavaScript / TypeScript · React 组件 · Vue 3 组件
    ↓
组件／接口层  统一图表对象、声明式配置、图表 API
    ↓
原子组件层    数据展示组件、坐标轴、图例、Tooltip
    ↓
渲染层        Canvas 分层渲染、局部重绘、Flex 布局
    ↓
功能组件层    事件、动画、辅助线
    ↓
基础能力层    文本处理、工具类、接口与对象定义、图自动布局
```

## 使用

**安装依赖**

```bash
npm install tvision-charts-react
```

**使用**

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
          <TvisionTcharts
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
