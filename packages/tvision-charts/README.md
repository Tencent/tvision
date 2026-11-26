# tvision-charts

基于 Canvas 自研的高性能大数据可视化图表核心库，别名 **TCharts**。

## 产品架构图

```text
原生 JavaScript / TypeScript · React 组件 · Vue 3 组件
    ↓
组件／接口层  统一图表对象、声明式配置、图表 API
    ↓
原子组件层    数据展示组件、坐标轴、图例、Tooltip
    ↓
渲染层        Canvas 分层渲染、局部重绘、Flex 布局
    ↓
功能组件层    事件、动画、辅助线
    ↓
基础能力层    文本处理、工具类、接口与对象定义、图自动布局
```

## 特性

### 功能丰富

提供折线图、饼图、柱状图/瀑布流图、热力图、散点图、仪表盘、统计数字、漏斗图、地图、调用链拓扑图等十余种图表，可组合出丰富的可视化效果，更多特性持续迭代中。

### 设计规范

基于统一的设计价值观与业务协作，提供开箱即用的可视化图表设计资源。

### 移植性强

使用原生 JavaScript 开发，不依赖任何前端框架。通过简单封装即可移植到 React、Vue 等项目。

### 简单易用

通过属性配置即可完成数据可视化，配置项兼容 ECharts 等主流图表组件的使用习惯。

## 安装

```bash
npm install tvision-charts
```

## 使用方式

`tvision-charts` 通过 JSON 配置实现数据可视化，可以单独使用。

```js
import Chart from 'tvision-charts';

const chart = new Chart('line', document.getElementById('chart'));
chart.setOption(option);
```

## 本地开发

```bash
# 在仓库根目录安装依赖
pnpm install

# 构建本包
pnpm build

# 启动示例（仓库根目录）
pnpm dev:site
```

构建产物位于 `dist`，示例位于 `demo`。

## 散点图 `type: 'scatter'`

散点图要求横纵轴均为数值轴，每个数据项是一个 `[x, y]` 数对，也可以写成 `{ value: [x, y] }`。

```js
var option = {
    xAxis: {},
    yAxis: {},
    tooltip: { trigger: 'item' },
    series: [
        {
            name: '样本',
            type: 'scatter',
            symbolSize: 20,
            data: [[10.0, 8.04], [8.07, 6.95], [13.0, 7.58], [9.05, 8.81]]
        }
    ]
};
```

| 配置项 | 说明 |
| ------ | ---- |
| `symbolSize` | 标记点的**直径**（像素），缺省 `10` |
| `itemStyle` | 标记点样式，支持 `color`、`borderColor`、`borderWidth`、`opacity`；`color` 缺省时使用系列颜色 |
| `xAxisIndex` / `yAxisIndex` | 使用的坐标轴索引，缺省均为 `0` |

存在散点系列时，横轴的默认类型会由 `category` 翻转为 `value`。若散点系列不是 `series[0]`（例如散点与折线混合），需要显式配置 `xAxis: { type: 'value' }`。

首版限制：散点图暂不支持 dataZoom、markLine / markArea，以及自定义 symbol 形状（仅圆形）。

## 相关链接

- [项目主页](https://github.com/Tencent/tvision)
- [贡献指南](../../CONTRIBUTING.md)
- [License](../../LICENSE)
