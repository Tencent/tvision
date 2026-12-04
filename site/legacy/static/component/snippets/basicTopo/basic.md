---
order: 0
title: 基础柱状图
---

基础柱状图，使用垂直的柱子显示类别之间的数值比较。其中一个轴表示需要对比的分类维度，另一个轴代表相应的数值。

````jsx
import { BasicHBar} from 'tvision-charts-component';

var yAxis= {
    type: 'category',
    data: ['ins-demo488', 'ins-demo789', 'ins-demo790', 'ins-demo791', 'ins-demo792', 'ins-demo793', 'ins-demo488-long-test'],
    description: ['ins-demo788', 'ins-demo853', 'ins-demo888', 'ins-demo022', 'ins-demo056', 'ins-demo090', 'ins-demo488-long-test66']
};
var dataSource = [
    {
        name: '磁盘容量',
        type: 'HBar',
        stack: '总量',
        label: {
            show: true,
            position: 'insideRight'
        },
        data: [10, 23, 50, 10, 15, 30, 40],
        maxData: [59.01, 40.04, 59.04, 59.04, 59.04, 59.04, 59.04]
    },
];

var grid = {
    left: 20,
    right: 20,
    bottom: 20,
    top:20,
    containLabel: true
 }; 
ReactDOM.render(
  <div>
    <BasicHBar 
        yAxis={yAxis}
        dataSource={dataSource}
        grid={grid}
        height = '500px'>
        默认
    </BasicHBar>
  </div>
, mountNode);
````