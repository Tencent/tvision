---
title: 快速开始
contentOnly: true
---

## 安装
安装原生 JavaScript 核心包。

```bash
npm install tvision-charts
```


## 使用

先在页面中添加一个有宽高的容器，再创建图表实例。

```html
<div id="demo" style="width: 100%; height: 320px"></div>
```

```js
import { Chart as Tcharts } from 'tvision-charts';

// 图表容器 DOM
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
