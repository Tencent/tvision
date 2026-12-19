---
title: 快速开始
contentOnly: true
---

## 安装
TVision-charts 基于原生 js 进行开发，使用 npm 方式进行安装。

```bash
npm install tvision-charts
```


## 使用

具体使用方式如下。

```js
import { Chart as Tcharts } from 'tvision-charts';

// 图表容器 Dom
const el = document.getElementById('demo');
// 初始化图表实例
const chart = new Tcharts('line', el);
// 设置图表配置进行绘制
chart.setOption({
  xAxis: {
    boundaryGap: false,
    data: ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月']
  },
  yAxis: {
    type: 'value'
  },
  series: [
    {
      name: '销量',
      type: 'line',
      data: [422, 856, 616, 799, 774, 1125, 852, 963, 863, 921]
    }
  ]
});
```
