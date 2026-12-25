import {
  get,
  convertPercent,
  del,
  clone,
  cloneDeep,
  cloneArray,
  getMax,
  quicklyForEach,
  getByPath,
  setByPath,
  addIfAbsent,
  assignEx,
  // assignOptions,
} from '../utils/commonUtil';
// import {
//   getDefaultColors,
// } from '../theme';
import { DEFAULT_THEME, LIGHT_THEMES, DARK_THEMES, normalizeChartType } from '../utils/constant';
import defaultsManager from './defaults';
import { getBaseOption } from './base';
import { EXTRA_OPTION_NAMES, getExtraOption } from './extra';
import themeManager from '../theme/manager';
import { isCategoryAxisConfig } from '../coordinate/AxisUtils';

const getEmptyOption = () => ({
  xAxis: { data: [] },
  yAxis: { data: [] },
  series: [],
});

/**
 * 配置管理器
 *
 * @export
 * @class OptionManager
 */
export class OptionManager {
  public static isCategory(axis) {
    return isCategoryAxisConfig(axis);
  }

  /** 用户传入的原始配置 */
  private rawOption: any;
  public option: any;
  public type = null;
  // valueRange;
  public startIndex = -1;
  public endIndex = -1;
  public xStickCountMax = 6;
  public colorArray: string[] = [];
  public coordinateIndexMaps;
  public size;
  public theme;
  /** 已注册绘制器的类型名（自定义系列类型按它归一大小写） */
  private registeredChartTypes: ReadonlyArray<string> = [];

  /** 登记已注册绘制器的类型名，合并配置时 series.type 按它归一为注册名 */
  public setRegisteredChartTypes(types: ReadonlyArray<string>) {
    this.registeredChartTypes = types || [];
  }

  public getRawOption() {
    return this.rawOption;
  }

  /**
   * 保存原始配置
   *
   * @param {*} options
   * @returns
   * @memberof OptionManager
   */
  public setRawOption(options) {
    return this.rawOption = options;
  }

  /**
   * 获取配置
   *
   * @returns
   * @memberof OptionManager
   */
  public getOption() {
    return this.option;
  }

  /**
   * 获取配置的深拷贝快照，供导出/序列化/调试使用；函数字段保留原引用。
   * 会复制 series.data 等大数组，不建议在渲染循环中频繁调用。
   */
  public getOptionSnapshot() {
    return cloneDeep(this.option);
  }

  /**
   * 设置配置
   *
   * @param {*} [option=undefined]
   * @param {(string | null)} [theme=null]
   * @memberof OptionManager
   */
  public setOption(option: any = undefined, theme: string | null = null) {
    this.setTheme(theme);
    this.option = this.mergeOption(option, theme);
    if (this.option?.xAxis?.data?.length > 0) {
      this.startIndex = 0;
      this.endIndex = this.option.xAxis.data.length - 1;
    }
    if (this.option.color instanceof Array) {
      // 先清空当前颜色数组
      this.colorArray = [];
      this.option.color.forEach((item) => {
        if (item) {
          this.colorArray.push(item);
        }
      });
    }
    // getDefaultColors().forEach((color) => {
    //   if (this.colorArray.indexOf(color) < 0) {
    //     this.colorArray.push(color);
    //   }
    // });
    // setOption 时缓存 hasVisualMapHoverBold
    this._hasVisualMapHoverBold = OptionManager.computeHasVisualMapHoverBold(this.option);
  }

  /** visualMap.pieces 中至少有一个 piece 配了 hoverBold.enable=true（setOption 缓存）。 */
  private _hasVisualMapHoverBold = false;
  public hasVisualMapHoverBold(): boolean {
    return this._hasVisualMapHoverBold;
  }
  private static computeHasVisualMapHoverBold(option: any): boolean {
    const pieces = option?.visualMap?.pieces;
    if (!Array.isArray(pieces) || pieces.length === 0) return false;
    for (let i = 0; i < pieces.length; i++) {
      if (pieces[i]?.hoverBold?.enable === true) return true;
    }
    return false;
  }

