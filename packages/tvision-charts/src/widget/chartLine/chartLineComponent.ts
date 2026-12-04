import ChartLine from './chartLine';
import { checkPoint, get, getByPath, getIndexRangeFromPercent, getMax, getPointFromRect, isNum, quicklyFindInArray, simpleFilter } from '../../utils/commonUtil';
import { Convertor } from '../../interface/convertor';
import { SERIE_SHOW_TYPE, CONNECT_NULLS, FULL_NULLS, ChartTypeEnum } from '../../utils/constant';
import TooltipControl from '../../component/tooltip/TooltipControl';
import TooltipHandler from './TooltipHandler';
import ClickEventControl from '../../event/ClickEventControl';
import ClickHandler from './ClickHandler';
import { ChartCore } from '../../chart-core';
import { clipPath } from '../../utils/drawUtil';
import BasicConvertor, { transformWithCoordinate } from '../../interface/basicConvertor';
import { stackLineBar } from '../../utils/stackLineAndBar';
import Pipeline from 'src/interface/pipeline';
import { GlobalMarkArea } from '../../remark/markArea';
import { GlobalMarkLine } from '../../remark/markLine';
import MarkLineManager from '../../remark/markLineManager';
import { StatRenderItem } from '../../remark/stat';

export class ChartLineComponent extends BasicConvertor implements Convertor {
  globalMarkArea: GlobalMarkArea;
  globalMarkLine: GlobalMarkLine;
  public markLineManager: MarkLineManager;
  public statRenderItem: StatRenderItem;
  /**
   * 获取处理类型
   * @returns
   */
  public getHandleType = () => ChartTypeEnum.line.valueOf();
  // 创建单个chart
  public drawOneChart = (param: {
    pipeline: ChartLine;
    canvasContext: CanvasRenderingContext2D;
    chart: ChartCore;
  }) => {
    param.pipeline.setViewClip(param.chart.chartLineViewClip);
    param.pipeline.draw(param.canvasContext);
  };

  public afterUpdateOption(chart: ChartCore): void {
    chart.dependency.effect('ChartLineComponent_afterUpdateOption', () => {
      const globalMarkArea = new GlobalMarkArea(chart.optionManager, chart.coordinateControl);
      chart.barLayer.add(globalMarkArea);
      this.globalMarkArea = globalMarkArea;

      const globalMarkLine = new GlobalMarkLine(chart.optionManager, chart.coordinateControl, chart.dataContainer);
      chart.operatorLayer.add(globalMarkLine);
      this.globalMarkLine = globalMarkLine;

      const markLineManager = new MarkLineManager();
      this.markLineManager = markLineManager;
      chart.bottomLayer.add(markLineManager);

      const statRenderItem = new StatRenderItem(chart.dataContainer, chart.optionManager, chart.coordinateControl);
      this.statRenderItem = statRenderItem;
      chart.operatorLayer.add(statRenderItem);

      const array = [
        { name: 'mousedown', callback: event => markLineManager?.handleMouseDown(event) },
        { name: 'mousemove', callback: event => markLineManager?.handleMouseMove(event) },
        { name: 'mouseup', callback: event => markLineManager?.handleMouseUp(event) },
        { name: 'mouseleave', callback: event => markLineManager?.handleMouseLeave(event) },
      ];

      array.forEach((item) => {
        chart.eventHandler.registerListener(item.name, item.callback);
      });

      return () => {
        chart.barLayer.remove(globalMarkArea);
        chart.operatorLayer.remove(globalMarkLine);
        chart.bottomLayer.remove(markLineManager);
        chart.operatorLayer.remove(statRenderItem);
        markLineManager.destroy();
        array.forEach((item) => {
          chart.eventHandler.unRegisterListener(item.name, item.callback);
        });
      };
    });
  }

