import Pipeline from '../../interface/pipeline';
import { get, hex2Rgba, isFun, isNum } from '../../utils/commonUtil';
import { ElementUI } from '../../interface/elementUI';
import PointInfo from '../../interface/pointInfo';
import Animation from '../../animation/animation';
import RotateTextRender from '../../render/rotateTextRender';
import { DEFAULT_FONT_FAMILY } from '../../utils/constant';
import ChartFunnelGroup from './chartFunnelGroup';
import defaultsManager from '../../option/defaults';
import { convertHexToRgb, getW3RelativeLuminance } from '../../utils/colorUtil';
import {
  CHART_FUNNEL_CONVERSION_LABELLINE_COLOR,
  CHART_FUNNEL_CONVERSION_LABELLINE_WIDTH,
  CHART_FUNNEL_CONVERSION_LABEL_FONT_SIZE,
  CHART_FUNNEL_CONVERSION_LABEL_COLOR,
  CHART_FUNNEL_LABEL_FONT_SIZE,
  CHART_FUNNEL_LABEL_FONT_SIZE_HOVER,
  LABEL_BORDER_WIDTH,
  LABEL_COLOR,
  TOOLTIP_TEXT_MARGIN,
} from 'tvision-token';
import {
  FONTGRAY_4 as FONTGRAY_4_DARK,
} from 'tvision-token/esm/dark/base';
import { FONTGRAY_4 } from 'tvision-token/esm/light/base';
import { FunnelSeries } from '../../export/series/funnel';
import { getDefaultLightTooltipFormatter } from '../../component/tooltip/tooltipFormatter';
import { drawLine } from '../../utils/drawUtil';

const DEFAULT_LABEL_SIZE = 12;
const ZOOM_LABEL_SIZE = 18;
const DEFAULT_CONVERSION_TEXT = '转化率';
const DEFAULT_CONVERSION_PRECISE = 2; // 默认转化率精度，2位小数

