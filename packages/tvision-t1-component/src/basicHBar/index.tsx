import { ChartComponent, ChartProps } from '../common/chart';
import { ChartHBarComponent, ChartCore } from 'tvision-charts';

export interface BarProps extends ChartProps {
  title?: any; // 标题
  tooltip?: any; // tooltip
  legend?: any; // 图例
  xAxis?: any; // x轴
  yAxis?: any; // y轴
  color?: string[]; // 调色板
  grid?: any;
  theme: string; // 主题
  unit?: string | string[]; // 单位
}

export abstract class HBar<T extends ChartProps> extends ChartComponent<T> {
  chartType = 'HBar';
  constructor(props) {
    super(props);
    ChartCore.use(ChartHBarComponent);
  }
}

export default class BasicHBar extends HBar<BarProps> {
  getOptions(props) {
    const options = props || this.props;
    const newOptions = {
      ...options,
      series: options.dataSource,
    };
    return newOptions;
  }
}
