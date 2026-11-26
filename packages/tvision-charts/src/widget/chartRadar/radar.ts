import { isNum, get, isPercent, convertPercent, convertToNum, quicklyForEach, isFun } from '../../utils/commonUtil';
import {
  getRotate,
  Matrix,
  getTranslateMatrix,
  matrixMultiply,
  getScaleMatrix,
  pointMultiplyMatrix,
} from '../../utils/matrixUtil';
import { buildPath, drawLines, extendRect, mergeRect } from '../../utils/drawUtil';
import { vectorDot } from '../../utils/vectorUtil';
import { ChartRadar } from './chartRadar';
import MultiRotateTextRender, { filterMultiRotateTextRenderProps, normalUserParam } from '../../render/multiRotateTextRender';

const DEFAULT_NAME_GAP = 8; // 维度名称和坐标轴间的默认间距

export class Radar {
  // 中心x坐标
  public centerX = '50%';
  // 中心y坐标
  public centerY = '50%';
  // 半径
  public radius = '80%';
  // event处理器
  public eventHandler;
  // 索引
  public radarIndex = 0;
  // radar参数
  public radarPram;
  public splitCount = 5;
  public valueMatrixArray: any = [];
  // 是否需要刷新
  public isNeedRefresh = true;
  // 是否重新计算
  public needCalculate = true;
  // optionManager
  public optionManager;
  // 分隔线
  public splitLines: any = [];
  // 数轴
  public axises = [];
  // 是否可以可见
  public visible = true;
  // 文本渲染单元
  public labelRenders: any = [];
  // 开始角度
  public startAngle = -Math.PI / 2;
  // 点的矩阵数组
  public pointMatrixArray: any = [];
  // public constructor() {
  // }
  public setOptionManager(optionManager) {
    this.optionManager = optionManager;
  }
  /**
   * 设置eventHandler
   * @param handler
   */
  public setEventHandler(handler) {
    this.eventHandler = handler;
  }
  /**
   * 设置半径
   * @param radius
   * @param notFire
   */
  public setRadius(radius, notFire) {
    if (this.radius != radius) {
      this.radius = radius;
      if (!notFire) {
        this.eventHandler.dispatchPropertyChangeEvent({ type: 'radius', source: this });
      }
    }
  }

  public setSplitCount(splitCount) {
    const count = convertToNum(splitCount);
    if (count >= 1) {
      this.splitCount = count;
    }
  }