export class ChartFunnel extends Pipeline implements ElementUI {
  static readonly type = 'funnel';
  static readonly defaultSerie: FunnelSeries = {
    // 最大尺寸
    maxSize: '80%',
    // 距离top的距离
    top: 50,
    // 距离bottom的距离
    bottom: 65,
    // 距离left的距离
    left: 0,
    // 距离right的距离
    right: 0,
    // label配置
    label: {
      // 颜色
      color: 'auto',
      // 字体
      fontSize: CHART_FUNNEL_LABEL_FONT_SIZE,
      // 字体边框颜色
      textBorderColor: '', // 默认值设置为空，用户没有配置则自动设置
    },
    conversion: {
      show: false,
      /** 标签配置 */
      label: {
        /** 文字颜色 */
        color: LABEL_COLOR,
        fontSize: CHART_FUNNEL_CONVERSION_LABEL_FONT_SIZE,
        /** 保留小数的位数 */
        fixed: DEFAULT_CONVERSION_PRECISE,
      },
      // label和图形间的连线
      labelLine: {
        // 是否可见
        show: true,
        // 线的样式
        lineStyle: {
          // 颜色
          color: CHART_FUNNEL_CONVERSION_LABELLINE_COLOR,
          // 宽度
          width: CHART_FUNNEL_CONVERSION_LABELLINE_WIDTH,
          // 透明度
          opacity: 1,
        },
      },
    },
    emphasis: {
      label: {
        // 字体大小
        fontSize: CHART_FUNNEL_LABEL_FONT_SIZE_HOVER,
      },
    },
  };
  static readonly customs = {
    // 图例配置
    legend: {
      icon: 'square',
    },
    tooltip: {
      formatter(params) {
        const legalSeries = params?.filter?.(({ seriesType }) => seriesType === 'funnel') || [];
        const [param] = legalSeries;
        const header = '';
        const list = [];
        const value = `${param.value}${param.percent ? ` (${param.percent}%)` : ''}`;
        list.push([
          param.marker,
          param.name,
          `<span style="vertical-align:middle;font-weight: 700;padding-left:${TOOLTIP_TEXT_MARGIN}px;">${value}<span>`,
        ]);
        return getDefaultLightTooltipFormatter({
          header,
          list,
        });
      },
    },
  };
  // 索引
  index;
  // 数值
  value;
  // 名字
  name;
  // x的起始值
  beginX;
  // x的结束值
  endX;
  // 间隔
  gap;
  // 透明度
  opacity;
  // 颜色
  color;
  /** 标签样式 */
  textStyle;
  /** 标签高亮态样式 */
  emphasisTextStyle;
  /** 标签hover动画时长 */
  emphasisAnimationDuration = 200;
  data;
  // isHover = false;
  hover = false;
  // 不可见性
  inVisible = false;
  finalCoordinatesPointInfoList = [];
  currentCoordinatesPointInfoList = [];
  textZoomAnimation;
  runningLabelSize = DEFAULT_LABEL_SIZE;
  eventHandler;
  funnelEventHandler;
  // 父节点
  parent;
  /**
   * 是否展示转化率。
   * 注意，conversion.show 是全局开关，不通过这个配置来判断，只用来初始化
   * */
  showConversion: boolean;
  /**
   * 转化率配置
   */
  conversion;
  /**
   * 转化率百分比，由配置自行转百分比和决定保留几位小数
   */
  percent: number;
  constructor({
    data,
    gap,
    index,
    beginX,
    endX,
    coordinatesPointInfoList,
    eventHandler,
    funnelEventHandler,
  }: any) {
    super();
    this.index = index;
    this.beginX = beginX;
    this.endX = endX;
    this.color = '#000';
    this.opacity = 1;
    this.gap = gap;
    this.percent = 0;
    this.showConversion = false;
    this.finalCoordinatesPointInfoList = coordinatesPointInfoList;
    this.currentCoordinatesPointInfoList = coordinatesPointInfoList;
    this.eventHandler = eventHandler;
    this.funnelEventHandler = funnelEventHandler;
    this.setName(data.name);
    this.setValue(data.value);
    this.data = data;
  }

  public ignoreCanvasSizeChange(): boolean {
    return true;
  }
  /**
   * 设置可见性
   * @param flag
   * @param notFire
   */
  setVisible(flag: boolean, notFire) {
    if (this.inVisible != !flag) {
      this.inVisible = !flag;
      if (!notFire) {
        // 发消息重新计算
        this.funnelEventHandler.dispatchPropertyChangeEvent({ type: 'needCalculatePos', source: this });
      }
    }
  }
  /**
 * 设置父节点
 * @param parent
 */
  setParent(parent) {
    this.parent = parent;
  }
  /**
 * 获取保存的data
 * @returns
 */
  getData() {
    return this.data;
  }
  /**
   * 获取父节点
   * @returns
   */
  getParent() {
    return this.parent;
  }

  setFunnelEventHandler(eventHandler) {
    this.funnelEventHandler = eventHandler;
  }
  /**
 * 获取索引
 * @returns
 */
  getIndex() {
    return this.index;
  }
  /**
 * 是否可见
 * @returns
 */
  isVisible() {
    return !this.inVisible;
  }
  /**
 * 设置名字
 * @param name 】
 */
  setName(name) {
    this.name = name;
  }
  /**
 * 获取名字
 * @returns
 */
  getName() {
    return this.name;
  }
  /**
 * 设置颜色
 * @param color
 */
  setColor(color) {
    this.color = color;
  }
  /**
 * 设置透明度
 * @param opacity
 */
  setOpacity(opacity) {
    this.opacity = opacity;
  }

  setPercent(percent) {
    if (isNum(percent)) {
      const precision = get(this, 'conversion.label.fixed', DEFAULT_CONVERSION_PRECISE);
      this.percent = Math.round(percent * (10 ** (2 + precision))) / 100; // eslint prefer '**' than 'Math.pow'
    } else {
      this.percent = 0;
    }
  }

