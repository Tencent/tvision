import { compareObjByKeys, convertToNum, getByPath, isNum, isPercent, quicklyFindInArray } from '../../utils/commonUtil';
import { calculatePosition, drawSectorExt, getTextSize, getTextWidth, validateRect } from '../../utils/drawUtil';
import { getTranslateMatrix } from '../../utils/matrixUtil';
import { DEFAULT_FONT_FAMILY } from '../../utils/constant';
import Pipeline from '../../interface/pipeline';
import { ElementUI } from '../../interface/elementUI';
import { ChartCore } from '../../chart-core';
import EventHandler from '../../event/EventHandler';
import RotateTextRender from '../../render/rotateTextRender';
import { FontProperty } from '../../utils/FontProperty';
import defaultsManager from '../../option/defaults';
import {
  CHART_FONT_SIZE,
  CHART_GAUGE_BAR_BACKGROUND,
  LABEL_COLOR,
} from 'tvision-token';
import Rect from '../../interface/Rect';

export class ChartGauge extends Pipeline implements ElementUI {
  static readonly type = 'gauge';
  static readonly defaultSerie = {
    // 半径
    // 历史背景：v2 的默认半径写在 chartGaugeConvertor 的 get(serie,'radius',[...]) 兜底里，
    // be3ff283「调整仪表盘的样式」把它从 80%/100% 改成 85%/100%（环更细、外缘顶到容器边缘）。
    // master 的 defaultSerie 合并优先级高于用户 serie 之外的其它来源 —— serie.radius 恒由这里
    // 提供，convertor 里的兜底实际不会触发 —— 所以等价改动落在这里。
    // 注：master 原值是 65%/80%（232abb81 配置重构时自定，v2 从未有此值），
    // 这里直接取 v2 改后的目标值 85%/100%。
    radius: ['85%', '100%'],
    // 最小值
    min: 0,
    // 最大值
    max: 100,
    // 背景色
    background: CHART_GAUGE_BAR_BACKGROUND,
    // label配置
    axisLabel: {
      // 是否可见
      show: false,
      // 颜色
      color: LABEL_COLOR,
      // 字体大小
      fontSize: CHART_FONT_SIZE,
    },
    axisLine: {
      // 是否可见
      show: true,
      // 宽度
      width: '1%',
      gapWidth: '1%',
    },
    title: { show: true, color: LABEL_COLOR },
  };
  static readonly customs = {
    legend: {
      show: false,
    },
    // 历史背景：v2.0 版本的 gauge 从未使用过 getBaseOption() 里统一的 32px 默认 grid，
    // 未显式传 grid 时走的是库内置的小留白回退值 {top:20,bottom:10,left:10,right:10}。
    // master 的 getBaseOption() 给所有图表类型默认套用了 tvision-token 的 32px 统一内边距，
    // gauge 的历史存量面板（radiusInner 按旧版更大的可绘制区域保存）因此在不改业务配置的情况下
    // 可绘制区域变小、环显得变细。这里显式覆盖 grid，让 gauge 恢复 v2.0 的留白行为，
    // 避免影响历史保存的 radiusInner 像素值。
    grid: {
      top: 20,
      bottom: 10,
      left: 10,
      right: 10,
    },
  };
  // 中心参数
  public centerParam;
  public value;
  // 名字
  public name;
  public formatter: null;
  // 扇形
  public angle;
  // 开始的角度
  public startAngle = -200;
  // 结束的角度
  public endAngle = 20;
  // 最小值
  public min = 0;
  // 最大值
  public max = 100;
  public thresholds = [];
  // 内半径
  public radiusInner = 0;
  // 外半径
  public radiusOuter = 0;
  public totalRadius = 0;
  // 刻度线
  public lineGap = 4;
  // 线宽
  public lineWidth = 6;
  public rect: Rect;
  public lineDisplay = true;
  // 刻度值
  public axisLabel = {
    // 是否可见
    show: false,
    // 颜色
    color: '#333',
    // 字体大小
    fontSize: null,
    // 行高
    lineHeight: null,
    formatter: null,
  };
  // 指标名
  public title;
  public titleDisplay = true;
  public titleFontSize;
  public titleColor = '#333';
  // 值显示
  public detailDisplay = true;
  public unit;

  public eventHandler;
  public optionManager;
  // // 宽度
  // public width;
  // // 高度
  // public height;
  // 中心的x值
  public centerX;
  // 中心的y值
  public centerY;
  public pipeEventHandler;
  // chart的实例
  public chart: ChartCore;
  public hoverList: Array<String>;
  // 颜色（对齐 v2 8d1ebbe7：去掉写死的默认绿 #78BD6D，
  // 由 convertor 侧 setColor(调色板第一色) 注入，随主题调色板变化）
  public color;
  public colorsList;
  // 背景色
  public bgColor = '#ebf4ff';
  private detailProps: any;

