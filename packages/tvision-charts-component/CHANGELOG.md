---
title: 更新日志
spline: explain
toc: false
docClass: timeline
---

## 🌈 3.4.7 `2026-12-28`

### 🐞 Bug Fixes

- `Charts`: 修复 gauge 仪表盘历史存量面板环形变细问题 @minchangdev ([#111](https://github.com/Tencent/tvision/pull/111))
- `Core`: normalFormatter 可能被业务下发为非函数值（如 {}），此时不能当函数调用， @minchangdev ([#112](https://github.com/Tencent/tvision/pull/112))
- `缩略轴`: 修正深色模式下手柄圆心颜色 @liweijie0812 ([#110](https://github.com/Tencent/tvision/pull/110))

## 🌈 3.4.6 `2026-12-25`

### 🚀 Features

- `Web`: 优化矩形树图取色方案，官网增加矩形树图 @minchangdev ([#73](https://github.com/Tencent/tvision/pull/73))

## 🌈 3.4.5 `2026-12-23`

### 🐞 Bug Fixes

- `Core`: 兼容系列 type 大小写不一致的配置（如 hBar） @minchangdev ([#98](https://github.com/Tencent/tvision/pull/98))

## 🌈 3.4.4 `2026-12-22`

### 🐞 Bug Fixes

- `Core`: 修复折线含空值时计算面积渐变报错的问题 @minchangdev ([#89](https://github.com/Tencent/tvision/pull/89))

## 🌈 3.4.3 `2026-12-21`

### 🐞 Bug Fixes

- `构建`: 
  - 修复 CommonJS 入口返回 `undefined`，导致读取 `ChartCore` 等具名导出时报错的问题 @minchangdev ([#83](https://github.com/Tencent/tvision/pull/83))
  - 为 CommonJS 和 ESM 入口补齐 `Chart` 默认导出，保留原有具名导出 @minchangdev ([#83](https://github.com/Tencent/tvision/pull/83))

## 🌈 3.4.2 `2026-12-21`

### 🚀 Features

- `拓扑图`: 支持移动端触摸拖拽 @liweijie0812 ([#71](https://github.com/Tencent/tvision/pull/71))

### 🐞 Bug Fixes

- `构建`: 修复 ESM 产物在 Webpack 项目中的运行时变量冲突问题 @minchangdev ([#72](https://github.com/Tencent/tvision/pull/72))

## 🌈 3.4.1 `2026-12-17`

### 🚀 Features

- `BasicTopo`: 新增 `hoverToggle` 属性，支持在鼠标悬停节点或链路时高亮关联节点和链路，并播放蚂蚁线动画。默认关闭，可通过 `hoverToggle.enable` 开启，通过 `hoverToggle.dotted` 自定义虚线样式。 @minchangdev ([#61](https://github.com/Tencent/tvision/pull/61))
- `Legend`: 支持自定义图例滚动条的颜色、悬停颜色、宽度和圆角。 @minchangdev ([#60](https://github.com/Tencent/tvision/pull/60))

### 🐞 Bug Fixes

- `Legend`: 修复图例滚动后系列高亮未同步、刷新后滚轮失效及滚动到边界时页面无法继续滚动的问题。 @minchangdev ([#60](https://github.com/Tencent/tvision/pull/60))
- `坐标轴`: 
  - 修复深色模式下 X 轴、Y 轴标题颜色未适配主题的问题 @liweijie0812 ([#45](https://github.com/Tencent/tvision/pull/45))
  - 修复 Y 轴标题位于顶部时与图表主标题间距不足、文字重叠的问题 @liweijie0812 ([#45](https://github.com/Tencent/tvision/pull/45))
- `拓扑图`: 
  - 修复深色模式下节点名称、描述文本、分组名称及连线标签颜色未适配主题的问题，保留自定义文字颜色 @liweijie0812 ([#50](https://github.com/Tencent/tvision/pull/50))
  - 提升深色模式下各示例中连线、箭头、虚线及分组边框的对比度，改善图表可读性 @liweijie0812 ([#50](https://github.com/Tencent/tvision/pull/50))
- `磁盘分区图`: 修复 Y 轴侧边标签颜色未适配深色模式的问题，支持跟随主题切换颜色，同时保留自定义标签颜色 @liweijie0812 ([#49](https://github.com/Tencent/tvision/pull/49))
- `雷达图`: 修复维度标签颜色未适配深色模式的问题，支持跟随主题切换颜色，同时保留自定义标签颜色 @liweijie0812 ([#47](https://github.com/Tencent/tvision/pull/47))

## 🌈 3.4.0 `2026-12-15`

- fix(标识线): 修复峰值标签的黑块，恢复浅色和深色文字的可读性
- fix(types): 修复发布的 TypeScript 声明文件引用内部路径别名导致的类型解析问题

