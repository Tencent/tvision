import Pipeline from '../../interface/pipeline';
import TitleLocalElement from '../../view/TitleLocalElement';
import { clone, get, sumArray, zip, hex2Rgba, isNum, convertToNum, checkPoint } from '../../utils/commonUtil';
import { ElementUI } from '../../interface/elementUI';
import { getTextWidth, drawLine, getFontHeight, roundRectPath, isInRect } from '../../utils/drawUtil';
import { FontProperty } from '../../utils/FontProperty';
import { createYAxisLabels, calculateAxisScale } from '../../coordinate/AxisUtils';
import RotateTextRender from '../../render/rotateTextRender';
import { OptionManager } from '../../option/optionManager';
import defaultsManager from '../../option/defaults';
import {
  AXIS_GRID_COLOR,
  AXIS_X_BORDER_COLOR,
  AXIS_X_LABEL_COLOR,
  AXIS_Y_LABEL_COLOR,
} from 'tvision-token';
import { getDefaultLightTooltipFormatter } from '../../component/tooltip/tooltipFormatter';
import ScrollView, { WheelAction, ScrollbarStyle } from '../../view/scrollView';
import { EventNameEnum } from '../../utils/constant';


// const DARK_FONT_COLOR = '#81868C';
// const DEFAULT_FONT_COLOR = '#888888';
const DEFAULT_AXIS_LINE_WIDTH = 1;
/** 最大值的背景透明度 */
const DEFAULT_BAR_BACKGROUND_OPACITY = 0.15;

