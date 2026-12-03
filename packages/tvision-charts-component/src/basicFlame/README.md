# Flame 火焰图
火焰图。火焰图以一个全局的视野来看待时间分布，它从底部往顶部，列出所有可能导致性能瓶颈的调用栈。火焰图的调用顺序从下到上，每个方块代表一个函数，它上面一层表示这个函数会调用哪些函数，方块的大小代表了占用 CPU 使用的长短。

## 使用示例

对于最简单的使用只需要配置少量参数即可

### 基础火焰图

[Example: 基础火焰图](https://github.com/Tencent/tvision/blob/develop/site/src/legacy/component/examples/basicFlame/Basic.jsx)

### 定高火焰图

火焰图默认高度计算是根据火焰图数据计算而来，可以通过传入height，自定义火焰图高度

[Example: 定高火焰图](https://github.com/Tencent/tvision/blob/develop/site/src/legacy/component/examples/basicFlame/HeightBasic.jsx)

### 自定义填充色火焰图

[Example: 自定义填充色火焰图](https://github.com/Tencent/tvision/blob/develop/site/src/legacy/component/examples/basicFlame/FillBasic.jsx)

### 自定义矩形展示文本颜色

[Example: 自定义矩形展示文本颜色](https://github.com/Tencent/tvision/blob/develop/site/src/legacy/component/examples/basicFlame/LabelBasic.jsx)

### 重置&描述

[Example: 重置火焰图](https://github.com/Tencent/tvision/blob/develop/site/src/legacy/component/examples/basicFlame/ResetBasic.jsx)

### 自带背景的火焰图

火焰图内部实现了业界通用的渐变背景色，可以通过```startColor```及```stopColor```来自定义背景颜色

[Example: 自带背景火焰图](https://github.com/Tencent/tvision/blob/develop/site/src/legacy/component/examples/basicFlame/BackgroundBasic.jsx)


### 配置火焰图色调

配置火焰图展示色调，可传入：''（默认）| 'cold'

[Example: 配置色调火焰图](https://github.com/Tencent/tvision/blob/develop/site/src/legacy/component/examples/basicFlame/HueBasic.jsx)


### 配置火焰图方块可选颜色

[Example: 配置火焰图可选颜色](https://github.com/Tencent/tvision/blob/develop/site/src/legacy/component/examples/basicFlame/ColorsBasic.jsx)

### 数据量较大

[Example: 大量数据火焰图1](https://github.com/Tencent/tvision/blob/develop/site/src/legacy/component/examples/basicFlame/LargeBasic1.jsx)

[Example: 大量数据火焰图2](https://github.com/Tencent/tvision/blob/develop/site/src/legacy/component/examples/basicFlame/LargeBasic2.jsx)

## 组件属性

[Interface: FlameProps](./index.tsx)