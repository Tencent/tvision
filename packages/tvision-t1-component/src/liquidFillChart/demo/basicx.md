---
order: 0
title: 水球图
---

水球图(水位图)，是一种比例图，用一种形象有趣的形式表示占比。

````jsx
import { LiquidFillChart } from 'tvision-charts-component';

var title = {
	text: "采集数据",
	show: true
};
var legend = {
	orient: 'vertical',
	x: 'left',
	data: ['直接访问', '邮件营销', '联盟广告', '视频广告', '搜索引擎']
};
var dataSource = [
	{
		name: '访问来源',
		type: 'liquidFill',
		radius: '40%',
		avoidLabelOverlap: false,
		label: {
			normal: {
				show: false,
				position: 'center'
			},
			emphasis: {
				show: true,
				textStyle: {
					fontSize: '30',
					fontWeight: 'bold'
				}
			},
			formatters: {
				normal: function (param) {
					return [
						{ text: param[0].value*100 + '%', font: '35px', color: 'black' }, // 换行
					];
				}
			}
		},
		data: [{
          value: 0.8,
          //方向
          direction: 'left',
          itemStyle: {
            //波纹样式
            normal: {
              color: '#2d70f6',
              opacity: 0.8
            }
          }
        },
        {
          value: 0.6,
          direction: 'right',
          itemStyle: {
            normal: {
              color: '#6fd598'
            }
          }
        }]
	}
];
	
  
ReactDOM.render(
  <div>
	<LiquidFillChart 
		title={title}
		legend={legend}
		dataSource={dataSource}
		height = '500px'>
		默认
	</LiquidFillChart>
  </div>
, mountNode);
````