export default class ChartHBar extends Pipeline implements ElementUI {
  static readonly type = 'hbar';
  static readonly defaultSerie = {};
  static readonly customs = {
    xAxis: {
      // 分隔线配置
      splitLine: {
        // 线的配置
        lineStyle: {
          // 颜色
          color: AXIS_GRID_COLOR,
        },
      },
      // label配置
      axisLabel: {
        // 颜色
        color: AXIS_Y_LABEL_COLOR, // 类条形图的配置
      },
    },
    // y轴配置
    yAxis: {
      // label配置
      axisLabel: {
        // 颜色
        color: AXIS_X_LABEL_COLOR, // 类条形图的配置
      },
      // 轴线配置
      axisLine: {
        // 线样式
        lineStyle: {
          // 颜色
          color: AXIS_X_BORDER_COLOR,
        },
      },
    },
    tooltip: {
      formatter(params) {
        const legalSeries = params?.filter?.(({ seriesType }) => seriesType.toLowerCase() === 'hbar') || [];
        if (legalSeries.length !== 1) return '';
        const [param] = legalSeries;
        return getDefaultLightTooltipFormatter({
          header: param.seriesName,
          list: param.name.map((name: string, index: number) => {
            const value = param.value[index];
            let maxValue = param.maxValues[index];
            if (param.values.length === 1 && isNum(param.values[0]) && maxValue === '') {
              maxValue = param.values[0];
            }
            if (value > maxValue || +maxValue === 0) {
              return [
                param.marker[index],
                name,
                `${value}${param.unit ? ` ${param.unit}` : ''}`,
              ];
            }
            return [
              param.marker[index],
              name,
              `${value}/${maxValue}${param.unit ? ` ${param.unit}` : ''}`,
            ];
          }),
        });
      },
    },
  };
  // 显示的数值系列.data
  public valueArray;
  // 最大值数组
  public maxValueArray;
  public optionManager: OptionManager;
  public eventHandler;
  // 矩形list
  public barRectList;
  // 名字
  public name;
  public valueColorGroup;
  public maxValueColorGroup;
  // 字体
  public font;
  public seriesCopy;
  // 线的颜色
  public lineColor = '#f2f2f2';
  private isHaveMaxData = true;
  // 虚拟滚动视图（仅当行数超出可视区域且开启时创建）
  private scrollView: ScrollView | null = null;
  // 是否启用了虚拟滚动
  private scrollEnabled = false;
  // 每帧记录的内容区域（bodyRect），用于命中判断
  private bodyRect: { x: number; y: number; width: number; height: number } | null = null;
  // 行步长（行高 + 行间距）
  private rowStep = 40;
  // // 未堆积的，各个当前值
  // valueArrayGroup;
  // // 未堆积的，各个最大值
  // maxValueArrayGroup;
  public constructor(optionManager: OptionManager, series, eventHandler) {
    super();
    this.seriesCopy = clone(series);
    this.optionManager = optionManager;
    // 堆积后的当前值
    this.valueArray = this.initData(this.seriesCopy, true) || [];
    // 堆积后的最大值
    this.maxValueArray = this.initData(this.seriesCopy, false);
    if (this.maxValueArray.length === 0 && this.valueArray.length !== 0) {
      this.maxValueArray = clone(this.valueArray);
      this.isHaveMaxData = false;
    }
    this.eventHandler = eventHandler;
    this.barRectList = [];
    this.name = this.seriesCopy[0].name;
    this.initHbarColor();
    this.font = '12px sans-serif'; // PingFang SC
  }
  /**
   * 初始化数据
   * @param series
   * @param isValue
   * @returns
   */
  public initData(series, isValue) {
    const list: any[] = [];
    if (isValue) {
      series.forEach((seriesItem) => {
        const { data } = seriesItem;
        if (data) {
          list.push(sumArray(data));
        }
      });
    } else {
      series.forEach((seriesItem) => {
        const { maxData } = seriesItem;
        if (maxData && maxData.length > 0) {
          list.push(sumArray(maxData));
        }
      });
    }
    return list;
  }
  /**
 * 设置color
 * @param color
 * @param notFire
 */
  public setColor(color, notFire = false) {
    this.color = color;
    if (!notFire) {
      this.eventHandler.dispatchPropertyChangeEvent({ type: 'color', source: this });
    }
  }
  /**
   * 获取矩形
   * @returns
   */
  public getHBarRects() {
    return this.barRectList;
  }
  /**
   * 文字增加省略号
   * @param label
   * @param maxLeftLabelLength
   * @param isCutContent
   * @returns
   */
  public getMeasureText(label, maxLeftLabelLength, isCutContent = false) {
    const length = getTextWidth(label, this.font);
    if (length > maxLeftLabelLength) {
      isCutContent = true;
      return this.getMeasureText(label.substring(0, label.length - 2), maxLeftLabelLength, isCutContent);
    }
    return isCutContent ? label : `${label}...`;
  }
  /**
   * 绘制方法
   * @param ctx
   */
  public draw(ctx) {
    // 每帧清空命中列表，避免累积旧的命中区域（对齐 v2 b6a0e452）。
    // master 原来只在构造函数里初始化一次，draw 里只 push，重绘 N 次后列表会
    // 变成 N 倍长度，命中判断会先撞上旧帧的 rect —— 虚拟滚动下这个错误会被放大。
    this.barRectList = [];
    const yAxisList = this.optionManager.getFromOption('yAxis.0.data');
    let descriptionList = this.optionManager.getFromOption('yAxis.0.description');
    const formatter = this.optionManager.getFromOption('xAxis.0.formatter');
    const unit = this.optionManager.getFromOption('xAxis.0.unit');
    const xAxisLabelOption = this.optionManager.getFromOption('xAxis.0.axisLabel');
    const yAxisLabelOption = this.optionManager.getFromOption('yAxis.0.axisLabel');
    // FIXME 多个磁盘的情况下，需要解析
    // const names = this.optionManager.getFromOption('series.0.names');
    const padding = this.optionManager.getFromOption('grid') || {
      left: 20,
      right: 20,
      bottom: 10,
      top: 10,
      containLabel: true,
    };
    const labelPadding = 12; // 设计稿给的值
    // 计算左侧文字的最大长度
    let maxLeftLabelLength = 25;

    // 标题绘制
    let fontHeight = 0;
    const fontBottom = 24;
    const titleConfig = this.optionManager.getTitle();
    const { text: titleText, show: titleShow, textStyle } = titleConfig;
    titleConfig.paddings = Object.assign(
      {
        paddingTop: padding.top,
        paddingLeft: padding.left,
      },
      titleConfig.paddings || {},
    );
    if (titleShow && titleText) {
      const titleLocalElement = new TitleLocalElement();
      titleLocalElement.init(this.optionManager.getTitle(), {
        chartSize: { width: this.width, height: this.height },
      });
      titleLocalElement.draw(ctx);
      const fontPro = new FontProperty();
      fontPro.setMap(textStyle);
      const font = fontPro.toString();
      fontHeight = getFontHeight(font);
    }

    const yAxis: any = [];
    const yAxisBegin = padding.top + fontHeight + fontBottom; // 字高 + 24px
    let yAxisEnd = 0;

    const barWidth = 30;
    const barGap = 10;
    this.rowStep = barWidth + barGap;
    // y轴显示的label
    if (yAxisList) {
      yAxisList.forEach((label, index) => {
        const length = getTextWidth(label, this.font);
        if (length > maxLeftLabelLength) {
          maxLeftLabelLength = length;
        }
        yAxis.push(yAxisBegin + (barWidth + barGap) * index);
        if (index == yAxisList.length - 1) {
          yAxisEnd = yAxisBegin + (barWidth + barGap) * index + barWidth;
        }
      });
    }

    // ===== 虚拟滚动布局计算（对齐 v2 b6a0e452「磁盘分区组件支持虚拟滚动」）=====
    const rowCount = yAxisList ? yAxisList.length : 0;
    // X 轴需要的高度（刻度文字 + 底部间距）
    const xAxisHeight = 20 + (padding.bottom || 10);
    // 内容总高度（所有行）
    const contentHeight = yAxisBegin + rowCount * this.rowStep;
    // 可视内容区高度 = 整体高度 - X 轴固定区
    const viewportHeight = this.height - xAxisHeight;
    const vsOption = this.getVirtualScrollOption();
    // 是否需要滚动：显式开启 或 内容超出视口（默认自动）
    const needScroll = vsOption.enabled !== false
      && rowCount > 0
      && contentHeight > viewportHeight
      && viewportHeight > this.rowStep;
    this.scrollEnabled = needScroll;
    // body 区域：数据滚动视口
    this.bodyRect = {
      x: 0,
      y: yAxisBegin,
      width: this.width,
      height: needScroll ? (viewportHeight - yAxisBegin) : (contentHeight - yAxisBegin),
    };
    // 固定 X 轴的 Y 坐标：始终在可视区底部
    // master 差异：X 轴 label 的 y 是 `yAxisEnd + axisLabel.margin`，所以这里只替换
    // 基准值 yAxisEnd → axisY，margin 仍按 master 的配置走。
    const axisY = needScroll ? viewportHeight : yAxisEnd;
    if (needScroll) {
      // 坐标空间见 setupScrollView 的注释：量程 = 纯内容高度（rowCount * rowStep），
      // 顶部对齐 body 顶（第 0 行贴顶），底部对齐最后一行的行距底
      this.setupScrollView(this.bodyRect, rowCount * this.rowStep, vsOption);
    } else if (this.scrollView) {
      // 不需要滚动时释放
      this.scrollView = null;
    }
    // 描述信息
    const descriptionListNew: any = [];
    if (descriptionList && descriptionList.length > 0) {
      const quoteLength = getTextWidth('...', this.font);
      descriptionList.forEach((label) => {
        const text = this.getMeasureText(label, maxLeftLabelLength - quoteLength);
        descriptionListNew.push(text);
      });
      descriptionList = descriptionListNew;
    }

    // 计算右侧文字的最大长度
    let maxRightLabelLength = 30;
    const dataList = this.maxValueArray || this.valueArray;
    let maxValue = 1;
    if (yAxisList) {
      dataList.forEach((value, index) => {
        value = Math.max(value, get(this.valueArray, `${index}`, 0));
        if (maxValue < Math.abs(value)) {
          maxValue = Math.abs(value);
        }
        let length = 0;
        if (!this.maxValueArray) {
          length = getTextWidth(`${value}`, this.font);
        } else {
          length = getTextWidth(`${this.valueArray[index]}/${value}`, this.font);
        }
        if (length > maxRightLabelLength) {
          maxRightLabelLength = length;
        }
      });
    }
    // x轴 Label计算
    const scaleInfo = calculateAxisScale({ max: maxValue, min: 0 }, null);
    const xAxisLabels = createYAxisLabels(scaleInfo, formatter);
    // 开启滚动时预留竖直滚动条宽度，避免内容与滚动条重叠或触发水平滚动条
    const labelScrollbarReserve = (this.scrollEnabled && this.scrollView) ? this.scrollView.barWidth : 0;
    let hbarWidth = this.width
      - padding.left - padding.right - maxRightLabelLength - maxLeftLabelLength - labelScrollbarReserve;
    // 设置hbarWidth的最小宽度
    if (hbarWidth <= 0) {
      hbarWidth = 50;
    }
    const xAxisLabelsRenders: any = calculateXAxisLabelsForCategory(xAxisLabels, this.font, hbarWidth, 0, false);
    // 绘制x轴label
    const xAxisGap = hbarWidth / (xAxisLabelsRenders.labelRenders.length - 1);
    const xAxisLabelColor = xAxisLabelOption?.color || this.color;
    xAxisLabelsRenders.labelRenders.forEach((labelRender: RotateTextRender, index) => {
      labelRender.setText(unit ? `${labelRender.getText()}${unit}` : labelRender.getText());
      labelRender.setColor(xAxisLabelColor);
      labelRender.calculateSize();
      labelRender.setPosition(
        padding.left + maxLeftLabelLength + xAxisGap * index,
        axisY + convertToNum(xAxisLabelOption?.margin, 0),
        'middle',
        'top',
      );
      labelRender.draw(ctx);
    });
    // x坐标的最大值
    // let xAxisMaxValue = xAxisLabels.length > 0 ? xAxisLabels[xAxisLabels.length - 1] : 0;
    const xAxisMaxValue = scaleInfo.maxSupport || 0;
    const yAxisLineColor = this.optionManager.getFromOption('yAxis.0.axisLine.lineStyle.color', this.color);
    const gridColor = this.optionManager.getFromOption('xAxis.0.splitLine.lineStyle.color', this.color);
    // 画竖直的标识线（固定绘制，不随纵向滚动，从内容顶部到固定 X 轴）
    const gridBottom = this.scrollEnabled ? axisY : yAxisEnd;
    xAxisLabelsRenders.labelRenders.forEach((labelRender: RotateTextRender, index) => {
      drawLine(
        ctx,
        { x: labelRender.posX, y: yAxisBegin },
        { x: labelRender.posX, y: gridBottom },
        index ? gridColor : yAxisLineColor, // 最左侧视为坐标轴
        DEFAULT_AXIS_LINE_WIDTH,
      );
    });
    // ===== 行内容绘制：开启虚拟滚动时用 transform + clip 包裹 =====
    const drawRowsContent = () => {
    // 开启滚动时预留竖直滚动条宽度
    const scrollbarReserve = (this.scrollEnabled && this.scrollView) ? this.scrollView.barWidth : 0;
    // 绘制右侧文字。右对齐，上下居中显示
    const xRightBegin = this.width - padding.right + labelPadding - scrollbarReserve;
    yAxis.forEach((y, index) => {
      const value = this.valueArray[index];
      const maxValue = this.maxValueArray ? this.maxValueArray[index] : null;
      let text: any = `${value}/${maxValue}`;
      if (!maxValue || this.isHaveMaxData === false) {
        text = `${value}`;
      }
      if (!this.seriesCopy?.[index]) {
        return;
      }

      const labelColor = this.seriesCopy?.[index]?.label?.color || this.color;
      const rotateTextRender = new RotateTextRender(text, this.font, labelColor);
      rotateTextRender.calculateSize();
      rotateTextRender.setPosition(xRightBegin, y + barWidth / 2, 'right', 'middle');
      rotateTextRender.draw(ctx);
    });

    // 绘制左侧文字。右对齐，上下居中显示
    const xBegin = padding.left + maxLeftLabelLength - (yAxisLabelOption.margin || 0);
    const yAxisLabelColor = yAxisLabelOption.color || this.color;
    yAxis.forEach((y, index) => {
      if (!this.seriesCopy[index]) {
        return;
      }
      let rotateTextRender = new RotateTextRender(yAxisList[index], this.font, yAxisLabelColor);
      rotateTextRender.calculateSize();
      rotateTextRender.setPosition(xBegin, y + barWidth / 2, 'right', 'middle');
      rotateTextRender.draw(ctx);
      if (descriptionList && descriptionList.length === yAxisList.length) {
        rotateTextRender = new RotateTextRender(descriptionList[index], this.font, 'rgba(178, 178, 178, 1)');
        rotateTextRender.calculateSize();
        rotateTextRender.setPosition(xBegin, y + barWidth / 2 + 12, 'right', 'middle');
        rotateTextRender.draw(ctx);
      }
      const target: any[] = new Array(get(this.seriesCopy, `${index}.data.length`)).fill(0);
      const item = {
        rect: { x: xBegin, y, width: hbarWidth, height: barWidth },
        values: this.seriesCopy[index].data,
        maxValues: this.seriesCopy[index].maxData,
        names: this.seriesCopy[index].names,
        unit,
        colors: this.valueColorGroup,
        title: this.name,
        seriesName: yAxisList[index],
        info: this.seriesCopy[index].maxData
          ? zip(
            target,
            this.valueColorGroup,
            this.seriesCopy[index].names,
            this.seriesCopy[index].data,
            this.seriesCopy[index].maxData,
          )
          : zip([0, 0, 0], this.valueColorGroup, this.seriesCopy[index].names, this.seriesCopy[index].data),
      };
      this.barRectList.push(item);
      // drawText(ctx, yAxisList[index], padding.left, y - barWidth / 2, '#000000')
    });
    // 绘制水平矩形。 绘制最大值
    const xAxisBegin = padding.left + maxLeftLabelLength; // FIXME: 会有0.5px的误差
    const maxValueBegins = {};

    if (this.maxValueArray) {
      for (let i = this.maxValueArray.length - 1; i >= 0; i--) {
        // let item = this.maxValueArray[i];
        if (!maxValueBegins[i]) {
          maxValueBegins[i] = [];
        }
        const maxData = this.getDataValue(i, true);
        maxData.forEach((item, index) => {
          const barLength = (hbarWidth * Math.abs(item)) / xAxisMaxValue;
          if (index == 0) {
            maxValueBegins[i].push({
              begin: xAxisBegin,
              length: barLength,
            });
          } else {
            maxValueBegins[i].push({
              begin: maxValueBegins[i][index - 1].begin + maxValueBegins[i][index - 1].length,
              length: barLength,
            });
          }
          ctx.save();
          ctx.beginPath();
          roundRectPath(
            ctx,
            maxValueBegins[i][index].begin, // 偏移轴线的线粗值
            yAxis[i],
            barLength,
            barWidth,
            0,
          );
          ctx.closePath();
          ctx.fillStyle = this.maxValueColorGroup[index % 10];
          ctx.fill();
          ctx.restore();
        });
      }
    }

    // 绘制水平矩形。 绘制当前值
    for (let i = this.valueArray.length - 1; i >= 0; i--) {
      // let item = this.valueArray[i];
      const data = this.getDataValue(i, false);
      data.forEach((item, index) => {
        const barLength = (hbarWidth * Math.abs(item)) / xAxisMaxValue;
        ctx.save();
        ctx.beginPath();
        roundRectPath(
          ctx,
          maxValueBegins[i]?.[index] ? maxValueBegins[i][index].begin : xAxisBegin,
          yAxis[i],
          barLength,
          barWidth,
          0,
        );
        ctx.closePath();
        ctx.fillStyle = this.valueColorGroup[index % 10];
        ctx.fill();
        ctx.restore();
      });
    }
    }; // drawRowsContent end

    // 执行行内容绘制：开启虚拟滚动时施加变换与裁剪，否则直接绘制
    if (this.scrollEnabled && this.scrollView) {
      const clipRect = this.bodyRect;
      ctx.save();
      // 裁剪到 body 可视区（Canvas 坐标）
      ctx.beginPath();
      ctx.rect(clipRect.x, clipRect.y, clipRect.width, clipRect.height);
      ctx.clip();
      // 施加滚动变换（行内容坐标 -> Canvas 坐标）。
      // 先平移 -bodyRect.y 再套 scrollView 的矩阵：sv 的逻辑空间以「body 顶 = 行 0」为原点
      // （见 setupScrollView 里 rangeRect.y = 0），而 drawRowsContent 的行坐标从 yAxisBegin 起，
      // 平移后 canvas = 行坐标 - viewLeftTop.y，滚到顶时第 0 行恰好贴 body 顶，
      // 消除「body 顶与第 0 行之间留一个 yAxisBegin 高的空白带」的问题。
      ctx.translate(0, -clipRect.y);
      this.scrollView.applyTransform(ctx);
      drawRowsContent();
      ctx.restore();
      // 绘制滚动条（在未变换坐标系）
      this.scrollView.draw(ctx);
    } else {
      drawRowsContent();
    }
  }

