# BasicBar 基础柱状图

用垂直柱比较不同类别的数值。将类别放在 `xAxis.data`，每组柱子的数值按相同顺序放在 `dataSource` 对应系列的 `data` 中。

[查看组件属性摘要](./index.md)

## 基础用法

```jsx
import React from 'react';
import { BasicBar } from 'tvision-charts-component';

export default function BasicBarExample() {
  const dataSource = [{ name: '销量', type: 'bar', data: [32, 48, 26] }];

  return (
    <BasicBar
      height={320}
      xAxis={{ type: 'category', data: ['键盘', '鼠标', '耳机'] }}
      dataSource={dataSource}
    />
  );
}
```

## 示例源码

- [基础柱状图](../../../../site/legacy/src/component/examples/basicBar/Basic.jsx)
- [Y 轴支持负值](../../../../site/legacy/src/component/examples/basicBar/YaxisNegativeBasicBar.jsx)
- [堆叠柱状图](../../../../site/legacy/src/component/examples/basicBar/StackedBar.jsx)
- [分组柱状图](../../../../site/legacy/src/component/examples/basicBar/GroupedBar.jsx)
- [横向柱状图](../../../../site/legacy/src/component/examples/basicBar/HorizontalBar.jsx)
- [横向堆叠图](../../../../site/legacy/src/component/examples/basicBar/HorizontalStackedBar.jsx)
- [X 轴文本换行](../../../../site/legacy/src/component/examples/basicBar/XaxisLabelWrap.jsx)
- [X 轴在下方的瀑布图](../../../../site/legacy/src/component/examples/basicBar/XaxisBelowWaterfall.jsx)
- [X 轴在上方的瀑布图](../../../../site/legacy/src/component/examples/basicBar/XaxisTopWaterfall.jsx)
- [X 轴在上方且显示标签的瀑布图](../../../../site/legacy/src/component/examples/basicBar/XaxisTopWaterfallWithLabel.jsx)
- [固定宽度的柱状图](../../../../site/legacy/src/component/examples/basicBar/FixedWidthBar.jsx)
- [自定义单个柱子的颜色](../../../../site/legacy/src/component/examples/basicBar/CustomColorSingleBar.jsx)
- [垂直瀑布图](../../../../site/legacy/src/component/examples/basicBar/VerticalWaterfallBar.jsx)
- [鸟瞰图模式](../../../../site/legacy/src/component/examples/basicBar/WaterfallHoverBar.jsx)
- [带有斑马纹](../../../../site/legacy/src/component/examples/basicBar/WaterfallZebraBar.jsx)
- [隐藏 X 轴](../../../../site/legacy/src/component/examples/basicBar/XaxisHideBar.jsx)
- [支持 Y 轴逆序和缩放](../../../../site/legacy/src/component/examples/basicBar/YaxisReverseZoomBar.jsx)

## 组件属性

[Interface: BasicBarProps](./index.tsx)