  /**
   * 设置主题
   *
   * @param {*} theme
   * @memberof OptionManager
   */
  public setTheme(theme) {
    const allowedThemes = LIGHT_THEMES.concat(DARK_THEMES);
    this.theme = allowedThemes.includes(theme) ? theme : DEFAULT_THEME;
  }

  /**
   * 获取主题
   *
   * @returns
   * @memberof OptionManager
   */
  public getTheme() {
    return this.theme;
  }

  /**
   * 是否为黑色主题
   *
   * @returns {boolean}
   * @memberof OptionManager
   */
  public isDarkTheme() {
    return DARK_THEMES.includes(this.theme);
  }

  public getPointSelectedAnimation() {
    return this.option.pointSelectedAnimation || false;
  }

  public getLineSelectedAnimation() {
    return this.option.lineSelectedAnimation || false;
  }
  /**
   * 解析 tooltip.triggerOn，可选值：'mousemove'（默认）| 'click' | 'mousemove|click' | 'none'
   * 兼容数组形式 ['mousemove','click']，以及旧简写 tooltip.triggerOnClick: true
   */
  public getTooltipTriggerOn(): { mousemove: boolean; click: boolean } {
    const raw = get(this.option, 'tooltip.triggerOn');
    const legacyClick = this.option.tooltip?.triggerOnClick === true;
    const str = raw == null ? 'mousemove' : (raw instanceof Array ? raw.join('|') : String(raw));
    if (str === 'none') {
      return { mousemove: false, click: false };
    }
    const mousemove = str.indexOf('mousemove') >= 0;
    const click = str.indexOf('click') >= 0 || legacyClick;
    return mousemove || click ? { mousemove, click } : { mousemove: true, click: false };
  }
  /** tooltip 是否由鼠标移动触发 */
  public isTooltipTriggerOnMousemove(): boolean {
    return this.getTooltipTriggerOn().mousemove;
  }
  /**
   * 是否"仅点击触发"（triggerOn='click'，不含 mousemove）。
   * 'mousemove|click' 下不启用 pickedElement 常驻，表现与 'mousemove' 一致（对齐 ECharts）。
   */
  public isTooltipTriggerOnlyClick(): boolean {
    const { mousemove, click } = this.getTooltipTriggerOn();
    return click && !mousemove;
  }

  /**
   * 获取下钻点击事件 不走getOnEvent[key]
   *
   * @returns
   * @memberof OptionManager
   */
  public getClickEvent() {
    // 暂不采用闭包返回
    if (!this.option.onEvent || !this.option.onEvent.click) {
      return null;
    }
    return this.option.onEvent.click;
  }

  /**
   * 获取下钻点击事件 不走getOnEvent[key]
   *
   * @returns
   * @memberof OptionManager
   */
  public getClickAttachmentEvent() {
    // 暂不采用闭包返回
    if (!this.option.onEvent || !this.option.onEvent.clickAttachment) {
      return null;
    }
    return this.option.onEvent.clickAttachment;
  }

  public getDBClickEvent() {
    if (!this.option.onEvent || !this.option.onEvent.dbclick) {
      return null;
    }
    return this.option.onEvent.dbclick;
  }

  public getClickBlankEvent() {
    if (!this.option.onEvent || !this.option.onEvent.clickBlank) {
      return null;
    }
    return this.option.onEvent.clickBlank;
  }

  public setIndexRange(startIndex, endIndex) {
    this.startIndex = startIndex;
    this.endIndex = endIndex;
  }

  public getSize() {
    return this.size;
  }

  public setSize(size) {
    this.size = { width: size.width, height: size.height };
  }

  public getIndexRange() {
    return { startIndex: this.startIndex, endIndex: this.endIndex };
  }

  public getXAxis = function (index = 0) {
    let xAxises = get(this.option, 'xAxis', []);
    if (!(xAxises instanceof Array)) {
      xAxises = [xAxises];
    }
    return xAxises[index];
  };

