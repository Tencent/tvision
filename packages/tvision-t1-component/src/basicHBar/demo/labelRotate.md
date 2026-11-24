---
order: 0
title: x轴文字旋转的柱状图
---

基础柱状图，使用垂直的柱子显示类别之间的数值比较。其中一个轴表示需要对比的分类维度，另一个轴代表相应的数值。

````jsx
import { BasicBar} from 'tvision-charts-component';

var xAxis = {
    axisLabel: { rotate: 60 },
    data: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
};
var dataSource = [
    {
        name: '日志数量',
        type: 'bar',
        barWidth: '60%',
        data: [10, 52, 200, 334, 390, 330, 220]
    }
];

  
ReactDOM.render(
  <div>
    <BasicBar 
        xAxis={xAxis}
        dataSource={dataSource}
        height = '500px'>
        默认
    </BasicBar>
  </div>
, mountNode);
````