---
order: 1
title: x轴文字旋转的折线图
---

基础折线图。折线图用于显示数据在一个连续的时间间隔或者时间跨度上的变化，它的特点是反映事物随时间或有序类别而变化的趋势。

````jsx
import { BasicLine } from 'tvision-charts-component';

var xAxis = {
	axisLabel: { rotate: 60 },
	data: ['0:00', '1:00', '2:00', '3:00', '4:00', '5:00', '6:00','7:00', '8:00', '9:00', '10:00', '11:00', '12:00']
};
var unit = ['%'];
var dataSource = [
	{ 
		name: "容量(曲线)", 
		type: "line", 
		smooth: true,  
		data: [10, 20, 60, 20, 90, 40, 50, 30, 60,80, 95, 80]
	}
];
ReactDOM.render(
 	<div>
		<BasicLine 
			xAxis={xAxis} 
			unit={unit}
			dataSource={dataSource}
			height = '500px'>
		</BasicLine>
  	</div>
, mountNode);
````