  public constructor(name, value, eventHandler, chart) {
    super();
    this.eventHandler = eventHandler;
    this.pipeEventHandler = new EventHandler();
    // this.pipeEventHandler.registerListener('propertyChange', this.onPiePropertyChangeListener, this);
    this.chart = chart;
    this.hoverList = [];
    this.setName(name);
    this.setValue(value);
    this.colorsList = [[1, '#78BD6D']];
    this.radiusOuter = 0;
  }
  setDetail(detail) {
    this.detailProps = detail;
  }

  getDetail() {
    return this.detailProps;
  }
  /**
 * 设置名字
 * @param name
 */
  public setName(name) {
    this.name = name;
  }
  /**
 * 获取名字
 * @returns
 */
  public getName() {
    return this.name;
  }
  /**
 * 设置value
 * @param value
 */
  public setValue(value) {
    if (!isNaN(parseFloat(value)) && isFinite(value)) {
      this.value = parseFloat(value);
    } else {
      this.value = '-';
    }
  }

  public getValue() {
    return this.value;
  }

  public setFormatter(formatter) {
    if (typeof formatter === 'function') {
      this.formatter = formatter;
    }
  }
  /**
   * 设置color
   * @param colors
  */
  public setColors(colors) {
    this.colorsList = colors;
  }
  /**
   * 设置仪表盘主色（进度扇形/detail 文本的缺省色）
   * @param color
   */
  public setColor(color) {
    this.color = color;
  }
  /**
 * 获取颜色
 * @returns
 */
  public getColor() {
    return this.colorsList;
  }
  /**
 * 设置背景色
 * @param color
 */
  public setBgColor(color) {
    this.bgColor = color;
  }

  // 刻度线相关
  public setLineWidth(width) {
    this.lineWidth = width;
  }

  public setLineGap(width) {
    this.lineGap = width;
  }

  public setLineDisplay(display) {
    this.lineDisplay = display;
  }

  // 刻度值
  public setAxisLabel(axisLabel) {
    this.axisLabel = { ...this.axisLabel, ...axisLabel };
  }

  public setThresholds(thresholds) {
    this.thresholds = thresholds;
  }

  // 值详情相关
  public setDetailDisplay(display) {
    this.detailDisplay = display;
  }

  public setUnit(unit) {
    this.unit = unit;
  }

  // 指标名相关
  public setTitle(title) {
    this.title = title;
  }

  public getTitle() {
    return this.title;
  }

  public setTitleDisplay(display) {
    this.titleDisplay = display;
  }

  public setTitleFontSize(fontSize) {
    this.titleFontSize = fontSize;
  }

  public setTitleColor(color) {
    this.titleColor = color;
  }

  /**
   * 设置矩形区域
   * @param rect
   * @param notFire
   */
  public setRect(rect: Rect, notFire = false) {
    if (!compareObjByKeys(this.rect, rect, ['x', 'y', 'width', 'height']) && validateRect(rect)) {
      this.rect = rect;
      if (!notFire) {
        this.eventHandler.dispatchPropertyChangeEvent({ type: 'height', source: this });
      }
    }
  }

  /**
   * 设置中心label参数
   * @param param
   */
  setCenterParam(param) {
    this.centerParam = param;
  }

  // 扇形相关
  public setCenterX(centerX, notFire = false) {
    if (this.centerX !== centerX) {
      this.centerX = this.validate(centerX);
      const x = this.rect.x + this.convert(this.rect.width, this.centerX);
      const y = this.rect.y + this.convert(this.rect.height, this.centerY);
      if (!notFire) {
        this.eventHandler.dispatchPropertyChangeEvent({ type: 'x', source: this });
      }
      const translate = getTranslateMatrix(x, y);
      this.setMatrix(translate);
    }
  }

  public setCenterY(centerY, notFire = false) {
    if (this.centerY !== centerY) {
      this.centerY = this.validate(centerY);
      const x = this.rect.x + this.convert(this.rect.width, this.centerY);
      const y = this.rect.y + this.convert(this.rect.height, this.centerY);
      if (!notFire) {
        this.eventHandler.dispatchPropertyChangeEvent({ type: 'y', source: this });
      }
      const translate = getTranslateMatrix(x, y);
      this.setMatrix(translate);
    }
  }
  /**
 * 设置内半径
 * @param radius
 */
  public setRadiusInner(radius) {
    this.radiusInner = this.validate(radius);
  }
  /**
 * 设置外半径
 * @param radius
 */
  public setRadiusOuter(radius) {
    this.radiusOuter = this.validate(radius);
  }

