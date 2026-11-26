import ChartBar from './chartBar';
import { Convertor } from '../../interface/convertor';
import { addIfAbsent, get, getByPath, isNum, quicklyForEach } from '../../utils/commonUtil';
import TooltipControl from '../../component/tooltip/TooltipControl';
import TooltipHandler from './TooltipHandler';
import ClickEventControl from '../../event/ClickEventControl';
import ClickHandler from './ClickHandler';
import MinMaxBarPlugin from './plugins/minMaxBarPlugin';
import DashBarPlugin from './plugins/dashBarPlugin';
import RetroLCDBarPlugin from './plugins/retroLCDBarPlugin';
import BarPlugin from './plugins/barPlugin';
import { ChartTypeEnum } from '../../utils/constant';
import { ChartCore } from '../../chart-core';
import { clipDrawRect } from '../../utils/drawUtil';
import BasicConvertor from '../../interface/basicConvertor';
import { stackLineBar } from '../../utils/stackLineAndBar';
import { normalizeThresholds } from '../../utils/thresholdUtil';
import Pipeline from '../../interface/pipeline';
import { GlobalMarkArea } from '../../remark/markArea';
import { GlobalMarkLine } from '../../remark/markLine';


type StackInfoItem = { isStack: boolean; stack?: string; list: Array<ChartBar> };
export class ChartBarComponent extends BasicConvertor implements Convertor {
  globalMarkArea: GlobalMarkArea;
  globalMarkLine: GlobalMarkLine;
  // 获取处理的类型
  public getHandleType = () => ChartTypeEnum.bar.valueOf();
  /**
   * 绘制单个图形
   * @param param
   */
  public drawOneChart = (param: {
    pipeline: ChartBar;
    canvasContext: CanvasRenderingContext2D;
    chart: ChartCore;
  }) => {
    const { pipeline, canvasContext, chart } = param;
    const coordinateRect = chart.coordinateControl.coordinate.getCoordinateRect();
    clipDrawRect(canvasContext, pipeline.draw.bind(pipeline), coordinateRect);
  };
  public afterUpdateOption(chart: ChartCore): void {
    chart.dependency.effect('ChartBarComponent_afterUpdateOption', () => {
      const globalMarkArea = new GlobalMarkArea(chart.optionManager, chart.coordinateControl);
      chart.barLayer.add(globalMarkArea);
      this.globalMarkArea = globalMarkArea;

      const globalMarkLine = new GlobalMarkLine(chart.optionManager, chart.coordinateControl, chart.dataContainer);
      chart.operatorLayer.add(globalMarkLine);
      this.globalMarkLine = globalMarkLine;
      return () => {
        chart.barLayer.remove(globalMarkArea);
        chart.operatorLayer.remove(globalMarkLine);
      };
    });
  }

