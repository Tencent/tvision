import ChartHBar from './chartHBar';
import { Convertor } from '../../interface/convertor';
import TooltipControl from '../../component/tooltip/TooltipControl';
import TooltipHandler from './TooltipHandler';
import ClickEventControl from '../../event/ClickEventControl';
import ClickHandler from './ClickHandler';
import { ChartTypeEnum } from '../../utils/constant';
import { isNum } from '../../utils/commonUtil';
import BasicConvertor from '../../interface/basicConvertor';

/**
 * ChartHBarComponent
 */
export class ChartHBarComponent extends BasicConvertor implements Convertor {
  // 获取处理类型
  public getHandleType = () => ChartTypeEnum.HBar.valueOf();
  // 创建单个图元
  public createChart = (optionManager, seriesOptions, eventHandler, otherParam) => {
    const series = optionManager.getFromOption('series');
    // 注册tooltip的监听
    TooltipControl.registerHandler('hbar', new TooltipHandler());
    ClickEventControl.registerHandler('hbar', new ClickHandler());

    const seriesItem = series[0];
    const extendsParam = otherParam || {};
    // 一个 hBar 图表只应对应「一个」ChartHBar 实例 —— 它一次性消费整个 series 数组
    // （下面 new ChartHBar(optionManager, series, ...) 传的是全量 series，
    // seriesName 也写死取 series.0），每条 series 对应表格里的一行。
    //
    // 但 pipelineFactory.getPipelineInstance 是 `series.forEach` 逐条调 createChart 的，
    // 缺这个守卫时 N 条 series 会产出 N 个 ChartHBar，每个实例都把全部 N 行画一遍：
    //   1. label 文本在同一坐标叠加 N 次，抗锯齿边缘 alpha 累积 → 视觉上重影 / 发虚；
    //   2. 绘制量与命中判断都变成 O(N²)（600 行时 = 36 万次行绘制）。
    // 虚拟滚动（v2 b6a0e452）把行数放大到几百上千后这个既有缺陷才暴露出来。
    // 这里只在第一条 series 上建实例，其余直接返回 undefined（factory 会跳过）。
    if (isNum(extendsParam.seriesIndex)
      ? extendsParam.seriesIndex > 0
      : (seriesOptions && seriesItem && seriesOptions !== seriesItem)) {
      return;
    }
    if (seriesItem?.data?.length > 0) {
      const chartHBar = new ChartHBar(optionManager, series, eventHandler);
      // 设置名字
      chartHBar.setName(seriesItem.name, true);
      // 设置颜色
      chartHBar.setColor(extendsParam.color);
      // 设置宽度
      chartHBar.width = extendsParam.width;
      // 设置高度
      chartHBar.height = extendsParam.height;
      // 设置图元类型
      chartHBar.setSeriesType(this.getHandleType());
      // 设置图元名字
      chartHBar.setSeriesName(optionManager.getFromOption('series.0.name', ''));
      // 设置索引
      chartHBar.setSeriesIndex(0);
      return chartHBar;
    }
  };
}
