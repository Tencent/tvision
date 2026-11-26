import React from 'react';
import { Chart as Tcharts } from 'tvision-charts';
import { TvisionChartsProps } from './type';

export default class TvisionCharts extends React.PureComponent<TvisionChartsProps, {}> {
  public instance: Tcharts | null;
  /** 标记，图表示例是否为第一次update */
  private instanceFirstUpdated: boolean;
  private containerRef: React.RefObject<HTMLDivElement>;

  constructor(props) {
    super(props);
    this.instance = null;
    this.instanceFirstUpdated = true;
    this.containerRef = React.createRef();
  }
  /**
   * 组件完成加载
   */
  componentDidMount() {
    this.renderChart();
    this.updateChart();
  }
  /**
   * 组件即将卸载
   */
  componentWillUnmount(): void {
    this.destroyChart();
  }

  /**
   * 是否更新
   * @param prevProps
   */
  componentDidUpdate(prevProps: Readonly<TvisionChartsProps>) {
    if (prevProps.chartType !== this.props.chartType) {
      this.destroyChart();
      this.renderChart();
    }
    if (
      prevProps.options !== this.props.options
      || prevProps.theme !== this.props.theme
    ) {
      this.updateChart();
    }
  }
  /**
   * 销毁chart组件
   */
  destroyChart() {
    this.instance?.destroy();
    this.instance = null;
    this.instanceFirstUpdated = true;
    if (typeof this.props.onChartDestroyed === 'function') {
      // 调用回调
      this.props.onChartDestroyed();
    }
  }
  /**
   * 获取chart组件
   * @returns
   */
  getInstance() {
    return this.instance;
  }

  renderChart() {
    if (!this.containerRef.current || !this.props.chartType) return;
    if (!this.instance) {
      this.instance = new Tcharts(this.props.chartType, this.containerRef.current);
      if (typeof this.props.onChartReady === 'function') {
        // 调用回调
        this.props.onChartReady(this.instance);
      }
    }
  }

  updateChart() {
    if (this.props.options && this.instance) {
      this.instance.setOption(this.props.options, this.props.theme || '');
      if (!this.instanceFirstUpdated && typeof this.props.onChartUpdated === 'function') {
        this.props.onChartUpdated(this.instance);
      }
      this.instanceFirstUpdated = false;
    }
  }

  render() {
    const { style, className = '' } = this.props;
    return (
      <div
        ref={this.containerRef}
        className={`tvision-charts-react ${className}`}
        style={{
          height: '100%',
          ...style,
        }}
      />
    );
  }
}
