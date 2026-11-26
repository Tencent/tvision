import type { Chart as Tcharts } from 'tvision-charts';
// import { ChartOption } from 'tvision-charts/dist/types/export/options';
import type { CSSProperties } from 'react';

export interface TvisionChartsProps {
  /** 最外层容器类名 */
  className?: string,
  /** 最外层容器样式 */
  style?: CSSProperties
  /** 图表类型 */
  chartType: string;
  /** 图表配置 */
  options: any;
  /** 主题名称 */
  theme?: string;
  /** 图表绘制后。返回当前图表实例 */
  onChartReady?: (chart: Tcharts) => void;
  /** 图表更新后。返回当前图表实例 */
  onChartUpdated?: (chart: Tcharts) => void;
  /** 图表销毁 */
  onChartDestroyed?: () => void;
};
