import React from 'react';
import { addDefaultOption } from '../common/optionsHelp';
import { max } from 'lodash-es';
import { AxisOptions, GridOptions, Data, ChartRef } from '../_type';
import { Line } from '../basicLine';
export interface StatProps {
  /**
   * 图表宽度
   */
  width?: number | string;
  /**
   * 图表高度
   */
  height: number | string;
  /**
   * 图表x轴
   */
  xAxis?: AxisOptions;
  /**
   * 图表y轴
   */
  yAxis?: AxisOptions;
  /**
   * 主题
   */
  theme?: string;
  /**
   * 图表的数据，可以是任意类型
   */
  dataSource: Data[];
  /**
   * 直角坐标系内绘图网格，单个 grid 内最多可以放置上下两个 X 轴，左右两个 Y 轴。
   */
  grid?: GridOptions;
  /**
   * 绘线颜色
   */
  color?: string[];
  /**
   * 单位
   */
  unit?: string | string[];
  /**
   * 是否显示动画
   */
  animation?: boolean;
  /**
   * 统计信息
   * @property textAlign - 文本对齐方式，'center' 居中（默认） | 'left' 左对齐
   * @property subTitle - 数值下方的副标题，支持 ReactNode（文字、图标等任意 JSX）
   * @property subTitleStyle - 副标题容器的自定义样式，会浅合并到默认样式之上（同名属性覆盖默认值）。
   *   适用场景：当业务方传入较大的 `label.size` 导致数值文本与 subTitle 重叠时，可通过此属性
   *   自定义 marginTop/top/bottom 等位置参数手动避让。
   *   示例：当 label.size = 80 时，可传 { marginTop: 60 } 让 subTitle 下移以避开数值。
   */
  stat: {
    /**
     * 主数值文本配置。
     * `size` 是**期望字号 / 最大字号**（对齐 v2 f9c03ace）：不横向溢出时按该值渲染，
     * 会溢出时被向下 clamp 到自适应档位，因此渲染结果可能小于传入值。
     */
    label?: { value?: number | string; size?: number; color?: string; formatter?: (value: any) => any; padding?: number[] };
    title?: { value?: string; color?: string; size?: number };
    unit?: string;
    showArea?: boolean;
    background?: { show?: boolean; radius?: number; fillColor?: string };
    textAlign?: 'center' | 'left';
    subTitle?: string | React.ReactNode;
    subTitleStyle?: React.CSSProperties;
    [key: string]: any;
  };
  /**
   * 图表实例
   */
  chartRef?: (chart?: ChartRef) => void;
}

export default class BasicStat extends Line<StatProps> {
  getOptions(props) {
    const newProps = this.adaptorStatOptions(props || this.props);
    return addDefaultOption(newProps, false);
  }

  /**
   * 副标题（subTitle）渲染为 Canvas 之上的一层绝对定位 DOM
   * （对齐 v2 67f8b46f「feat: stat支持subtitle」+ a96067ac「feat(stat): subtitle支持自定义样式」）：
   * - 默认锚在容器中线下方 20px（top: 50% + marginTop: 20），水平对齐跟随 stat.textAlign
   * - stat.subTitleStyle 浅合并到默认样式之上，用于大字号 label.size 场景的手动避让
   */
  render() {
    const { width, height, stat } = this.props;
    const align = stat?.textAlign || 'center';
    const defaultSubTitleStyle: React.CSSProperties = {
      position: 'absolute',
      top: '50%',
      marginTop: 20,
      left: align === 'left' ? 16 : 0,
      right: align === 'left' ? 'auto' : 0,
      textAlign: align,
      fontSize: 12,
      lineHeight: '20px',
      color: typeof stat?.subTitle === 'string' ? 'rgba(0, 0, 0, 0.5)' : undefined,
      pointerEvents: 'none',
    };
    return (
      <div style={{ position: 'relative', width, height }}>
        <div style={{ width: '100%', height: '100%' }} ref={e => (this as any).proxyElement = e} />
        {stat?.subTitle && (
          <div style={{ ...defaultSubTitleStyle, ...(stat?.subTitleStyle || {}) }}>
            {stat.subTitle}
          </div>
        )}
      </div>
    );
  }