  /**
   * 获取虚拟滚动配置（对齐 v2 b6a0e452）
   * 读取顶层 option.hBar.virtualScroll，例如：
   * { enabled: true, showScrollbar: true, mouseWheel: true }
   *
   * 注意：v2 的 demo 里还传了 rowHeight / rowGap / overscan，但实现（v2 与此处都）
   * 从未消费它们 —— 行高/行间距是下面 draw 里硬编码的 30 / 10，无冗余行概念。
   * 因此公开类型（src/export/options.ts）只声明真正生效的三个字段。
   */
  private getVirtualScrollOption() {
    const opt = this.optionManager.getFromOption('hBar.virtualScroll')
      || this.optionManager.getFromOption('hBar.0.virtualScroll')
      || {};
    return opt;
  }

  /**
   * 初始化 / 更新 ScrollView（对齐 v2 b6a0e452）
   */
  private setupScrollView(bodyRect, scrollContentHeight, vsOption) {
    if (!this.scrollView) {
      this.scrollView = new ScrollView();
      if (this.eventHandler) {
        this.scrollView.setEventHandler(this.eventHandler);
      }
      // 禁止在内容区按住鼠标拖拽平移画布（仅允许滚动条拖拽和滚轮滚动）
      this.scrollView.canDragView = () => false;
      // 滚动时触发整图重绘。
      // 与 v2 原文的差异：v2 用的是
      // `this.eventHandler.dispatchPropertyChangeEvent({ type: 'dirtyAll', source: this })`，
      // 但 master 的 ChartCore.onPropertyChange 对 'dirtyAll' 分支是空的（实现被注释掉了），
      // 走 propertyChange 不会重绘。master 里能触发重绘的是批量事件（NetworkManager 的
      // ScrollView 就是这么接的），所以这里按 master 既有模式改用 dispatchBatchEvent。
      this.scrollView.setOnDirty(() => {
        this.eventHandler?.dispatchBatchEvent(EventNameEnum.dirtyAll);
      });
    }
    const sv = this.scrollView;
    sv.setPosition(bodyRect.x, bodyRect.y);
    sv.setWidth(bodyRect.width);
    sv.setHeight(bodyRect.height);
    // 应用滚动条样式（细、圆角、半透明，跟随主题）与自动隐藏配置。
    // 需在 setRangeRect 之前设置，barWidth 可能被样式覆盖，影响滚动条预留宽度
    sv.setScrollbarStyle(this.getScrollbarStyle(vsOption));
    sv.setAutoHide(vsOption.autoHide === true);
    // 逻辑内容范围：宽度预留竖直滚动条宽度，避免出现水平滚动条。
    // 坐标空间约定：sv 的逻辑空间以「body 顶」为原点（第 0 行在 y=0），
    // 而 drawRowsContent 的行坐标从 yAxisBegin(=bodyRect.y) 起 —— draw 里已先
    // translate(0, -bodyRect.y) 再套 sv 矩阵，toLogicPoint 里反向补回 bodyRect.y。
    // 高度为纯内容高度（rowCount * rowStep），底部与最后一行的行距底对齐，滚动可精确到底；
    // 若 y 取 bodyRect.y（v2 原写法），窗口顶会被顶到 yAxisBegin，滚到顶时
    // 第 0 行上方留出一条 yAxisBegin 高的空白带。
    sv.setRangeRect({
      x: 0,
      y: 0,
      width: bodyRect.width - sv.barWidth,
      height: scrollContentHeight,
    });
    sv.setShowScrollbar(vsOption.showScrollbar !== false);
    sv.setEnableMouseWheel(vsOption.mouseWheel !== false);
    sv.setMouseWheelAction(WheelAction.Scroll);
    sv.resetInnerViewRect();
  }