  public handleForCreateChart = (param: { pipelines: Pipeline[] }) => {
    stackLineBar(param.pipelines);
  };
  /**
 * 变换图形位置
 * @param chart
 */
  public transformChart(chart: ChartCore) {
    const series = chart.optionManager.getFromOption('series') || [];
    const { coordinate } = chart.coordinateControl;
    const maps = {};
    series.forEach((seriesItem) => {
      // 对series进行分组
      const xAxisIndex = seriesItem.xAxisIndex || 0;
      const yAxisIndex = seriesItem.yAxisIndex || 0;
      maps[xAxisIndex] = maps[xAxisIndex] || {};
      maps[xAxisIndex][yAxisIndex] = maps[xAxisIndex][yAxisIndex] || [];
      const array = maps[xAxisIndex][yAxisIndex];
      array.push(seriesItem.data || []);
    });


    const chartBars: Array<ChartBar> = [];
    chart.dataContainer.getPipelines().forEach((pipeline) => {
      if (pipeline instanceof ChartBar) {
        chartBars.push(pipeline);
      }
    });
    const handleCoordinateInfo = (pipeline: ChartBar) => {
      if (!(pipeline instanceof ChartBar)) {
        return;
      }
      const xAxisIndex = pipeline.getXAxisIndex();
      const yAxisIndex = pipeline.getYAxisIndex();

      // const arrays = maps[xAxisIndex][yAxisIndex];
      // let max = 0;
      // //  fix me, max的获取方式要修改
      // quicklyForEach(arrays, (seriesItem) => {
      //   if (max < seriesItem.length) {
      //     max = seriesItem.length;
      //   }
      // });
      // const coordinate = chart.coordinateControl.getCoordinate();
      // pipeline.setCoordinate(coordinate);
      const coordinateInfo = chart.getCoordinateInfo(xAxisIndex, yAxisIndex);
      pipeline.setMatrix(coordinateInfo.transformMatrix);
      // coordinate的刻度和折线的点有一对一的关系，coordinate刻度的显示范围有多少，折线的点的展示范围就有多少。
      pipeline.setIndexRange(coordinateInfo.startIndex, coordinateInfo.endIndex);
      pipeline.calculatePointInfo();

      const plugin = pipeline.getPlugin();
      if (plugin instanceof RetroLCDBarPlugin) {
        const coordinate = chart.coordinateControl.coordinate;
        const verticalAxis = coordinate.getVerticalAxisByIndex(yAxisIndex);
        const horizontalAxis = coordinate.getHorizontalAxisByIndex(xAxisIndex);

        // 判断哪个是数值轴
        const valueAxis = verticalAxis.isValueAxis() ? verticalAxis : horizontalAxis;

        // 判断是否是水平柱状图（水平轴是数值轴时为水平柱状图）——
        // 插件据此决定条纹沿宽度还是高度排列（对齐 v2 57445743）
        const isHorizontalBar = horizontalAxis.isValueAxis();
        plugin.setHorizontal(isHorizontalBar);

        // 获取最大值
        const scaleInfo = valueAxis.getScaleInfo();
        if (scaleInfo && typeof scaleInfo.maxSupport === 'number') {
          plugin.setAxisMax(scaleInfo.maxSupport);
        }
      }

      if (pipeline.isAnimation()) {
        const animation = pipeline.buildAnimation();
        if (chart.animationArray instanceof Array) {
          chart.animationArray.push(animation);
        }
      }
    };

    const map = { horizontal: {}, vertical: {} };
    chartBars.forEach((chartBar: ChartBar) => {
      const yAxisIndex = chartBar.getYAxisIndex();
      const xAxisIndex = chartBar.getXAxisIndex();

      const verticalAxis = coordinate.getVerticalAxisByIndex(yAxisIndex);
      const horizontalAxis = coordinate.getHorizontalAxisByIndex(xAxisIndex);
      if (!verticalAxis || !horizontalAxis) {
        return;
      }
      if (verticalAxis.isValueAxis() == false) {
        if (map.vertical[yAxisIndex] == null) {
          map.vertical[yAxisIndex] = [];
        }
        addIfAbsent(map.vertical[yAxisIndex], chartBar);
      } else if (horizontalAxis.isValueAxis() == false) {
        if (map.horizontal[xAxisIndex] == null) {
          map.horizontal[xAxisIndex] = [];
        }
        addIfAbsent(map.horizontal[xAxisIndex], chartBar);
      }
    });

    const handleChartBarGroup = (map) => {
      const classifyArray: Array<StackInfoItem> = [];
      const stackNameToStackItem: { [key: string]: StackInfoItem } = {};
      let groupCount = 0;
      for (const axisIndex in map) {
        const arr = map[axisIndex];
        // eslint-disable-next-line no-loop-func
        quicklyForEach(arr, (chartBar: ChartBar) => {
          const stack = chartBar.getStack();
          if (stack || isNum(stack)) {
            let stackInfoItem: StackInfoItem = stackNameToStackItem[stack];
            if (!stackInfoItem) {
              stackInfoItem = { isStack: true, list: [] };
              stackNameToStackItem[stack] = stackInfoItem;
              classifyArray.push(stackInfoItem);
              // eslint-disable-next-line no-plusplus
              groupCount++;
            }
            if (addIfAbsent(stackInfoItem.list, chartBar)) {
            }
          } else {
            const stackInfoItem: StackInfoItem = { isStack: true, list: [chartBar] };
            classifyArray.push(stackInfoItem);
            // eslint-disable-next-line no-plusplus
            groupCount++;
          }
        });
      }
      quicklyForEach(classifyArray, (stackInfoItem: StackInfoItem, index) => {
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        quicklyForEach(stackInfoItem.list, (chartBar: ChartBar, ind) => {
          chartBar.setGroupCount(groupCount);
          chartBar.setIndex(index);
          // chartBar.setLevel(stackInfoItem.list.length - ind - 1); // 这行代码有问题，不同group出现相同level，总排序的就不对
        });
      });
    };

    handleChartBarGroup(map.vertical);
    handleChartBarGroup(map.horizontal);

    chartBars.forEach((chartBar: ChartBar) => {
      handleCoordinateInfo(chartBar);
    });

    if (this.globalMarkArea) {
      this.globalMarkArea.calculateArea();
      this.globalMarkArea.dirtyItself();
    }
    if (this.globalMarkLine) {
      this.globalMarkLine.calculateMarkLine();
      this.globalMarkLine.dirtyItself();
    }
  }
  /**
   * 创建图形
   * @param optionManager
   * @param seriesItem
   * @param eventHandler
   * @param extendsParameter
   * @returns
   */
  public createChart = (optionManager, seriesItem, eventHandler, extendsParameter) => {
    const extendsParam = extendsParameter || {};
    const { seriesIndex, series, color: indeColor, chart } = extendsParam;
    // 计算柱子的偏移
    const barOffset = this.getBarOffset(series.length, seriesIndex);

    // 注册tooltip的监听
    TooltipControl.registerHandler('bar', new TooltipHandler());
    ClickEventControl.registerHandler('bar', new ClickHandler());

    const indexRange = optionManager.getIndexRange();
    if (seriesItem.data?.length > 0) {
      const chartBar = new ChartBar(optionManager, seriesItem, eventHandler);
      // 获取x轴索引
      const xAxisIndex = get(seriesItem, 'xAxisIndex', 0);
      // 获取y轴索引
      const yAxisIndex = get(seriesItem, 'yAxisIndex', 0);
      // 获取文本配置
      const seriesItemLabel = get(seriesItem, 'label', {});
      const pluginOption = get(seriesItem, 'plugin');
      // 获取分组id
      const stack = get(seriesItem, 'stack');
      const { data } = seriesItem;
      let dataIndex = 0;
      chartBar.setFocus(get(seriesItem, 'emphasis.focus'));
      // 设置x轴索引
      chartBar.setXAxisIndex(xAxisIndex);
      // 设置y轴索引
      chartBar.setYAxisIndex(yAxisIndex);
      // 设置文本
      chartBar.setSerieLabel(seriesItemLabel);
      // 设置索引范围
      chartBar.setIndexRange(indexRange.startIndex, indexRange.endIndex, true);
      // 设置name
      chartBar.setName(seriesItem.name, true);
      chartBar.setZIndex(seriesItem.z, true);
      // 设置分组id
      chartBar.setStack(stack);
      // 获取最小高度
      const barMinHeight = get(seriesItem, 'barMinHeight', 2);
      // 设置最小高度
      chartBar.setBarMinHeight(barMinHeight);
      // 设置百分比宽度
      chartBar.setPercent(get(seriesItem, 'barWidth'));
      // 设置最大宽度
      chartBar.setBarMaxWidth(get(seriesItem, 'barMaxWidth'));
      // 获取配置颜色
      const customcColor = get(seriesItem, 'itemStyle.color', null);
      const color = get(seriesItem, 'color', null);
      const customcBorderColor = get(seriesItem, 'itemStyle.barBorderColor', null);
      // 设置是否有动画
      // 动画默认关闭（对齐 v2 6d3c936d feat: 默认关闭动画效果）
      chartBar.setAnimation(optionManager.getFromOption('animation', false));
      // 设置颜色
      chartBar.setColor(customcColor || color || indeColor);
      // 设置边框颜色
      chartBar.setBorderColor(customcBorderColor);
      // 阈值着色配置：分档数据 + 渐变模式都在 thresholds 内，配了即启用，不配走系列色
      const thresholds = normalizeThresholds(get(seriesItem, 'thresholds'));
      if (thresholds) {
        chartBar.setThresholds(thresholds);
      }
      // 设置偏移
      chartBar.setOffset(barOffset);
      // 设置索引
      chartBar.setSeriesIndex(seriesIndex);
      // 是这chart实例
      chartBar.setChart(chart);
      // 从配置获取可见性
      const visible = getByPath(seriesItem, ['visible'], true);
      // 设置是否可见
      chartBar.setVisible(visible);
      const plugin = buildBarPlugin(pluginOption);
      if (plugin) {
        chartBar.setPlugin(plugin);
      }
      if (seriesItem.showBackground) {
        chartBar.setProperty('showBackground', seriesItem.backgroundStyle);
      }
      // 对水平柱状图的选中，做特殊处理
      const xAxisType = optionManager.getFromOption('xAxis.0.type');
      if (seriesItem.itemStyle && xAxisType === 'value') {
        chartBar.setProperty('isHWaterfall', true);
      }

      data.forEach((item) => {
        if (item && isNum(item.value)) {
          chartBar.setDataIndex(dataIndex);
        }
        dataIndex += 1;
      });

      return chartBar;
    }
  };
  /**
 * 获取柱子间的偏移
 * @param seriesCount
 * @param seriesIndex
 * @returns
 */
  public getBarOffset(seriesCount, seriesIndex) {
    const barOffsetsMap = {
      bar1: [0],
      bar2: [-12, 12],
      bar3: [-24, 0, 24],
      bar4: [-36, -12, 12, 36],
      bar5: [-48, -24, 0, 24, 48],
    };
    const barOffsets = barOffsetsMap[`bar${seriesCount > 5 ? 5 : seriesCount}`];
    return barOffsets[seriesIndex > 5 ? 5 : seriesIndex];
  }
}

function buildBarPlugin(pluginOption) {
  let name = '';
  let tooltipFun;
  let config;
  if (typeof pluginOption === 'string') {
    name = pluginOption;
  } else {
    name = getByPath(pluginOption, ['name']);
    tooltipFun = getByPath(pluginOption, ['getTooltip']);
    config = getByPath(pluginOption, ['config']);
  }
  let plugin: BarPlugin;
  switch (name) {
    case 'min_max':
      plugin = new MinMaxBarPlugin();
      break;
    case 'dash_bar':
      plugin = new DashBarPlugin();
      break;
    case 'retro_lcd':
      plugin = new RetroLCDBarPlugin();
      if (config && plugin instanceof RetroLCDBarPlugin) {
        plugin.setConfig(config);
      }
      break;
    default:
  }
  if (plugin && typeof tooltipFun === 'function') {
    plugin.setCustomTooltip(tooltipFun);
  }
  return plugin;
}
