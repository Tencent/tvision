import ChartScatter from './chartScatter';
import TooltipHandler from './TooltipHandler';
import { Convertor } from '../../interface/convertor';
import { ChartTypeEnum } from '../../utils/constant';
import { ChartCore } from '../../chart-core';
import TooltipControl from '../../component/tooltip/TooltipControl';
import BasicConvertor, { transformWithCoordinate } from '../../interface/basicConvertor';
import { clipPath } from '../../utils/drawUtil';
import { get, getByPath, getPointFromRect, simpleFilter } from '../../utils/commonUtil';

export class ChartScatterComponent extends BasicConvertor implements Convertor {
  /**
   * 获取处理类型
   * @returns
   */
  public getHandleType = () => ChartTypeEnum.scatter.valueOf();

  /**
   * 创建单个 chart
   */
  public createChart = (optionManager, seriesItem, eventHandler, extendsParam: any = {}) => {
    // 注册 tooltip 的监听
    TooltipControl.registerHandler(ChartTypeEnum.scatter.valueOf(), new TooltipHandler());
    if (!(seriesItem?.data?.length > 0)) {
      return;
    }
    const chartScatter = new ChartScatter(optionManager, seriesItem, eventHandler);
    // 设置轴索引
    chartScatter.setXAxisIndex(get(seriesItem, 'xAxisIndex', 0));
    chartScatter.setYAxisIndex(get(seriesItem, 'yAxisIndex', 0));
    // 设置图元 label
    chartScatter.setSerieLabel(get(seriesItem, 'label'));
    // 设置名字
    chartScatter.setName(seriesItem.name, true);
    // 设置 zindex
    chartScatter.setZIndex(seriesItem.z, true);
    // 设置颜色
    chartScatter.setColor(get(seriesItem, 'color') || get(seriesItem, 'itemStyle.color') || extendsParam.color);
    // 设置是否可见性
    chartScatter.setVisible(getByPath(seriesItem, ['visible'], true));
    // 散点图首版无入场动画
    chartScatter.setAnimation(false);
    chartScatter.setChart(extendsParam.chart);
    chartScatter.width = extendsParam.width;
    chartScatter.height = extendsParam.height;
    return chartScatter;
  };

  /**
   * 变换图元数据
   * @param chart
   */
  public transformChart(chart: ChartCore) {
    transformWithCoordinate(chart, arr => simpleFilter(arr, (ele) => {
      if (ele instanceof ChartScatter) {
        return ele;
      }
    }));
  }

  /**
   * 绘制单个 chart，超出绘图区的散点被裁掉
   */
  public drawOneChart = (param: {
    pipeline: ChartScatter;
    canvasContext: CanvasRenderingContext2D;
    chart: ChartCore;
  }) => {
    const { pipeline, canvasContext, chart } = param;
    const coordinateRect = chart?.coordinateControl?.coordinate?.getCoordinateRect?.();
    if (!coordinateRect) {
      pipeline.draw(canvasContext);
      return;
    }
    clipPath(canvasContext, getPointFromRect(coordinateRect), () => {
      pipeline.draw(canvasContext);
    });
  };
}

export default ChartScatterComponent;
