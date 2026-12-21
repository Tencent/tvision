// UMD 构建入口文件
// 这个文件专门用于 UMD 构建，包含全局变量设置
import Chart from './chart';
import UserEvent from './event/userEvent';
import { getValueAxisLabels } from './coordinate/AxisUtils';
import { ChartLineComponent,
  ChartScatterComponent,
  ChartBarComponent,
  ChartHeatMapComponent,
  ChartPieComponent,
  ChartGaugeComponent,
  ChartLiquidFillComponent,
  ChartHBarComponent,
  ChartRadarComponent,
  SwimLaneComponent,
  ChartFunnelComponent,
  ChartSankeyComponent,
  ChartMapComponent,
  ChartFlameComponent,
  ChartWordcloudComponent,
  ChartWordcloudShapeComponent,
  ChartTreemapComponent,
} from './index';

const win = window as any;

// 设置全局变量
win.UWChart = Chart; // legacy
win.UCharts = UserEvent.TCharts; // legacy
win.TCharts = Chart;

win.TCharts.getValueAxisLabels = getValueAxisLabels;

win.ChartLineComponent = ChartLineComponent;
win.ChartScatterComponent = ChartScatterComponent;
win.ChartBarComponent = ChartBarComponent;
win.ChartHeatMapComponent = ChartHeatMapComponent;
win.ChartPieComponent = ChartPieComponent;
win.ChartGaugeComponent = ChartGaugeComponent;
win.ChartLiquidFillComponent = ChartLiquidFillComponent;
win.ChartHBarComponent = ChartHBarComponent;
win.ChartRadarComponent = ChartRadarComponent;
win.SwimLaneComponent = SwimLaneComponent;
win.ChartFunnelComponent = ChartFunnelComponent;
win.ChartSankeyComponent = ChartSankeyComponent;
win.ChartMapComponent = ChartMapComponent;
win.ChartFlameComponent = ChartFlameComponent;
win.ChartWordcloudComponent = ChartWordcloudComponent;
win.ChartWordcloudShapeComponent = ChartWordcloudShapeComponent;
win.ChartTreemapComponent = ChartTreemapComponent;

// 复用 index.ts 的所有导出
export * from './index';
// `export *` 不会转发 default，需显式导出
export { default } from './index';