  /**
   * 设置参数
   * @param radarParam
   */
  public setRadarParam(radarParam) {
    this.radarPram = radarParam;
    if (radarParam?.radius) {
      this.setRadius(radarParam.radius, true);
    }

    this.setSplitCount(radarParam?.splitCount);
  }
  /**
   * 从参数重获取value
   * @param path
   * @param defaultValue
   * @returns
   */
  public getFromRadarPram(path, defaultValue) {
    return get(this.radarPram, path, defaultValue);
  }
  /**
   * 设置是否可见
   * @param visible
   */
  public setVisible(visible) {
    if (this.visible != visible) {
      this.visible = visible;
      this.eventHandler.dispatchPropertyChangeEvent({ type: 'visible', source: this });
    }
  }
  /**
   * 是否可见
   * @returns
   */
  public isVisible() {
    return this.visible;
  }
  /**
   * getValueMatrixArray
   * @returns
   */
  public getValueMatrixArray() {
    return this.valueMatrixArray;
  }
  /**
   * 计算处理
   * @returns
   */
  public calculate() {
    this.valueMatrixArray = [];
    this.pointMatrixArray = [];
    this.splitLines = [];
    this.labelRenders = [];
    this.axises = [];
    const indicator = get(this.radarPram, 'indicator', []);
    this.isNeedRefresh = false;
    if (!indicator) {
      return;
    }

    const radius = this.computeRadius();
    if (radius == null) {
      return;
    }

    // const option = this.optionManager.getOption();
    if (indicator.length) {
      // const font = `12px ${DEFAULT_FONT_FAMILY}`;
      const angleDelta = (Math.PI * 2) / indicator.length;
      const yMirror = new Matrix(); // new Matrix([[1, 0, 0], [0, -1, 0], [0, 0, 1]]);
      const center = this.computeCenter();
      const translate = getTranslateMatrix(center.x, center.y);
      for (let i = 0; i < indicator.length; i++) {
        const item = indicator[i];
        const angle = this.startAngle + i * angleDelta;
        const rotateMatrix = getRotate(angle);
        const xScaleMatrix = getScaleMatrix(radius / item.max, 1);
        const valueMatrix = matrixMultiply(xScaleMatrix, rotateMatrix, yMirror, translate);
        this.valueMatrixArray.push(valueMatrix);
        const pMatrix = matrixMultiply(rotateMatrix, yMirror, translate);
        this.pointMatrixArray.push(pMatrix);
      }

      const axises: any = [];
      const radiusDelta = radius / this.splitCount;
      const nameGap = this.getFromRadarPram('nameGap', DEFAULT_NAME_GAP);
      const textPointRadius = radius + nameGap;
      const indicatorLen = indicator.length;
      // const gTextStyle = get(this.radarPram, 'name.textStyle', {});
      // const gFontProperty = new FontProperty();
      // const gColor = gTextStyle.color || 'black';
      // 没有配置就用全局font Family
      // gTextStyle.fontFamily = gTextStyle.fontFamily || get(option, 'textStyle.fontFamily');
      // gFontProperty.setMap(gTextStyle);
      // const gFont = gFontProperty.toString() || font;
      for (let i = 1; i < this.splitCount + 1; i++) {
        const line: any = [];
        for (let j = 0; j < indicatorLen; j++) {
          if (!axises[j]) {
            axises[j] = [];
            axises[j].push(center);
            const item = indicator[j];
            const { formatter } = item;
            let props;
            if (isFun(formatter)) {
              const multObj = formatter(indicator);
              props = filterMultiRotateTextRenderProps(normalUserParam(multObj));
            } else {
              props = filterMultiRotateTextRenderProps(normalUserParam([{ ...item, text: item.name }]));
            }
            // const { textStyle } = item;
            // const fontProperty = new FontProperty();
            // const color = getByPath(textStyle, ['color'], gColor);
            // fontProperty.setMap(textStyle);
            // FontProperty设置了默认值，不能直接通过toString的值判断
            // const textFont = textStyle ? fontProperty.toString() : gFont;
            // const labelRender = new RotateTextRender(item.name || item.text, textFont, color);
            const labelRender = new MultiRotateTextRender(props);
            const pointMatrix = this.pointMatrixArray[j];
            const textPoint = { x: textPointRadius, y: 0 };
            const newTextPoint = pointMultiplyMatrix(textPoint, pointMatrix);
            // eslint-disable-next-line max-len
            const isVertical = vectorDot({ x: newTextPoint.x - center.x, y: newTextPoint.y - center.y }, { x: 1, y: 0 }) == 0;
            const isUp = newTextPoint.y < center.y;
            const isRight = newTextPoint.x > center.x;
            labelRender.calculateSize();
            if (isVertical) {
              if (isUp) {
                labelRender.setPosition(newTextPoint.x, newTextPoint.y, 'middle', 'bottom');
              } else {
                labelRender.setPosition(newTextPoint.x, newTextPoint.y, 'middle', 'top');
              }
            } else if (isRight) {
              labelRender.setPosition(newTextPoint.x, newTextPoint.y, 'left', 'middle');
            } else {
              labelRender.setPosition(newTextPoint.x, newTextPoint.y, 'right', 'middle');
            }
            this.labelRenders.push(labelRender);
          }
          const matrix = this.pointMatrixArray[j];
          this.pointMatrixArray.push(matrix);
          const p = { x: i * radiusDelta, y: 0 };
          const newP = pointMultiplyMatrix(p, matrix);
          line.push(newP);
          axises[j].push(newP);
        }
        this.splitLines.push(line);
      }
      this.axises = axises;
    }
  }
  /**
   * 计算半径，如果半径是百分比，将会被处理成具体数字
   * @returns
   */
  public computeRadius() {
    let radius = 0;
    if (isNum(this.radius)) {
      radius = parseFloat(this.radius);
    } else if (isPercent(this.radius)) {
      const domSize = this.optionManager.getSize();
      const size = Math.min(domSize.width, domSize.height);
      radius = convertPercent(size, this.radius);
      radius /= 2; // radius配置的是直径占比，这里转成半径
    }
    return radius;
  }
  /**
   * 计算中心
   * @returns
   */
  public computeCenter() {
    let x = 0;
    if (isNum(this.centerX)) {
      x = parseFloat(this.centerX);
    } else if (isPercent(this.centerX)) {
      const domSize = this.optionManager.getSize();
      x = convertPercent(domSize.width, this.centerX);
    }

    let y = 0;
    if (isNum(this.centerY)) {
      y = parseFloat(this.centerY);
    } else if (isPercent(this.centerY)) {
      const domSize = this.optionManager.getSize();
      y = convertPercent(domSize.height, this.centerY);
    }
    return { x, y };
  }
  /**
   * 设置刷新标志
   */
  public refresh() {
    this.isNeedRefresh = true;
  }
  /**
   *  是否需要重绘
   * @returns
   */
  public needRefresh() {
    return this.isNeedRefresh;
  }
  /**
   * 绘制填充区域
   * @param ctx
   */
  public drawArea(ctx) {
    const colorArray = get(this.radarPram, 'splitArea.color', ['#F5F5F5', '#E6E6E6']);
    if (this.splitLines) {
      for (let i = 0; i < this.splitLines.length; i++) {
        const line = this.splitLines[i];
        if (line?.length > 1) {
          ctx.save();
          ctx.beginPath();
          buildPath(ctx, line);
          ctx.closePath();
          ctx.fillStyle = colorArray[i % colorArray.length];
          ctx.globalCompositeOperation = 'destination-over';
          ctx.fill();
          ctx.restore();
        }
      }
    }
  }

