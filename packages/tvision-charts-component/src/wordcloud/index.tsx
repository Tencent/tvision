import { ChartComponent, ChartProps } from '../common/chart';
import { addBasicWordcloudOption } from '../common/optionsHelp';
import { ToolTipOptions, ChartRef, Data } from '../_type';
import { ChartWordcloudComponent, ChartCore } from 'tvision-charts';

export interface WordcloudProps {
  /**
   * 图表宽度
   */
  width?: number | string;
  /**
   * 图表高度
   */
  height: number | string;
  /**
   * 图表标题
   */
  title?: {
    show?: boolean;
    text?: string;
    textStyle?: {
      color?: string,
    }
  };
  /**
   * 展示提示框区域
   */
  tooltip?: ToolTipOptions;
  /**
   * 主题
   */
  theme?: string;
  /**
   * 图表的数据，可以是任意类型
   */
  dataSource: Data[];
  /**
   * 图表实例
   */
  chartRef?: (chart?: ChartRef) => void;
  /**
   * 颜色
   */
  color?: string[];
}

// 词云
abstract class Wordcloud<T extends ChartProps> extends ChartComponent<T> {
  chartType = 'wordcloud';
  constructor(props) {
    super(props);
    ChartCore.use(ChartWordcloudComponent);
  }
}
export default class BasicWordcloud extends Wordcloud<WordcloudProps> {
  getOptions(props) {
    return addBasicWordcloudOption(props || this.props);
  }
}