  /**
   * 变换图元数据
   * @param chart
   */
  public transformChart(chart: ChartCore)  {
    transformWithCoordinate(chart, arr => simpleFilter(arr, (ele) => {
      if (ele instanceof ChartLine) {
        return ele;
      }
    }));
    if (this.globalMarkArea) {
      this.globalMarkArea.calculateArea();
      this.globalMarkArea.dirtyItself();
    }
    if (this.globalMarkLine) {
      this.globalMarkLine.calculateMarkLine();
      this.globalMarkLine.dirtyItself();
    }
    if (this.markLineManager) {
      this.markLineManager.handleData(chart.optionManager, chart.coordinateControl);
      this.markLineManager.dirtyItself();
    }

    if (this.statRenderItem) {
      this.statRenderItem.calculateStat();
      this.statRenderItem.dirtyItself();
    }
  }

  public handleForCreateChart = (param: {  pipelines: Pipeline[] })  => {
    stackLineBar(param.pipelines);
  };

  public createChart = (optionManager, seriesItem, eventHandler, extendsParam: any = {}) => {
    // 注册tooltip的监听
    TooltipControl.registerHandler('line', new TooltipHandler());
    ClickEventControl.registerHandler('line', new ClickHandler());
    const indexRange = optionManager.getIndexRange();
    if (seriesItem?.data?.length > 0) {
      const xAxisIndex = get(seriesItem, 'xAxisIndex', 0);
      const seriesItemLabel = get(seriesItem, 'label');
      const yAxisIndex = get(seriesItem, 'yAxisIndex', 0);
      const stack = get(seriesItem, 'stack');
      const { areaStyle } = seriesItem;
      const chartLine = new ChartLine(optionManager, seriesItem, eventHandler);
      const { data } = seriesItem;
      // 设置填充配置
      chartLine.setAreaStyle(areaStyle);
      // 设置图元label
      chartLine.setSerieLabel(seriesItemLabel);
      // 设置分组id
      chartLine.setStack(stack);
      // 设置x轴索引
      chartLine.setXAxisIndex(xAxisIndex);
      // 设置y轴索引
      chartLine.setYAxisIndex(yAxisIndex);
      // 设置索引范围
      chartLine.setIndexRange(indexRange.startIndex, indexRange.endIndex, true);
      // 设置是否光滑
      chartLine.setSmooth(get(seriesItem, 'smooth'));
      // 设置 emphasis.focus（用于 hover 联动淡化）
      chartLine.setFocus(get(seriesItem, 'emphasis.focus'));
      chartLine.setStep(get(seriesItem, 'step'));
      chartLine.setMemoryPriority(get(seriesItem, 'memoryPriority'));
      // 设置百分比宽度
      chartLine.setPercent(get(seriesItem, 'barWidth'));
      // 设置是否有动画
      // 动画默认关闭（对齐 v2 6d3c936d feat: 默认关闭动画效果）
      chartLine.setAnimation(optionManager.getFromOption('animation', false));
      chartLine.setOptimization(get(seriesItem, 'sampling'));
      // 设置名字
      chartLine.setName(seriesItem.name, true);
      // 设置zindex
      chartLine.setZIndex(seriesItem.z, true);
      chartLine.setSymbolOptions(get(seriesItem, 'symbol', false));
      // 设置是否可见性
      chartLine.setVisible(getByPath(seriesItem, ['visible'], true));
      chartLine.setChart(extendsParam.chart);
      let lineWidth;
      // 推荐使用lineStyle.width设置曲线的宽度。当曲线的宽度设置为0， 不绘制曲线
      if (get(seriesItem, 'lineStyle.width') === 0) {
        lineWidth = 0.1;
      } else {
        lineWidth = get(seriesItem, 'lineStyle.width') || get(seriesItem, 'lineStyle.normal.width');
      }

      // data.forEach((item) => {
      //     if (isNum(item)) {
      //         chartLine.setDataIndex(dataIndex);
      //     }
      //     dataIndex++;
      // });
      chartLine.setDataIndex(get(data, 'length'));
      if (!lineWidth) {
        // 设置线宽
        chartLine.setLineWidth(2);
      } else {
        // 设置线宽
        chartLine.setLineWidth(lineWidth);
      }
      let lineOpacity = get(seriesItem, 'lineStyle.opacity');
      if (lineOpacity !== undefined && lineOpacity !== null) {
        lineOpacity = 1 - parseFloat(lineOpacity) || 0;
        // 设置透明度
        chartLine.setLineOpacity(lineOpacity);
      }
      // 设置颜色
      chartLine.setColor(get(seriesItem, 'color') || extendsParam.color);
      // 设置宽度
      chartLine.width = extendsParam.width;
      // 设置高度
      chartLine.height = extendsParam.height;
      const connectNulls = get(seriesItem, 'connectNulls', false);
      const fullNulls = get(seriesItem, 'fullNulls', false);
      if (connectNulls === true) {
        chartLine.setConnectType(CONNECT_NULLS);
      } else if (fullNulls === true) {
        chartLine.setConnectType(FULL_NULLS);
      }

      const paths = [
        'yAxis.min',
        'yAxis.max',
        `yAxis.${yAxisIndex}.min`,
        `yAxis.${yAxisIndex}.max`,
        'xAxis.min',
        'xAxis.max',
        `xAxis.${xAxisIndex}.min`,
        `xAxis.${xAxisIndex}.max`,
      ];

      const hasLimitValue = quicklyFindInArray(paths, (path) => {
        if (isNum(optionManager.getFromOption(path))) {
          return true;
        }
      });

      if (hasLimitValue) {
        chartLine.supportClip(true);
      }
      const showType = simpleFilter(get(seriesItem, 'showType'), (sType) => {
        switch (sType) {
          case SERIE_SHOW_TYPE.BAR:
            return sType;
          case SERIE_SHOW_TYPE.LINE:
            return sType;
          case SERIE_SHOW_TYPE.SCATTER:
            return sType;
          case SERIE_SHOW_TYPE.SCATTER_TRIANGLE:
            return sType;
          default:
        }
      });
      chartLine.setShowType([SERIE_SHOW_TYPE.LINE]);
      if (showType.length > 0) {
        chartLine.setShowType(showType);
      }
      return chartLine;
    }
  };
  /**
   * 绘制前的预绘制
   * @param param
   */
  public beforeDraw =(param: {chart: ChartCore, canvasContext: CanvasRenderingContext2D}) => {
    const { chart, canvasContext } = param;
    const pipelines = chart.dataContainer.getPipelines();
    let pointLength = 0;
    const endIndexArray: Array<number> = [];
    const needDrawBars: Array<ChartLine> = simpleFilter(pipelines, (pipe: ChartLine) => {
      if (pipe instanceof ChartLine && pipe.isVisible()) {
        const length = getByPath(pipe.getPointInfoList(), ['length'], 0);
        pointLength = getMax(pointLength, length);
        const { endIndex } = getIndexRangeFromPercent(length, 0, pipe.drawPercent);
        endIndexArray.push(endIndex);
        if (pipe.getShowType().indexOf('bar') >= 0) {
          return pipe;
        }
      }
    });

    const coordinateRect = chart.coordinateControl.coordinate.getCoordinateRect();
    clipPath(canvasContext, getPointFromRect(coordinateRect), () => {
      for (let i = 0; i < pointLength; i++) {
        const infos: Array<{ pipe: ChartLine; y: number; trueValue: number }> = [];
        for (let j = 0; j < needDrawBars.length; j++) {
          const pipe = needDrawBars[j];
          const endIndex = endIndexArray[j];
          const pointInfos = pipe.getPointInfoList();
          if (endIndex >= i) {
            if (pointInfos[i] && checkPoint(pointInfos[i].point)) {
              infos.push({ pipe, y: pointInfos[i].point.y, trueValue: pointInfos[i].getYValue() });
            }
          }
        }
        // 堆叠图调换位置,数值大的画在底部
        infos.sort((a, b) => {
          const v = a.y - b.y;
          if (v == 0) {
            // 数值一样的(原始数据为0)，就比较原始数据，
            return a.trueValue - b.trueValue;
          }
          return v;
        });
        infos.forEach((item: { pipe: ChartLine }) => {
          item.pipe.drawBarByIndex(canvasContext, i);
        });
      }
    });
  };
}
