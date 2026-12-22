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

## 示例源码

- [基础数字图](../../../../site/legacy/src/component/examples/basicStat/Basic.jsx)
- [隐藏趋势线](../../../../site/legacy/src/component/examples/basicStat/LineStat.jsx)
- [带阈值数字图](../../../../site/legacy/src/component/examples/basicStat/ThresholdStat.jsx)
- [带副标题](../../../../site/legacy/src/component/examples/basicStat/WithSubTitle.jsx)

## 副标题（subTitle）说明

### 基础用法

`stat.subTitle` 支持字符串或任意 ReactNode（可以放置带颜色的箭头、图标等），副标题会绘制在 stat 主数值的下方。

```tsx
<BasicStat
  height={200}
  dataSource={dataSource}
  stat={{
    title: { value: 'CPU利用率' },
    label: { value: 67.5, color: '#006EFF' },
    unit: '%',
    textAlign: 'center', // 'center' (默认) | 'left'
    subTitle: (
      <span>
        较前一天 <span style={{ color: '#F5222D' }}>↘ 12%</span>
      </span>
    ),
  }}
/>
```

### `textAlign` 与 `subTitle` 的对齐

`subTitle` 的水平对齐方式与 `stat.textAlign` 保持一致：
- `textAlign: 'center'`（默认）：subTitle 居中
- `textAlign: 'left'`：subTitle 左对齐

### 大字号场景下用 `subTitleStyle` 避免重叠

> ⚠️ 默认 subTitle 距离容器中线下方 20px，**当业务方传入较大的 `label.size`（如 80px+）导致 stat 主数值文本下沿超过这个距离时，subTitle 会与数值发生重叠**。
>
> 出现该现象的原因：TCharts 主数值字号在 Canvas 内根据容器尺寸自适应，React 层无法在渲染前同步获取 Canvas 中实际绘制的数值高度。
>
> 关于 `label.size` 的语义（对齐 v2 f9c03ace）：它是**期望字号 / 最大字号**，不是强制值 —— 不溢出时按该值渲染，
> 会横向溢出时会被向下 clamp 到自适应的档位。因此下表按 `label.size` 估算出的 `marginTop` 是**偏大的保守值**：
> 实际字号被 clamp 变小时 subTitle 只会比需要的位置更低，不会重叠，但可能多留一点空白。

当遇到重叠时，可通过 `stat.subTitleStyle` 自定义 subTitle 容器的样式（浅合并到默认样式之上，同名属性覆盖默认值），常用的方式是覆盖 `marginTop`：

```tsx
<BasicStat
  height={220}
  dataSource={dataSource}
  stat={{
    title: { value: '(当前)ins-demo250' },
    label: { value: '4,649', size: 80, color: '#2DCB56' }, // 大字号
    subTitle: <span>较上周同期 ↘ 16.7%</span>,
    subTitleStyle: { marginTop: 60 }, // ← 关键：根据 label.size 微调避让距离
  }}
/>
```

经验值参考（`textAlign: 'center'` 时）：

| 场景 | 推荐 `subTitleStyle.marginTop` |
|------|------|
| 不传 `label.size`（默认自适应字号） | 不传（默认 20 即可） |
| `label.size: 40 ~ 60` | `36 ~ 48` |
| `label.size: 60 ~ 80` | `50 ~ 60` |
| `label.size: ≥ 80` | `60+`（建议按 `label.size * 0.75` 估算） |

也可以用 `bottom` 锚定容器底部，让 subTitle 始终贴底：

```tsx
subTitleStyle: { top: 'auto', bottom: 16, marginTop: 0 }
```

## 组件属性

[Interface: StatProps](./index.tsx)