  // getYAxisValueMax() {
  //     return this.valueRange.max;
  // }
  public createXAxisLabels = function (xAxisData) {
    const xAxisLabels: any = [];
    if (xAxisData == null) {
      return xAxisLabels;
    }
    const formatter = this.getXAxisLabelFormatter();
    const data = xAxisData.data || [];
    for (let i = 0; i < data.length; i++) {
      let text = data[i];
      if (formatter) {
        text = formatter(text, i);
        if (typeof text === 'number') {
          xAxisLabels.push(`${text}`);
        } else if (typeof text === 'string') {
          xAxisLabels.push(text);
        }
      } else {
        xAxisLabels.push(text);
      }
    }
    return xAxisLabels;
  };

  public getBackgroundImage = function () {
    return this.option.backgroundImage;
  };

  public getTitle = function () {
    return this.option.title;
  };
  /**
   * 调整grid的边距
   */
  public getGrid = function (width: any = null, height: any = undefined) {
    if (!this.option.grid) {
      return null;
    }
    let paddingTop = this.option.grid.top;
    let paddingBottom = this.option.grid.bottom;
    let paddingLeft = this.option.grid.left;
    let paddingRight = this.option.grid.right;
    if (width != null) {
      paddingLeft = convertPercent(width, paddingLeft, 0);
      paddingRight = convertPercent(width, paddingRight, 0);
    }
    if (height != null) {
      paddingBottom = convertPercent(height, paddingBottom, 0);
      paddingTop = convertPercent(height, paddingTop, 0);
    }
    const grid = {
      paddingTop,
      paddingBottom,
      paddingLeft,
      paddingRight,
    };
    return grid;
  };

  public getXAxisCount(index = 0) {
    if (!this.option.xAxis) {
      return 0;
    }
    if (this.option.xAxis instanceof Array) {
      return get(this.option.xAxis, `${index}.data.length`, 0);
    }
    return this.option.xAxis.data.length;
  }

  public getXAxisData(index = 0) {
    if (!this.option.xAxis) {
      return [];
    }
    if (this.option.xAxis instanceof Array) {
      return get(this.option.xAxis, `${index}.data`, []);
    }
    return this.option.xAxis.data;
  }

  public getOnEvent(key) {
    if (!this.option.onEvent) {
      return null;
    }
    return this.option.onEvent[key];
  }

  public getSeriesDataByIndex(index) {
    if (this.option.series?.[index]) {
      return this.option.series[index].data ? this.option.series[index].data : [];
    }
    return [];
  }

  public getSeriesNameByIndex(index) {
    if (this.option.series?.[index]) {
      return this.option.series[index];
    }
  }

  public getTwoSeriesMap() {
    // x轴索引排前面
    const xFirstMap: SeriesMap = {};
    // y轴索引排前面
    const yFirstMap: SeriesMap = {};
    quicklyForEach(this.option.series, (serie) => {
      const yIndex = serie.yAxisIndex || 0;
      const xIndex = serie.xAxisIndex || 0;
      const xFirstPath = [xIndex, yIndex];
      const yFirstPath = [yIndex, xIndex];
      let xFirstList = getByPath(xFirstMap, xFirstPath);
      if (!(xFirstList instanceof Array)) {
        xFirstList = [];
        setByPath(xFirstMap, xFirstPath, xFirstList);
      }
      xFirstList.push(serie);
      let yFirstList = getByPath(yFirstMap, yFirstPath);
      if (!(yFirstList instanceof Array)) {
        yFirstList = [];
        setByPath(yFirstMap, yFirstPath, yFirstList);
      }
      yFirstList.push(serie);
    });
    return { xFirstMap, yFirstMap };
  }

  public axisClassify(): AxisClassify {
    const result: AxisClassify = {
      value: {
        horizontal: [],
        vertical: [],
      },
      category: {
        horizontal: [],
        vertical: [],
      },
      horizontal: {
        value: [],
        category: [],
      },
      vertical: {
        value: [],
        category: [],
      },
    };

    quicklyForEach(this.getFromOption('yAxis'), (yAxis, index) => {
      if (OptionManager.isCategory(yAxis)) {
        addIfAbsent(result.category.vertical, index);
        addIfAbsent(result.vertical.category, index);
      } else {
        addIfAbsent(result.value.vertical, index);
        addIfAbsent(result.vertical.value, index);
      }
    });
    quicklyForEach(this.getFromOption('xAxis'), (yAxis, index) => {
      if (OptionManager.isCategory(yAxis)) {
        addIfAbsent(result.category.horizontal, index);
        addIfAbsent(result.horizontal.category, index);
      } else {
        addIfAbsent(result.value.horizontal, index);
        addIfAbsent(result.horizontal.value, index);
      }
    });
    return result;
  }