  /**
   * 计算滚动条样式（三级取色：显式配置 > 跟随主题 > 默认）
   * 主题分流：深色主题用白色半透明，浅色主题用黑色半透明，覆盖所有内置主题
   *
   * 对齐 v2 8e8981e3。master 差异：isDarkTheme() 在 master 的 OptionManager 上已存在
   * （optionManager.ts:137），与 v2 同名同义，无需改写。
   */
  private getScrollbarStyle(vsOption): ScrollbarStyle {
    const sb = (vsOption && vsOption.scrollbar) || {};
    const isDark = this.optionManager?.isDarkTheme?.() === true;
    // 深色底（如 #333）与白色半透明对比度低，需提高不透明度才能看清；浅色底黑色半透明本就清晰
    const defaultColor = isDark ? 'rgba(255, 255, 255, 0.45)' : 'rgba(0, 0, 0, 0.2)';
    const defaultHoverColor = isDark ? 'rgba(255, 255, 255, 0.65)' : 'rgba(0, 0, 0, 0.35)';
    return {
      thumbColor: sb.color || defaultColor,
      thumbHoverColor: sb.hoverColor || defaultHoverColor,
      barWidth: typeof sb.barWidth === 'number' ? sb.barWidth : 8,
      // 圆角：显式配置生效，缺省交由 ScrollView 按短边取胶囊圆角
      radius: typeof sb.radius === 'number' ? sb.radius : undefined,
    };
  }

