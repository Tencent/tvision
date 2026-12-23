---
title: 快速开始
contentOnly: true
---

## 安装

```bash
npm install tvision-charts
```

## 使用

先为图表创建一个有宽高的容器。

```html
<div id="chart" style="width: 100%; height: 320px"></div>
```

```js
import Chart from 'tvision-charts';

const options = {
  xAxis: { type: 'category', data: ['周一', '周二', '周三', '周四', '周五'] },
  yAxis: { type: 'value' },
  series: [{ name: '访问量', type: 'line', data: [120, 200, 150, 80, 70] }],
};

const chart = new Chart('line', document.getElementById('chart'));
chart.setOption(options);
```