  getPercent() {
    return this.percent;
  }
  /**
 * 获取颜色
 * @returns
 */
  getColor() {
    return this.color;
  }
  /**
 * 设置文本样式
 * @param textStyle
 */
  setTextStyle(textStyle) {
    this.textStyle = textStyle;
    this.runningLabelSize = textStyle.fontSize || DEFAULT_LABEL_SIZE;
  }
  /**
 * 获取文本配置
 * @returns
 */
  getTextStyle() {
    return this.textStyle;
  }

  /** 设置hover态的标签样式 */
  setEmphasisTextStyle(textStyle) {
    this.emphasisTextStyle = Object.assign({
      fontSize: ZOOM_LABEL_SIZE,
    }, textStyle);
  }

  setEmphasisAnimationDuration(duration: number) {
    if (isNum(duration)) {
      this.emphasisAnimationDuration = duration;
    }
  }

  getFinalPointsCoordinates() {
    return this.finalCoordinatesPointInfoList;
  }

  setFinalPointsCoordinates(pointsList) {
    this.finalCoordinatesPointInfoList = pointsList;
  }

  getCurrentPointsCoordinates() {
    return this.currentCoordinatesPointInfoList;
  }

  setCurrentPointsCoordinates(pointsList) {
    this.currentCoordinatesPointInfoList = pointsList;
  }

  setConversion(conversion) {
    this.conversion = conversion;
    this.showConversion = !!conversion?.show;
  }

  getConversion() {
    return this.conversion;
  }

  setConversionShown(show: boolean) {
    this.showConversion = this.conversion?.show && show;
  }
  /**
 * 设置宽度
 * @param width
 * @param notFire
 */
  setWidth(width, notFire = false) {
    const w = parseFloat(width);
    if (w !== this.width) {
      this.width = w;
      if (!notFire) {
        this.eventHandler.dispatchPropertyChangeEvent({ type: 'width', source: this });
      }
    }
  }

  setHeight(height, notFire = false) {
    const h = parseFloat(height);
    if (h !== this.height) {
      this.height = h;
      if (!notFire) {
        this.eventHandler.dispatchPropertyChangeEvent({ type: 'height', source: this });
      }
    }
  }
  /**
 * 设置value
 * @param value
 */
  setValue(value) {
    if (!isNum(value)) {
      throw 'value is can\'t convert to number!';
    }
    this.value = parseFloat(value);
  }
  /**
 * 获取value
 * @returns
 */
  getValue() {
    return this.value;
  }

  // 设置选中的颜色
  setIsHover(hover) {
    if (this.hover !== hover) {
      this.beginTextZoomAnimation(hover ? 'zoomIn' : 'zoom out');
    }
    this.hover = hover;
  }

  getIsHover() {
    return this.hover;
  }

