# BasicFlame 火焰图

用火焰图定位耗时较长的调用路径。将根节点传给 `flame` 系列的 `data`，用 `children` 描述嵌套调用，用 `value` 表示采样值。

[查看组件属性摘要](./index.md)

## 基础用法

```jsx
import React from 'react';
import { BasicFlame } from 'tvision-charts-component';

export default function BasicFlameExample() {
  const dataSource = [
    {
      type: 'flame',
      data: {
        name: 'main',
        value: 100,
        children: [
          { name: 'loadData', value: 35 },
          { name: 'render', value: 65 },
        ],
      },
    },
  ];

  return <BasicFlame height={320} dataSource={dataSource} />;
}
```

## 示例源码

- [基础火焰图](../../../../site/legacy/src/component/examples/basicFlame/Basic.jsx)
- [定高火焰图](../../../../site/legacy/src/component/examples/basicFlame/HeightBasic.jsx)（通过 `height` 指定高度）
- [自定义填充色火焰图](../../../../site/legacy/src/component/examples/basicFlame/FillBasic.jsx)
- [自定义矩形展示文本颜色](../../../../site/legacy/src/component/examples/basicFlame/LabelBasic.jsx)
- [重置火焰图](../../../../site/legacy/src/component/examples/basicFlame/ResetBasic.jsx)
- [自带背景火焰图](../../../../site/legacy/src/component/examples/basicFlame/BackgroundBasic.jsx)（通过 `startColor` 和 `stopColor` 设置渐变）
- [配置色调火焰图](../../../../site/legacy/src/component/examples/basicFlame/HueBasic.jsx)（可选冷色调 `cold`）
- [配置火焰图可选颜色](../../../../site/legacy/src/component/examples/basicFlame/ColorsBasic.jsx)
- [大数据量火焰图 1](../../../../site/legacy/src/component/examples/basicFlame/LargeBasic1.jsx)
- [大数据量火焰图 2](../../../../site/legacy/src/component/examples/basicFlame/LargeBasic2.jsx)

## 组件属性

[Interface: FlameProps](./index.tsx)