  /**
   * 获取内部持有的 ScrollView（供事件分发使用）
   */
  public getScrollView(): ScrollView | null {
    return this.scrollEnabled ? this.scrollView : null;
  }

  /**
   * 命中判断：将 Canvas 坐标转换为逻辑坐标后判断命中行的 rect
   * 未开启滚动时直接用 Canvas 坐标
   */
  public getHitRect(point) {
    const logicPoint = this.toLogicPoint(point);
    if (!logicPoint) {
      return null;
    }
    for (let i = 0; i < this.barRectList.length; i++) {
      const info = this.barRectList[i];
      if (info?.rect && isInRect(info.rect, logicPoint.x, logicPoint.y)) {
        return info;
      }
    }
    return null;
  }

  /**
   * 将 Canvas 坐标转换为行内容所在的逻辑坐标
   */
  public toLogicPoint(point) {
    if (!checkPoint(point)) {
      return null;
    }
    if (this.scrollEnabled && this.scrollView) {
      // 超出 body 可视区（例如落在固定 X 轴或滚动条上）不命中
      if (this.bodyRect && !isInRect(this.bodyRect, point.x, point.y)) {
        return null;
      }
      // sv 的逻辑空间以 body 顶为原点（setupScrollView 里 rangeRect.y = 0），
      // 而 barRectList 的行坐标从 yAxisBegin 起 —— 与 draw 里的 translate 对应，
      // 这里把 sv 逆变换的结果补回 bodyRect.y，保证与命中列表同坐标系。
      // bodyRect 用可选取值：上面的守卫已允许它为空（draw 尚未跑完时），
      // 直接取 .y 会抛 TypeError
      const logic = this.scrollView.getPositionFromCanvas(point);
      const offsetY = this.bodyRect ? this.bodyRect.y : 0;
      return logic ? { x: logic.x, y: logic.y + offsetY } : null;
    }
    return point;
  }