  public getColorByIndex(index) {
    const i = index % this.colorArray.length;
    return this.colorArray[i];
  }

  public getPieColorByIndex(index) {
    const i = index % this.colorArray.length;
    return this.colorArray[i];
  }
  public getValuesArray() {
    const arrays: any = [];
    if (this.option?.series) {
      for (let i = 0; i < this.option.series.length; i++) {
        if (this.option.series[i]?.data) {
          arrays.push(this.option.series[i].data);
        }
      }
    }
    return arrays;
  }
  public getSeries() {
    return this.option.series || [];
  }

  public getDataZoom() {
    const  dataZoom = this.option?.dataZoom;
    if (!dataZoom) {
      return;
    }
    let start = 0;
    let end = 100;
    let startValue = 0;
    let endValue = 1;
    // 是否显示缩放工具条 dataZoom: [{ "start": 0 }, { "type": "inside", show:false }],
    if (dataZoom?.[0] && dataZoom[1] && dataZoom[1].show) {
      const xAxisZoom = dataZoom[0];
      if (typeof xAxisZoom.start === 'number') {
        start = xAxisZoom.start;
      }
      if (typeof xAxisZoom.end === 'number') {
        end = xAxisZoom.end;
      }
      start = Math.min(start, 100);
      start = start < 0 ? 0 : start;
      end = Math.max(start, end);
      end = end > 100 ? 100 : end;
      startValue = start / 100;
      endValue = end / 100;
      return { start: startValue, end: endValue };
    }
    return null;
  }

  public getDataZoomResetLabel() {
    const { dataZoom } = this.option;
    // 是否显示缩放工具条 dataZoom: [{ "start": 0 }, { "type": "inside", show: false, showResetBtn:false, resetText: "重置" }],
    if (dataZoom?.[1]) {
      return dataZoom[1].resetText || '重置';
    }
    return '重置';
  }

  public showResetBtn() {
    const { dataZoom } = this.option;
    // 是否显示缩放工具条 dataZoom: [{ "start": 0 }, { "type": "inside", show: false, showResetBtn:false, resetText: "重置" }],
    const dataZoom1 = get(dataZoom, '1');
    // 默认不展示缩放重置按钮，仅当用户显式配置 dataZoom[1].showResetBtn 时按其值展示（对齐 v2 a9b318ba）
    let showReset = false;
    if (dataZoom1) {
      const showResetBtn = get(dataZoom1, 'showResetBtn');
      if (showResetBtn === undefined) {
        showReset = false;
      } else {
        showReset = showResetBtn;
      }
    }
    return showReset;
  }

  /**
   * 拖拽框选缩放时，起始/结束位置显示的 x 轴标签配置
   * 仅当用户显式配置 dataZoom[1].brushLabel 时才启用
   */
  public getBrushLabelConfig() {
    const { dataZoom } = this.option;
    const raw = get(dataZoom, '1.brushLabel');
    const userCfg = raw || {};
    const defaultStyle = {
      backgroundColor: '#2174FF',
      color: '#FFFFFF',
      borderRadius: 2,
      fontSize: 12,
      fontWeight: 600,
      padding: [4, 4],
    };
    return {
      show: !!raw && userCfg.show !== false,
      position: userCfg.position === 'top' ? 'top' : 'bottom',
      offset: Number.isFinite(userCfg.offset) ? userCfg.offset : 6,
      formatter: typeof userCfg.formatter === 'function' ? userCfg.formatter : undefined,
      style: { ...defaultStyle, ...(userCfg.style || {}) },
    };
  }

