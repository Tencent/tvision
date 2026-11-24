import React from 'react';
import { compareObjWithoutFunction } from './compareObjWithoutFunction';
import { ChartCore } from 'tvision-charts';

export interface ChartProps {
  height: number | string;
  width?: number | string;
  theme?: string;
  dataSource?: any[];
  chartRef?: any;
  geo?: any;
}

export abstract class ChartComponent<T extends ChartProps> extends React.Component<T, {height: number}> {
  // private theme
  private dom;
  private proxyElement;

  abstract chartType: string;

  constructor(props) {
    super(props);
    this.state = {
      height: 0,
    };
  }

  // 支持自定义height
  getHeight(props) {
    return props.height;
  }
  /**
   * 组件挂载后调用
   */
  componentDidMount() {
    const height = this.getHeight(this.props);
    this.setState({
      height,
    }, () => {
      // 使用requestAnimationFrame确保DOM已经完全渲染（对齐 v2 1c0aa9a8
      // 「优化图表加载时序问题」：setState 回调里同步初始化，个别场景下
      // proxyElement 尚未完成挂载，导致图表初始化失败/拿到错误尺寸）
      requestAnimationFrame(() => {
        // 再次检查proxyElement是否存在，确保DOM已挂载
        if (this.proxyElement) {
          this.dom = new ChartCore(this.chartType, this.proxyElement);
          const { theme } = this.props;
          const options = this.getOptions(null);
          this.dom.setOption(options, theme);
          if (options.chartRef) {
            options.chartRef(this.dom);
          }
        } else {
          // 如果proxyElement还不存在，延迟重试
          setTimeout(() => {
            this.initializeChart();
          }, 50);
        }
      });
    });
  }

  /**
   * 初始化图表（对齐 v2 1c0aa9a8：proxyElement 缺失时的延迟重试入口）。
   * 已知隐患（v2 同样存在，保持一致未擅改）：若组件在重试期间被卸载，
   * React 会把 ref 置回 null，本方法会以 50ms 间隔无限重试 —— 必要时
   * 可在 componentWillUnmount 里加卸载标志位防护。
   */
  initializeChart() {
    if (!this.proxyElement) {
      // 如果proxyElement仍然不存在，继续延迟重试
      setTimeout(() => {
        this.initializeChart();
      }, 50);
      return;
    }

    this.dom = new ChartCore(this.chartType, this.proxyElement);
    const { theme } = this.props;
    const options = this.getOptions(null);
    this.dom.setOption(options, theme);
    if (options.chartRef) {
      options.chartRef(this.dom);
    }
  }

  /**
   * 增加对象销毁的逻辑
   */
  componentWillUnmount() {
    this.dom?.destroy?.();
    this.dom = null;
  }

  componentWillReceiveProps(props) {
    if (typeof this.dom?.setOption !== 'function') {
      return;
    }
    if (compareObjWithoutFunction(this.props, props)) {
      return;
    }
    const { theme } = props;
    this.dom.setOption(this.getOptions(props) || {}, theme);
  }
  /**
   * 组件render方法
   * @returns
   */
  render() {
    const {  width, height } = this.props;
    return (
      <div style={{ height, width }} ref={e => this.proxyElement = e}></div>
    );
  }

  abstract getOptions(props);
}