  /**
   * 销毁方法
   */
  public destroy() {
    this.scrollView = null;
  }
  /**
 * 获取datavalue
 * @param index
 * @param isMax
 * @returns
 */
  public getDataValue(index, isMax) {
    if (isMax) {
      let maxData = get(this.seriesCopy, `${index}.maxData`);
      if (!maxData) {
        maxData = get(this.seriesCopy, `${index}.data`, []);
      }
      return maxData;
    }
    const data = get(this.seriesCopy, `${index}.data`, []);
    return data;
  }
  /**
 * 初始化颜色
 */
  private initHbarColor() {
    const color = this.optionManager.getFromOption('color');
    this.valueColorGroup = [];
    this.maxValueColorGroup = [];
    if (color) {
      color.forEach((item) => {
        this.valueColorGroup.push(item);
        this.maxValueColorGroup.push(hex2Rgba(item, DEFAULT_BAR_BACKGROUND_OPACITY));
      });
    }
  }
}
/**
 *计算横轴label
 * @param labels
 * @param font
 * @param axisLength
 * @param angle
 * @param isBoundaryGap
 * @param isVertical
 * @returns
 */
export function calculateXAxisLabelsForCategory(
  labels,
  font,
  axisLength,
  angle: any = 0,
  isBoundaryGap = false,
  isVertical = false,
) {
  let oldRenders: any = [];
  let boundaryWidth = 0;
  if (labels && labels.length > 0) {
    const textRender = new RotateTextRender();
    textRender.setPaddings({ paddingLeft: 10, paddingRight: 10, paddingTop: 0, paddingBottom: 0 });
    oldRenders = [textRender];
    // 设置字符串
    textRender.setText(labels[0]);
    // 设置字体
    textRender.setFont(font);
    // 设置角度
    textRender.setAngle(angle);
    // 计算尺寸
    textRender.calculateSize();
    const result = innerCalculateWidthOutHeadAndTai(labels, font, axisLength, angle, boundaryWidth, isVertical);
    if (get(result, 'labelRenders.length') > 1) {
      if (isBoundaryGap) {
        if (result.labelRenders.length > 2) {
          boundaryWidth = axisLength / (result.labelRenders.length - 1);
        } else {
          boundaryWidth = axisLength / result.labelRenders.length;
        }
        const secondResult: any = innerCalculateWidthOutHeadAndTai(
          labels,
          font,
          axisLength - boundaryWidth,
          angle,
          boundaryWidth,
          isVertical,
        );
        if (get(secondResult, 'labelRenders.length') > 1) {
          secondResult.boundaryWidth = boundaryWidth;
          return secondResult;
        }
      } else {
        return result;
      }
    }
    return { labelRenders: oldRenders, interval: labels.length, boundaryWidth };
  }
  return { labelRenders: [], boundaryWidth: 0, interval: 0 };
}