  public setOptionManager(optionManager) {
    this.optionManager = optionManager;
  }
  /**
 * 设置最小值
 * @param min
 */
  public setMin(min) {
    this.min = min;
  }
  /**
 * 设置最大值
 * @param max
 */
  public setMax(max) {
    this.max = max;
  }
  /**
 * 设置开始角度
 * @param angle
 */
  public setStartAngle(angle) {
    this.startAngle = angle;
  }
  /**
 * 设置结束角度
 * @param angle
 */
  public setEndAngle(angle) {
    this.endAngle = angle;
  }

  public getStartAngle() {
    return this.startAngle;
  }

  public setAngle(angle) {
    if (this.angle != angle) {
      this.angle = angle;
    }
  }

  public getAngle() {
    return this.angle;
  }
  /**
 * 绘制方法
 * @param ctx
 * @returns
 */
  public draw(ctx) {
    const totalAngle = this.endAngle - this.startAngle;
    const x = this.rect.x + this.convert(this.rect.width, this.centerX);
    const y = this.rect.y + this.convert(this.rect.height, this.centerY);
    const all = Math.min(this.rect.width, this.rect.height) / 2;
    const radius = this.convert(all, this.radiusOuter);
    let lineWidth = 0; // 刻度线宽度
    let lineGap = 0;
    if (isNum(this.lineWidth)) {
      lineWidth = this.lineWidth;
    } else if (typeof this.lineWidth === 'string') {
      lineWidth = (radius * parseFloat(this.lineWidth)) / 100;
    }
    if (isNum(this.lineGap)) {
      lineGap = this.lineGap;
    } else if (typeof this.lineGap === 'string') {
      lineGap = (radius * parseFloat(this.lineGap)) / 100;
    }
    let extendWidth = lineGap; // 扇形外围宽度，绘制的时候，扇形半径要减去这一部分
    if (lineWidth && this.lineDisplay) {
      extendWidth = lineWidth + extendWidth;
    }
    this.totalRadius = this.convert(all, this.radiusOuter);
    const lineHeight = Math.max(this.axisLabel.lineHeight || this.totalRadius / 6, 14);
    if (this.axisLabel.show && lineHeight) {
      extendWidth = extendWidth + lineHeight;
    }
    const radiusInner = this.convert(all, this.radiusInner) - extendWidth;
    const radiusOuter = this.convert(all, this.radiusOuter) - extendWidth;
    if (radiusInner < 0 || radiusOuter < 0) return;
    // 值占总体的比例
    let valueRate = 0;
    if (isNum(this.value) && isNum(this.min) && isNum(this.max)) {
      if (this.value < this.min) {
        valueRate = 0;
      }
      if (this.min >= this.max || this.value >= this.max) {
        valueRate = 1;
      }
      if (this.min <= this.value && this.value <= this.max) {
        valueRate = (this.value - this.min) / (this.max - this.min);
      }
    }
    if (valueRate > 1) valueRate = 1;
    // 计算值对应扇形的弧度
    this.setAngle(valueRate * (this.endAngle - this.startAngle));
    // 绘制扇形底色
    drawSectorExt(
      ctx,
      x,
      y,
      [radiusInner, radiusOuter],
      (this.startAngle / 180) * Math.PI,
      (this.endAngle / 180) * Math.PI,
      this.bgColor,
      false,
    );
    let lineRunningAngle = this.startAngle;
    const thresholdsAngles: any[] = [];
    let preRate = 0;
    const preThreshold = this.min;
    // 遍历颜色数组绘制扇形
    if (this.colorsList?.length) {
      this.colorsList.forEach((color, i) => {
        const threshold = Number([...this.thresholds, this.max][i]);
        if (!threshold || threshold < preThreshold) {
          return;
        }
        let rate = (threshold - this.min) / (this.max - this.min);
        if (valueRate >= preRate) {
          this.color = color;
        }
        if (rate > 1) rate = 1;
        if (rate > preRate) {
          // 绘制外围刻度线
          if (this.lineDisplay) {
            drawSectorExt(
              ctx,
              x,
              y,
              [radiusOuter + lineGap, radiusOuter + lineGap + lineWidth],
              (lineRunningAngle / 180) * Math.PI,
              ((this.startAngle + rate * totalAngle) / 180) * Math.PI,
              color,
              false,
            );
          }
          lineRunningAngle = this.startAngle + totalAngle * rate;
          thresholdsAngles.push({ angle: lineRunningAngle, text: threshold });
          preRate = rate;
        }
      });
    } else {
      if (this.lineDisplay) {
        drawSectorExt(
          ctx,
          x,
          y,
          [radiusOuter + lineGap, radiusOuter + lineGap + lineWidth],
          (lineRunningAngle / 180) * Math.PI,
          ((this.startAngle + totalAngle) / 180) * Math.PI,
          this.color,
          false,
        );
      }
    }

    // 绘制值对应的扇形
    drawSectorExt(
      ctx,
      x,
      y,
      [radiusInner, radiusOuter],
      (this.startAngle / 180) * Math.PI,
      ((this.startAngle + this.angle) / 180) * Math.PI,
      this.color,
      false,
    );
    this.drawCenterLabel(ctx, radiusInner);
    [{ angle: -200, text: this.min }, ...thresholdsAngles].forEach(({ angle, text }) => {
      // @ts-ignore
      const label = typeof this.axisLabel.formatter === 'function' ? this.axisLabel.formatter(text) : String(text);
      this.drawAxisLabel(ctx, label, angle);
    });
  }
  /**
 * 设置中心文本
 * @param ctx
 * @param radiusInner
 */
  public drawCenterLabel(ctx, radiusInner) {
    const posX = this.rect.x + this.convert(this.rect.width, '50%');
    const posY = this.rect.y + this.convert(this.rect.height, '50%');
    const userTextStyle = getByPath(this.getDetail(), ['textStyle']);
    const userFontSize = convertToNum(getByPath(userTextStyle, ['fontSize']), 0);
    let detailRect;
    const fontProperty = new FontProperty();
    fontProperty.setFontWeight('bold');
    fontProperty.setFontFamily(DEFAULT_FONT_FAMILY);
    fontProperty.setMap(userTextStyle);

    const unitFontProperty = new FontProperty();
    unitFontProperty.setMap(userTextStyle);
    unitFontProperty.setFontSize(Math.floor(userFontSize / 2));
    // 绘制 detail
    if (this.detailDisplay) {
      const detailColor = getByPath(userTextStyle, ['color']) || this.color;
      const sizeArr = [12, 14, 16, 18, 20, 22, 24, 26, 28, 32, 36, 46, 60, 70, 80, 90, 100, 110, 120];
      const centerTextRender = new RotateTextRender();
      // @ts-ignore
      const text = this.formatter ? this.formatter(this.value).toString() : String(this.value);
      centerTextRender.setText(text);
      centerTextRender.setColor(detailColor);
      centerTextRender.setPaddingByMap({ paddingTop: 0, paddingBottom: 0, paddingLeft: 0, paddingRight: 0 });
      !(userFontSize > 0) && quicklyFindInArray(sizeArr, (size, i) => {
        fontProperty.setFontSize(size);
        const fontStr = fontProperty.toString();
        centerTextRender.setFont(fontStr);
        centerTextRender.calculateSize();
        detailRect = centerTextRender.getSize();
        unitFontProperty.setFontSize(Math.floor(size / 2));
        const tempSize = this.unit ? getTextSize(this.unit, unitFontProperty.toString()) : { width: 0, height: 0 };
        const unitWidth = tempSize.width;
        if (detailRect?.width  + unitWidth  + 10 > radiusInner || detailRect?.height / 2 > radiusInner) {
          if (i > 0) {
            fontProperty.setFontSize(sizeArr[i - 1]);
          }
          return false;
        }
      });
      const fontStr = fontProperty.toString();
      centerTextRender.setFont(fontStr);
      centerTextRender.calculateSize();
      detailRect = centerTextRender.getSize();
      let unitSize = { width: 0, height: 0 };
      if (this.unit) {
        const fSize = Math.floor(fontProperty.getFontSizeNum() / 2);
        unitFontProperty.setFontSize(fSize);
        unitSize = getTextSize(this.unit, unitFontProperty.toString());
      }
      const { labelPos, unitPos } = this.labelAndUnitMiddle({
        labelWidth: detailRect.width,
        labelHeight: detailRect.height,
        rectCenterX: posX,
        rectCenterY: posY,
        unitHeight: unitSize.height,
        unitWidth: unitSize.width,
      });
      // drawRect(ctx, rect.x, rect.y, rect.width, rect.height, 'blue');
      centerTextRender.setPosition(labelPos.x, labelPos.y, 'left', 'top');
      centerTextRender.draw(ctx);
      if (this.unit) {
        const unitRender = new RotateTextRender();
        unitRender.setText(String(this.unit));
        unitRender.setColor(detailColor);
        unitRender.setFont(unitFontProperty.toString());
        const labelFontSize = fontProperty.getFontSizeNum();
        unitRender.setPaddingByMap({
          paddingTop: 0,
          paddingBottom: 0,
          paddingLeft: labelFontSize / 6,
          paddingRight: 0,
        });
        unitRender.calculateSize();
        unitRender.setPosition(unitPos.x, labelFontSize === 12 ? posY - labelFontSize / 2 : posY - labelFontSize / 6, 'left', 'top');
        // unitRender.setPosition(unitPos.x, unitPos.y, 'left', 'top');
        unitRender.draw(ctx);
      }
    }
    if (this.titleDisplay) {
      const centerTextRender = new RotateTextRender();
      const fontSize = this.titleFontSize ? this.titleFontSize : Math.max(this.totalRadius / 10, 10);
      const text = this.getMeasureText(
        String(this.title),
        this.totalRadius * 1.4,
        `${fontSize}px ${DEFAULT_FONT_FAMILY}`,
      );
      centerTextRender.setText(text);
      centerTextRender.setColor(this.titleColor);
      centerTextRender.setFont(`${fontSize}px ${DEFAULT_FONT_FAMILY}`);
      centerTextRender.calculateSize();
      const offsetY = this.totalRadius * 0.6;
      centerTextRender.setPosition(posX, posY + offsetY, 'middle', 'middle');
      centerTextRender.draw(ctx);
    }
  }

