// typedoc 的入口文件
// 作用：
// - 透传文档需要的配置定义
// - 由于文档中配置展示的为实际配置字段名，故需要在此对这些类型重命名
// 规范：
// https://typedoc.org/guides/tags/

export { ChartTitle as title } from './options';
export { LegendOption as legend } from './legend';
export { Grid as grid } from './grid';
export {
  XAxis as xAxis,
  YAxis as yAxis,
} from './axis';
export { RadarOption as radar } from './radar';
export { DataZoomOption as datazoom } from './datazoom';
export { VisualMapOption as visualMap } from './visual-map';
export { TooltipOption as tooltip } from './tooltip';
export { ToolboxOption as toolbox } from './toolbox';
export { GeoOption as geo } from './geo';
export { MarkAreaOption as markArea } from './mark-area';
export { MarkLineOption as markLine } from './mark-line';
// export {  } from './topo';