  adaptorStatOptions(props) {
    const extendsParam = {
      grid: { top: 0, left: 0, bottom: 0, right: 0 },
      legend: {
        show: false,
      },
      yAxis: {
        type: 'value',
        // 整个 y 轴不显示（对齐 v2 9a519ff3「优化数字统计组件的样式」）
        show: false,
        axisLabel: { inside: false, show: false },
        splitLine: {
          show: false,
        },
        // 轴线一并隐藏（对齐 v2 9a519ff3）
        axisLine: {
          show: false,
        },
        max: this.getMaxValue(props),
        // 历史背景：v2 提交 f635a4c2 删掉了原先挂在 splitLine 上的
        // `formatter() { return ''; }` —— splitLine 并不支持 formatter，是个无效配置，
        // y 轴已经整体 show: false，更没有保留的必要。
      },
      tooltip: {
        trigger: 'axis',
        show: false,
        // 坐标轴指示器，坐标轴触发有效
        axisPointer: {
          show: false,
          // 默认为直线，可选为：'line' | 'shadow'
          type: 'line',
          shadowStyle: {
            color: '#e5e5e5',
          },
        },
        position: [null, '70%'],
      },
      dataSource: this.setAreaStyle(props.dataSource || []),
      dataZoom: [{ start: 0 }, { type: 'inside', show: false, showResetBtn: false, resetText: '重置', enable: false }],
      // 动画默认关闭（对齐 v2 b03acd79 feat: 默认关闭动画）
      animation: props.animation || false,
    };
    // subTitle / subTitleStyle 仅由本组件 render() 渲染为 Canvas 之上的 DOM 副标题，
    // canvas 侧 stat 并不消费这两个字段；且 ReactNode 形式的 subTitle 携带 fiber 循环引用，
    // 进入 chart option 后会被 canvas OptionManager.mergeOption → assignEx 的无环保护深拷贝
    // （commonUtil.clone(obj, true)）无限递归，触发 Maximum call stack size exceeded。
    // v2（67f8b46f / a96067ac）未做剥离，ReactNode 示例在 v2 同样存在此隐患；
    // master 移植时补上防护，只保证这两个字段不出现在传给 chart 的 option 中。
    let chartStat: any = props.stat;
    if (chartStat && typeof chartStat === 'object') {
      chartStat = { ...chartStat };
      delete chartStat.subTitle;
      delete chartStat.subTitleStyle;
    }
    return {
      ...props,
      ...extendsParam,
      stat: chartStat,
    };
  }
  /**
   * 设置面积图
   * @param dataSource
   */
  setAreaStyle(dataSource) {
    const dataSourceList: any = [];
    dataSource.forEach((line) => {
      dataSourceList.push({
        ...line,
        areaStyle: {
          // 面积填充由 0.3 降为 0.1，对齐 v2 f51819a0「feat: 优化统计数字样式」
          opacity: 0.1,
        },
      });
    });
    return dataSourceList;
  }

  /**
   * 获取数据的最大值
   * @param props
   */
  getMaxValue(props) {
    const dataSource = props.dataSource || [];
    let maxValue = 0;
    dataSource.forEach((line) => {
      const curMax: any = max(line.data || []);
      if (curMax > maxValue) {
        maxValue = curMax;
      }
    });
    return this.accMul(maxValue, 3);
  }

  // 乘法函数，用来得到精确的乘法结果
  // 说明：javascript的乘法结果会有误差，在两个浮点数相乘的时候会比较明显。这个函数返回较为精确的乘法结果。
  // 调用：accMul(arg1,arg2)
  // 返回值：arg1乘以arg2的精确结果
  accMul(arg1, arg2) {
    let m = 0;
    const s1 = arg1.toString();
    const s2 = arg2.toString();
    try {
      m += s1.split('.')[1].length;
    } catch (e) {}
    try {
      m += s2.split('.')[1].length;
    } catch (e) {}
    return (Number(s1.replace('.', '')) * Number(s2.replace('.', ''))) / (10 ** m);
  }
}
