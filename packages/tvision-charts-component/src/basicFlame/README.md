# BasicFlame 火焰图

用火焰图定位耗时较长的调用路径。将根节点传给 `flame` 系列的 `data`，用 `children` 描述嵌套调用，用 `value` 表示采样值。

[查看组件属性摘要](./index.md)

## 使用示例

```jsx
import { BasicFlame } from 'tvision-charts-component';
```

### 基础火焰图

[Example: 基础火焰图](../../../../site/legacy/src/component/examples/basicFlame/Basic.jsx)

### 定高火焰图

火焰图默认高度计算是根据火焰图数据计算而来，可以通过传入height，自定义火焰图高度

[Example: 定高火焰图](../../../../site/legacy/src/component/examples/basicFlame/HeightBasic.jsx)

### 自定义填充色火焰图

[Example: 自定义填充色火焰图](../../../../site/legacy/src/component/examples/basicFlame/FillBasic.jsx)

### 自定义矩形展示文本颜色

[Example: 自定义矩形展示文本颜色](../../../../site/legacy/src/component/examples/basicFlame/LabelBasic.jsx)

### 重置&描述

[Example: 重置火焰图](../../../../site/legacy/src/component/examples/basicFlame/ResetBasic.jsx)

### 自带背景的火焰图

火焰图内部实现了业界通用的渐变背景色，可以通过```startColor```及```stopColor```来自定义背景颜色

[Example: 自带背景火焰图](../../../../site/legacy/src/component/examples/basicFlame/BackgroundBasic.jsx)


### 配置火焰图色调

配置火焰图展示色调，可传入：''（默认）| 'cold'

[Example: 配置色调火焰图](../../../../site/legacy/src/component/examples/basicFlame/HueBasic.jsx)


### 配置火焰图方块可选颜色

[Example: 配置火焰图可选颜色](../../../../site/legacy/src/component/examples/basicFlame/ColorsBasic.jsx)

### 数据量较大

[Example: 大量数据火焰图1](../../../../site/legacy/src/component/examples/basicFlame/LargeBasic1.jsx)

[Example: 大量数据火焰图2](../../../../site/legacy/src/component/examples/basicFlame/LargeBasic2.jsx)

## 组件属性

[Interface: FlameProps](./index.tsx)