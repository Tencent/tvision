---
order: 0
title: 基础饼图
---

基础饼图，广泛得应用在各个领域，用于表示不同分类的占比情况，通过弧度大小来对比各种分类，所有区块（圆弧）相加的和等于 100%。

````jsx
import { BasicPie } from 'tvision-charts-component';

var dataSource = [
    {
        name:'工具统计',
        data:[
            {value:100, name:'内置编排工具'},
            {value:100, name:'自定义编排工具'},
            {value:234, name:'内置公共工具'},
            {value:235, name:'自定义公共工具'},
            {value:1540, name:'自定义私有工具'}
        ]
    }
];
ReactDOM.render(
  <div>
    <BasicPie 
        dataSource={dataSource}
        height='500px'>
    </BasicPie>
  </div>
, mountNode);
````