/**
 * 以中心为起点，然后找中心。看是否能显示的下，折半算法
 * @param labels
 * @param font
 * @param axisLength
 * @param angle
 * @param boundaryWidth
 * @param isVertical
 * @returns
 */
const innerCalculateWidthOutHeadAndTai = function (
  labels: Array<string>,
  font: string,
  axisLength: number,
  angle = 0,
  boundaryWidth = 0,
  isVertical = false,
) {
  // 文本取舍的偏移个数, 每舍弃_oldCenter个文本，则取一个文本显示
  const rectProperty = isVertical ? 'height' : 'width';
  let oldCenter;
  let maxSize = 0;
  let end = labels.length;
  let center = end;
  let width = 0;
  let start = 0;
  let oldTextRenders: Array<RotateTextRender> = [];
  const len = get(labels, 'length', 0);
  let span = 0;
  if (len > 1) {
    span = axisLength / (len - 1);
  }
  while (width < axisLength && oldCenter !== center) {
    oldCenter = center;
    // 中间索引
    center = Math.ceil((start + end) / 2);
    const interval = center;
    const renders: Array<RotateTextRender> = [];
    for (let i = 0; i < labels.length; i += interval) {
      const textRender = new RotateTextRender();
      textRender.setPaddings({ paddingLeft: 10, paddingRight: 10, paddingTop: 0, paddingBottom: 0 });
      renders.push(textRender);
      textRender.setText(labels[i]);
      textRender.setPosition(span * i + boundaryWidth / 2, 0, 'middle', 'top');
      textRender.setFont(font);
      textRender.setAngle(angle);
      const size = textRender.getSize();
      if (size.width > maxSize) {
        // 宽度的最大值
        maxSize = size[rectProperty];
      }
    }
    const renderLen = renders.length;
    const first = renders[0];
    const last = renders[renderLen - 1];
    let count = renderLen;
    if (renderLen === 2) {
      // 隐藏一个label
      const rect = first.getRect();
      if (rect.x < 0) {
        first.setVisible(false);
        count -= 1;
      }
    }

    if (renderLen >= 3) {
      const firstRect = first.getRect();
      const lastRect = last.getRect();
      // 隐藏第一个label
      if (firstRect.x < 0) {
        first.setVisible(false);
        count -= 1;
      }
      if (lastRect.x + lastRect.width > axisLength + boundaryWidth) {
        // 如果最后一个文本超出，则隐藏
        last.setVisible(false);
        count -= 1;
      }
    }
    width = maxSize * count;

    if (width > axisLength) {
      start = center;
    } else {
      end = center;
      oldTextRenders = renders;
    }
  }
  return { labelRenders: oldTextRenders, interval: oldCenter ? oldCenter : 1, boundaryWidth: maxSize };
};

defaultsManager.register(ChartHBar);
