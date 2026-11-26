import { ChartComponent, ChartProps } from '../common/chart';
import { addDefaultOption } from '../common/optionsHelp';
import { includes, cloneDeep } from 'lodash-es';
import {
  ToolTipOptions,
  LegendOptions,
  AxisOptions,
  GridOptions,
  // InteractionType,
  // InteractionOptions,
  MarkLineOptions,
  MarkAreaOptions,
  ChartRef,
  Data,
} from '../_type';
import { ChartLineComponent, ChartCore } from 'tvision-charts';
export interface BasicLineProps {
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
   * 用于区域缩放
   */
  dataZoom?:  any[];
  /**
   * 展示提示框区域
   */
  tooltip?: ToolTipOptions;
  /**
   * 展示底部图例
   */
  legend?: LegendOptions;
  /**
   * 图表x轴
   */
  xAxis?: AxisOptions;
  /**
   * 图表y轴
   */
  yAxis?: AxisOptions | AxisOptions[];
  /**
   * 主题
   */
  theme?: string;
  /**
   * 图表的数据，可以是任意类型
   */
  dataSource: Data[];
  /**
   * 绘线颜色
   */
  color?: string[];
  /**
   * 直角坐标系内绘图网格，单个 grid 内最多可以放置上下两个 X 轴，左右两个 Y 轴。
   */
  grid?: GridOptions;
  /**
   * X 轴与 Y 轴的数据映射。(X 轴属性名)*(Y 轴属性名)，属性名对应 dataSource 中的属性名
   */
  position?: string;
  // /**
  //  * 开启的交互事件
  //  */
  // interaction?: InteractionType[] | InteractionOptions;
  /**
   * 图表实例
   */
  chartRef?: (chart?: ChartRef) => void;
  /**
   * 图表标线
   */
  markLine?: MarkLineOptions;
  /**
   * 图表标域
   */
  markArea?: MarkAreaOptions;
  /**
  * 单位
  */
  unit?: string | string[];
  /**
  * 折线选中状态
  */
  pointSelectedAnimation?: boolean;
  /**
   *是否开启动画效果
   */
  animation?: boolean;
  /**
   * 颜色映射（对齐 v2 05b0d561 feat: 折线图颜色映射）。
   * 只声明部分分段时，未匹配到的点/线段保持系列本色，可用于告警区段标红。
   * dimension 为 v2 传参笔误的修正（v2 写作 string，其 demo 实际传数字，
   * 且核心包 VisualMapOption.dimension 为 number）
   */
  visualMap?: {
    show?: boolean;
    dimension?: number;
    pieces?: Array<{
      lte?: number;
      gt?: number;
      color?: string;
    }>;
  };
}


// 折线
export abstract class Line<T extends ChartProps> extends ChartComponent<T> {
  chartType = 'line';
  constructor(props) {
    super(props);
    ChartCore.use(ChartLineComponent);
  }
}

export default class BasicLine extends Line<BasicLineProps> {
  getOptions(props) {
    const newProps = props || this.props;
    return addDefaultOption(newProps, false);
  }

  // 适配tea-charts调用方式
  adaptorTimeSerisData(props) {
    const dataSource: any = [];
    const xAxis: any = [];
    /**
     * 适配dataSource，xAxis，position，size, smooth
     */
    const positionKeys = props.position ? props.position.split('*') : [];
    // 如果存在position配置，才做适配
    if (props.position && positionKeys.length === 2) {
      const positionKey = positionKeys[0];
      const data: any = [];
      // 只包含一个曲线
      if (!props.color) {
        let lineName = '';
        props.dataSource.forEach((item) => {
          // 构建xAxis的坐标
          const xAxisLabel = item[positionKey];
          if (!includes(xAxis, xAxisLabel)) {
            xAxis.push(xAxisLabel);
          }
          const positionValue = positionKeys[1];
          lineName = positionValue;
          if (!includes(data, xAxisLabel)) {
            data.push(item[positionValue]);
          }
        });
        dataSource.push({
          data: cloneDeep(data),
          name: lineName,
          type: 'line',
          showSymbol: false,
          lineStyle: {
            normal: { width: props.size || 1 },
          },
          smooth: props.smooth === true,
        });
      } else {
        // 多条曲线的情况，先把每条线的数据缓存起来
        const linesMap = {};
        props.dataSource?.forEach((item) => {
          // 构建xAxis的坐标
          const xAxisLabel = item[positionKey];
          if (!includes(xAxis, xAxisLabel)) {
            xAxis.push(xAxisLabel);
          }
          const instance = item[props.color];
          if (!linesMap[instance]) {
            linesMap[instance] = {
              data: [],
              name: instance,
              type: 'line',
              showSymbol: false,
              smooth: !!props.smooth,
              lineStyle: {
                normal: { width: props.size || 1 },
              },
            };
          }
          const positionValue = positionKeys[1];
          linesMap[instance].data.push(item[positionValue]);
        });
        const lineKeys = Object.keys(linesMap);
        lineKeys.forEach((line) => {
          dataSource.push(linesMap[line]);
        });
      }
      /**
       * 适配theme.color
       */
      const color = props.theme?.color;
      const legend = { show: props.legend === true };
      const { interaction } = props;
      const { chartRef } = props;
      const extendsParam = {};
      if (color) {
        (extendsParam as any).color = color;
      }
      if (legend) {
        (extendsParam as any).legend = legend;
      }
      if (interaction?.dataZoom) {
        (extendsParam as any).dataZoom = [
          { start: 0 },
          { type: 'inside', show: false, resetText: interaction.dataZoom.resetText },
        ];
      }
      if (chartRef) {
        (extendsParam as any).chartRef = chartRef;
      }
      return {
        ...extendsParam,
        height: props.height,
        xAxis: { data: xAxis },
        dataSource,
      };
    }
    const extendsParam = {};
    const { chartRef } = props;
    if (chartRef) {
      (extendsParam as any).chartRef = chartRef;
    }
    const { color } = props;
    if (color) {
      (extendsParam as any).color = color;
    }
    return {
      ...props,
      ...extendsParam,
    };
  }
}