  /**
   * 绘制轴和label
   * @param ctx
   * @param lineWidth
   */
  private drawAxisAndLabel(ctx, lineWidth) {
    const indicator = get(this.radarPram, 'indicator', []);
    // 轴线是否可见
    const showAxisLine = get(this.radarPram, 'axisLine.show');
    // 轴线的样式
    const axisLineStyle = get(this.radarPram, 'axisLine.lineStyle');
    // 轴线的颜色
    const axisLineColor = get(axisLineStyle, 'color', '#ccc');
    if (indicator && showAxisLine != false) {
      const textStyle = get(this.radarPram, 'name.textStyle');
      // 文本背景色
      const backgroundColor = get(textStyle, 'backgroundColor');
      // 文本边框是否是圆角
      const borderRadius = get(textStyle, 'borderRadius');
      // 文本是否有padding
      // const padding = get(textStyle, 'padding');

      for (let i = 0; i < indicator.length; i++) {
        const axisLine: any = this.axises[i];
        drawLines(ctx, axisLine, axisLineColor, lineWidth);
        const labelRender = this.labelRenders[i];
        if (backgroundColor) {
          // 文本背景色
          labelRender.setBackgroundColor(backgroundColor);
        }
        if (borderRadius) {
          // 文本边框是否是圆角
          labelRender.setBorderRadius(borderRadius);
        }
        // if (padding) {
        //   // 文本是否有padding
        //   labelRender.setPaddings(padding);
        // }
        labelRender.draw(ctx);
      }
    }
  }
  /**
   * 绘制方法
   * @param ctx
   * @returns
   */
  public draw(ctx) {
    this.isNeedRefresh = false;
    if (this.needCalculate) {
      this.calculate();
    }

    if (!this.isVisible()) {
      return;
    }

    if (this.radarPram == null) {
      return;
    }

    const center = this.computeCenter();
    const radius: any = this.computeRadius();
    const radiusDelta = radius / this.splitCount;
    // this.drawArea(ctx);
    // 颜色分隔带是否显示
    const showSplitArea = get(this.radarPram, 'splitArea.show');
    // 分隔线是否将展示
    const showSplitLine = get(this.radarPram, 'splitLine.show');
    // 分隔线的样式
    const splitLineStyle = get(this.radarPram, 'splitLine.lineStyle');
    // 分隔带的样式
    const splitAreaStyle = get(this.radarPram, 'splitArea.areaStyle');
    // 分隔线的线宽
    let splitLineWidth = get(splitLineStyle, 'width');
    // 分隔线的颜色
    let splitColor = get(splitLineStyle, 'color', '#ccc');
    if (!(splitColor instanceof Array)) {
      splitColor = [splitColor];
    }
    let areaColor = get(splitAreaStyle, 'color', ['#F5F5F5', '#E6E6E6']);
    if (!(areaColor instanceof Array)) {
      areaColor = [areaColor];
    }
    // 分隔线的线宽
    splitLineWidth = convertToNum(splitLineWidth, 1);

    const shape = get(this.radarPram, 'shape');
    if (showSplitArea !== false) {
      // 有分隔带区域
      if (shape != 'circle') {
        if (this.splitLines) {
          // 多边形分隔线
          for (let i = 0; i < this.splitLines.length; i++) {
            const line = this.splitLines[i];
            ctx.save();
            buildPath(ctx, line, false, true);
            ctx.fillStyle = areaColor[i % areaColor.length];
            ctx.globalCompositeOperation = 'destination-over';
            ctx.fill();
            ctx.restore();
          }
        }
      } else {
        for (let i = 0; i < this.splitCount; i++) {
          // 圆形分隔线
          ctx.save();
          ctx.beginPath();
          ctx.arc(center.x, center.y, (i + 1) * radiusDelta, 0, 2 * Math.PI);
          ctx.closePath();
          ctx.fillStyle = areaColor[i % areaColor.length];
          ctx.globalCompositeOperation = 'destination-over';
          ctx.fill();
          ctx.restore();
        }
      }
    }

    if (showSplitLine != false) {
      // 有分隔线
      if (shape != 'circle') {
        quicklyForEach(this.splitLines, (line, i) => {
          if (line instanceof Array && line.length > 1) {
            ctx.save();
            buildPath(ctx, line, false, true);
            ctx.lineWidth = splitLineWidth;
            ctx.strokeStyle = splitColor[i % splitColor.length];
            ctx.stroke();
            ctx.restore();
          }
        });
      } else {
        for (let i = 1; i < this.splitCount + 1; i++) {
          // 绘制圆形分隔线
          ctx.save();
          ctx.beginPath();
          ctx.arc(center.x, center.y, i * radiusDelta, 0, 2 * Math.PI);
          ctx.closePath();
          ctx.lineWidth = splitLineWidth;
          ctx.strokeStyle = splitColor[i % splitColor.length];
          ctx.stroke();
          ctx.restore();
        }
      }
    }
    this.drawAxisAndLabel(ctx, splitLineWidth);
  }

  public transformChartRadar(chartRadarArray) {
    if (chartRadarArray instanceof Array) {
      for (let i = 0; i < chartRadarArray.length; i++) {
        const chartRadar = chartRadarArray[i];
        if (chartRadar instanceof ChartRadar) {
          chartRadar.setValueMatrixArray(this.getValueMatrixArray());
        }
      }
    }
  }
  /**
 * 设置索引
 * @param radarIndex
 */
  public setRadarIndex(radarIndex) {
    this.radarIndex = radarIndex;
  }
  /**
   * 获取索引
   * @returns
   */
  public getRadarIndex() {
    return this.radarIndex;
  }

  public getRect() {
    // 计算雷达半径
    const radius = this.computeRadius();
    // 计算雷达中心
    const center = this.computeCenter();
    // 雷达中心的矩形
    let rect: any = { x: center.x, y: center.y, width: 0, height: 0 };
    // 扩大矩形
    rect = extendRect(rect, radius, radius);
    if (this.labelRenders && this.labelRenders.length > 0) {
      this.labelRenders.forEach((labelRender) => {
        if (labelRender.getRect) {
          // 计算label所占的矩形区域
          rect = mergeRect(labelRender.getRect(), rect);
        }
      });
    }
    return rect;
  }
}