  public getYAxisLabelFormatter(yAxisIndex = 0) {
    if (this.option.yAxis?.axisLabel && typeof this.option.yAxis.axisLabel.formatter === 'function') {
      return this.option.yAxis.axisLabel.formatter;
    }
    let yAxis = get(this.option, 'yAxis');
    let yAxises = yAxis || {};
    if (!(yAxis instanceof Array)) {
      yAxises = [yAxis];
    }
    yAxis = yAxises[yAxisIndex];
    return get(yAxis, 'axisLabel.formatter');
  }

  public getXAxisLabelFormatter() {
    if (this.option.xAxis?.axisLabel && typeof this.option.xAxis.axisLabel.formatter === 'function') {
      return this.option.xAxis.axisLabel.formatter;
    }
  }

  public getTooltip() {
    if (this.option?.tooltip) {
      return this.option.tooltip;
    }
  }

  public getPipelineType() {
    return get(this.option, 'series.type');
  }

  public getFromOption(path, defaultValue: any = undefined) {
    return get(this.option, path, defaultValue);
  }

  /**
   * 合并配置
   *
   * @param {*} option
   * @param {string} theme
   * @returns
   * @memberof OptionManager
   */
  public mergeOption(option, theme: string) {
    // debugger;
    if (!option) {
      return getEmptyOption();
    }

    // if (process.env.NODE_ENV === 'development') {
    //   console.log(`chart type: ${Array.isArray(option.series) ? option.series[0].type : option.series?.type}`);
    //   console.time('mergeOption');
    // }

    // cache user raw option
    this.setRawOption(clone(option, false));

    let userOption = clone(option, false);
    let yAxisUser = userOption.yAxis;
    let xAxisUser = userOption.xAxis;
    let seriesUser = userOption.series || userOption.dataSource;
    // const gridUser = userOption.grid;
    const visualMapUser = userOption.visualMap;
    delete userOption.series;
    delete userOption.yAxis;
    delete userOption.xAxis;
    // delete userOption.grid;

    if (seriesUser && !(seriesUser instanceof Array)) {
      seriesUser = [seriesUser];
    }

    // 合并
    const baseOption = {
      ...getBaseOption(),
      ...getExtraOption(),
    };
    const themeOption = themeManager.getTheme(theme) || {};
    const {
      chartSeries: themeChartSeriesOption = {}, // 主题中不同图表独有的series配置
      series: themeSeriesOption = {}, // 主题中公共series配置
      customs: themeCustomsOption = {}, // 主题中不同图表改写的基础配置
    } = themeOption;
    delete themeOption.chartSeries;
    delete themeOption.series;
    delete themeOption.customs;
    const serieType = getByPath(seriesUser, '0.type');
    // 多个serie.type，按第一个来设置custom option
    const customs = defaultsManager.getCustomDefaults(serieType);
    // 优先级（从上到下依次降低）：
    // 1. 主题定义的图表独有customs
    // 2. 预设的图表独有customs
    // 3. 主题定义的基础配置
    // 4. 预设基础配置
    const optionConfig = assignEx(
      baseOption,
      themeOption,
      customs,
      serieType ? themeCustomsOption[serieType.toLowerCase()] : null,
    );
    const {
      xAxis: presetXAxis,
      yAxis: presetYAxis,
      series: presetSeries = {},
    } = optionConfig;
    delete optionConfig.xAxis;
    delete optionConfig.yAxis;
    delete optionConfig.series;

    // this.handleFeature(optionConfig, userOption);
    this.handleExtraOption(optionConfig, userOption);
    userOption = assignEx(optionConfig, userOption);

    const yAxises: Array<any> = [];
    let xAxises;
    if (yAxisUser) {
      if (!(yAxisUser instanceof Array)) {
        yAxisUser = [yAxisUser];
      }
      if (yAxisUser instanceof Array) {
        yAxisUser.forEach((yAxis) => {
          const yAxisClone = clone(yAxis);
          const yAxisData = yAxisClone.data;
          const presetYAxisCopy = clone(presetYAxis, true);
          // 不对data属性进行深拷贝
          delete yAxisClone.data;
          const yAxisCopy = assignEx(presetYAxisCopy, yAxisClone);
          if (yAxisData != null) {
            yAxisCopy.data = yAxisData;
          }
          yAxises.push(yAxisCopy);
        });
      }
      userOption.yAxis = yAxises;
    } else {
      delete userOption.yAxis;
    }

    if (xAxisUser) {
      if (!(xAxisUser instanceof Array)) {
        xAxisUser = [xAxisUser];
      }
      if (xAxisUser instanceof Array) {
        xAxisUser.forEach((oldAxis) => {
          xAxises = xAxises || [];
          if (oldAxis) {
            const xAxis = clone(oldAxis, false);
            const xAxisData = xAxis.data;
            const presetXAxisCopy = clone(presetXAxis, true);
            // 不对data属性进行深拷贝
            delete xAxis.data;
            const xAxisCopy = assignEx(presetXAxisCopy, xAxis);
            if (xAxisData != null) {
              xAxisCopy.data = xAxisData;
            }
            xAxises.push(xAxisCopy);
          }
        });
      }
      userOption.xAxis = xAxises;
    } else {
      delete userOption.xAxis;
    }

    // if (userOption.xAxis && userOption.yAxis) {
    //   userOption.grid = assign(presetGrid, gridUser);
    // }

    if (seriesUser) {
      const series = [];
      if (seriesUser instanceof Array) {
        seriesUser.forEach((serie) => {
          const serieClone = clone(serie);
          if (!serieClone) {
            return;
          }
          // 系列类型忽略大小写（如 SDK 下发的 'hBar'），归一后才能命中主题和预设中按类型登记的配置；
          // 自定义类型归一为绘制器的注册名，后续查找绘制器（pipelineFactory）只需精确匹配
          const type = normalizeChartType(get(serieClone, 'type'), this.registeredChartTypes);
          if (type !== undefined) {
            serieClone.type = type;
          }
          const presetCopy = clone(presetSeries, true);
          // NOTE: 合并当前类型默认serie配置
          // 优先级（从上到下依次降低）：
          // 1. 主题定义的图表独有series
          // 2. 预设的图表独有series配置
          // 3. 主题定义的默认series
          // 4. 预设默认series
          const step = assignEx(
            presetCopy,
            themeSeriesOption,
            defaultsManager.getSerieDefaults(type),
            themeChartSeriesOption[type], // 传null或undefined会直接交换指针处理，污染源对象
          );
          const serieData = serieClone.data;
          if (serieClone.data) {
            // 不对data属性进行深拷贝
            delete serieClone.data;
          }
          const serieCopy = assignEx(step, serieClone);
          if (serieData != null) {
            serieCopy.data = serieData;
          }
          series.push(serieCopy);
        });
        seriesUser = series;
      }
      userOption.series = seriesUser;
    } else {
      delete userOption.series;
    }

    // 如果传了visualMap，且没有设置show: false，则统一为true
    if (visualMapUser) {
      userOption.visualMap.show = visualMapUser.show !== false;
    }

    // if (process.env.NODE_ENV === 'development') {
    //   console.timeEnd('mergeOption');
    //   console.log(userOption);
    //   console.log('\n\n');
    // }

    return userOption;
  }

  public handleExtraOption(configOption, userOption) {
    EXTRA_OPTION_NAMES.forEach((name) => {
      if (!userOption[name]) del(configOption, name);
    });
  }

  public handleFeature(configOption, userOption) {
    const dataZoom = get(userOption, 'toolbox.feature.dataZoom');
    if (!dataZoom) {
      del(configOption, 'toolbox.feature.dataZoom');
    }
  }

  public getSerieMaxDataLength() {
    const series = this.getFromOption('series');
    let length = 0;
    cloneArray(series).forEach((serie) => {
      length = getMax(get(serie, 'data.length'), length);
    });
    return length;
  }

  public destroy() {
    this.option = {};
  }
}

export class SeriesMap {
  [key: string]: { [key: string]: Array<any> };
}

export class AxisClassify {
  public value: {
    horizontal: Array<any>;
    vertical: Array<any>;
  };
  public category: {
    horizontal: Array<any>;
    vertical: Array<any>;
  };
  public horizontal: {
    value: Array<any>;
    category: Array<any>;
  };
  public vertical: {
    value: Array<any>;
    category: Array<any>;
  };
}