  private labelAndUnitMiddle({ labelWidth = 0, unitWidth = 0, labelHeight, unitHeight = 0, rectCenterX, rectCenterY }) {
    // label和unit共同居中
    const width = labelWidth + unitWidth;
    const rect = {
      x: rectCenterX -  width / 2,
      y: rectCenterY - labelHeight / 2,
      width,
      height: labelHeight,
    };
    const pos = calculatePosition(
      rect,
      { height: labelHeight, width: labelWidth },
      { horizontal: 'left', vertical: 'middle' },
      { horizontal: 'left', vertical: 'middle' },
    );

    const unitRect = {
      x: rect.x + labelWidth,
      y: rect.y,
      width: unitWidth,
      height: rect.height,
    };
    const unitPos = calculatePosition(
      unitRect,
      { height: unitHeight, width: unitWidth },
      { horizontal: 'left', vertical: 'bottom' },
      { horizontal: 'left', vertical: 'bottom' },
    );
    return { labelPos: pos, unitPos };
  }

  public drawAxisLabel(ctx, text, angle: number) {
    if (!this.axisLabel.show) return;
    const centerX = this.rect.x + this.convert(this.rect.width, '50%');
    const centerY = this.rect.y + this.convert(this.rect.height, '50%');
    const { x, y } = this.getAxisLabelPos(angle);
    const posX = centerX + x;
    const posY = centerY + y;
    const centerTextRender = new RotateTextRender();
    centerTextRender.setText(text);
    centerTextRender.setColor(this.axisLabel.color);
    centerTextRender.setFont(`${
      this.axisLabel.fontSize ? this.axisLabel.fontSize : Math.max(this.totalRadius / 10, 10)
    }px ${DEFAULT_FONT_FAMILY}`);
    centerTextRender.calculateSize();
    centerTextRender.setPosition(posX, posY, 'middle', 'middle');
    centerTextRender.setAngle(((90 + angle) / 180) * Math.PI);
    centerTextRender.draw(ctx);
  }

  public getAxisLabelPos(angle) {
    const lineHeight = Math.max(this.axisLabel.lineHeight || this.totalRadius / 6, 14);
    const radius = this.totalRadius - lineHeight / 2;
    const x = Math.cos((angle / 180) * Math.PI) * radius;
    const y = Math.sin((angle / 180) * Math.PI) * radius;
    return { x, y };
  }

  public getMeasureText(label, labelLength, fontSize) {
    let newLabel = label;
    let isCutContent = false;
    let length = getTextWidth(newLabel, fontSize);
    while (length > labelLength) {
      isCutContent = true;
      newLabel = newLabel.substring(0, newLabel.length - 1);
      length = getTextWidth(newLabel, fontSize);
    }
    return isCutContent ? `${newLabel}...` : newLabel;
  }

  public validate(something) {
    if (typeof something === 'number' || isPercent(something)) {
      return something;
    }
    if (isNum(something)) {
      return parseFloat(something);
    }
  }

  public convert(all, percent) {
    if (typeof percent === 'number') {
      return percent;
    }
    if (typeof percent === 'string') {
      return (all * parseFloat(percent)) / 100;
    }
    return percent;
  }
}

defaultsManager.register(ChartGauge);
