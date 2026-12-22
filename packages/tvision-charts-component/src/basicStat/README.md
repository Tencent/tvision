# BasicStat 数字统计

突出显示当前指标值，可搭配趋势线和阈值。通过 `stat` 设置标题、数值和单位，通过 `dataSource` 提供趋势数据。

## 基础用法

```jsx
import React from 'react';
import { BasicStat } from 'tvision-charts-component';

export default function BasicStatExample() {
  const dataSource = [{ name: 'CPU 使用率', type: 'line', data: [42, 55, 48, 67] }];

  return (
    <BasicStat
      height={320}
      xAxis={{ data: ['09:00', '10:00', '11:00', '12:00'] }}
      stat={{ title: { value: 'CPU 使用率' }, label: { value: 67 }, unit: '%' }}
      dataSource={dataSource}
    />
  );
}
```

## 副标题

用 `stat.subTitle` 在主数值下方显示文字或其他 React 节点。副标题默认居中，设置 `stat.textAlign` 为 `'left'` 可让主数值和副标题一起左对齐。

沿用上例的 `dataSource`，在主数值下方显示与前一天的对比。

```jsx
<BasicStat
  height={320}
  dataSource={dataSource}
  stat={{
    title: { value: 'CPU 使用率' },
    label: { value: 67, size: 80 },
    unit: '%',
    subTitle: <span>较前一天下降 12%</span>,
    subTitleStyle: { marginTop: 60 },
  }}
/>
```

副标题默认位于容器中线下方 20px。若与主数值重叠，可增大 `stat.subTitleStyle.marginTop`。容器宽度不足时，实际字号可能小于 `label.size`，请根据显示效果微调。

| 主数值字号 `label.size`（px） | 建议的 `marginTop`（px） |
| --- | --- |
| 自动 | 20（默认） |
| 40 至 59 | 36 至 48 |
| 60 至 79 | 50 至 60 |
| 80 及以上 | 约为字号的 0.75 倍 |

如需将副标题固定在距底部 16px 的位置，可设置 `subTitleStyle: { top: 'auto', bottom: 16, marginTop: 0 }`。

## 组件属性

[完整类型定义](./index.tsx)