  beginTextZoomAnimation(zoomType) {
    if (!this.isAnimation()) {
      return;
    }
    if (this.textZoomAnimation) {
      this.textZoomAnimation.cancel();
      this.textZoomAnimation = null;
    }

    const allTime = this.emphasisAnimationDuration;
    const offset = this.emphasisTextStyle.fontSize - this.textStyle.fontSize;
    this.textZoomAnimation = new Animation(allTime, (timeFloat) => {
      const percent = timeFloat / allTime;
      const delta = percent * offset;
      this.runningLabelSize = zoomType === 'zoomIn'
        ? this.textStyle.fontSize + delta
        : this.emphasisTextStyle.fontSize - delta;
      if (timeFloat >= allTime) {
        this.runningLabelSize = zoomType === 'zoomIn'
          ? this.emphasisTextStyle.fontSize
          : this.textStyle.fontSize;
      }
      this.eventHandler.dispatchPropertyChangeEvent({ type: 'animation', source: this });
    });
    if (!this.textZoomAnimation.hasRun()) {
      this.textZoomAnimation.run();
    }
  }
  /**
 * 绘制方法
 * @param ctx
 * @param parent
 */
  draw(ctx, parent) {
    if (parent instanceof ChartFunnelGroup) {
      const pointInfoList = [];
      this.currentCoordinatesPointInfoList.forEach((coordinatesPointInfo) => {
        const pointInfo = new PointInfo(coordinatesPointInfo);
        pointInfoList.push(pointInfo);
      });
      pointInfoList.push(pointInfoList[0]);
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(pointInfoList[0].point.x, pointInfoList[0].point.y);
      for (let i = 1; i < pointInfoList.length; i++) {
        if (pointInfoList[i].point) {
          ctx.lineTo(pointInfoList[i].point.x, pointInfoList[i].point.y);
        }
      }
      ctx.fillStyle = this.hover
        ? hex2Rgba(this.color, this.opacity === 1 ? 0.85 : 0)
        : hex2Rgba(this.color, this.opacity);;
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      this.drawConversion(ctx, pointInfoList);

      const centerTextRender = new RotateTextRender();
      centerTextRender.setText(this.getName());
      const x = (pointInfoList[0].point.x + pointInfoList[1].point.x) / 2;
      const y = (pointInfoList[0].point.y + pointInfoList[2].point.y) / 2;
      const textColor = this.textStyle.color;
      let {
        textBorderWidth,
        textBorderColor,
      } = this.textStyle;
      if (textColor) {
        if (textColor === 'auto') { // 自动根据背景对比度设置黑/白字色
          centerTextRender.setColor(getW3RelativeLuminance(convertHexToRgb(this.color)) > 0.5
            ? FONTGRAY_4
            : FONTGRAY_4_DARK);
        } else {
          centerTextRender.setColor(textColor);
        }
      }
      // 用户未定义时，默认取当前漏斗块背景色作为描边色，优化图形太小出现文字和背景融为一体的问题
      if (!textBorderColor) {
        textBorderColor = this.color;
        textBorderWidth = textBorderWidth || LABEL_BORDER_WIDTH;
      }
      centerTextRender.setTextBorder({
        textBorderWidth,
        textBorderColor,
      });
      centerTextRender.setFont(`${this.runningLabelSize}px ${DEFAULT_FONT_FAMILY}`); // setFont和setPosition顺序不能反
      centerTextRender.setPosition(x, y, 'center', 'middle');
      centerTextRender.draw(ctx);
    }
  }

  private drawConversion(ctx, pointInfoList) {
    if (this.showConversion) {
      const { labelLine, label } = this.conversion;
      if (labelLine.show) {
        const { lineStyle } = labelLine;
        drawLine(
          ctx,
          { x: pointInfoList[1].point.x, y: pointInfoList[1].point.y },
          { x: pointInfoList[1].point.x + 20, y: pointInfoList[1].point.y },
          lineStyle.color || CHART_FUNNEL_CONVERSION_LABELLINE_COLOR,
          lineStyle.width,
        );
      }
      const ratioTextRender = new RotateTextRender();
      const text = isFun(label.formatter)
        ? label.formatter(this.getPercent())
        : `${DEFAULT_CONVERSION_TEXT}: ${this.getPercent()}%`;
      ratioTextRender.setText(text);
      const textX = pointInfoList[1].point.x + 20;
      const textY = pointInfoList[1].point.y - label.fontSize / 2;
      ratioTextRender.setColor(label.color || CHART_FUNNEL_CONVERSION_LABEL_COLOR);
      ratioTextRender.setPosition(textX, textY);
      ratioTextRender.setFont(`${label.fontSize}px/${label.fontSize}px ${DEFAULT_FONT_FAMILY}`);
      ratioTextRender.draw(ctx);
    }
  }
}

defaultsManager.register(ChartFunnel);
