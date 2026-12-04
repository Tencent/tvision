import { matrixCompare, Matrix, getInverseMatrix } from '../utils/matrixUtil';
import { checkPoint, equal, getByPath, uuid } from '../utils/commonUtil';
import RotateTextRender from '../render/rotateTextRender';
import { FontProperty } from '../utils/FontProperty';
import BasicRenderItem from '../render/BasicRenderItem';
export default class Pipeline extends BasicRenderItem {
  // 宽度
  public width;
  // 高度
  public height;
  // x坐标
  public x;
  // y坐标
  public y;
  // id
  public id;
  // 是否可见
  public visible = true;
  public eventHandler;
  public zIndex;
  // 变换矩阵
  public matrix;
  // 拟矩阵
  public inverseMatrix;
  // 是否动画
  public animationFlag = true;
  // 索引
  public seriesIndex;
  public seriesName;
  // 图元类型
  public seriesType;
  // 颜色
  public color;
  // 初始化颜色
  public initColor;
  // 属性
  public properties;
  // 优先级
  public level = -1;
  public priority = 0;
  // 展示类型
  public showType: Array<string> = [];
  // 文本
  public serieLabel;
  public constructor() {
    super();
    this.matrix = new Matrix();
    this.id = uuid();
    this.inverseMatrix = new Matrix();
    this.properties = {};
  }

  public ignoreCanvasSizeChange() {
    return false;
  }
  /**
   * 获取名字
   * @returns
   */
  public getName() {
    return this.name;
  }
  /**
   * 设置名字
   * @param name
   * @param notFire
   */
  public setName(name, notFire = false) {
    if (this.name !== name) {
      this.name = name;
      if (!notFire) {
        this.eventHandler.dispatchPropertyChangeEvent({ type: 'name', source: this });
      }
    }
  }
  public setWidth(width: number, notFire = false) {
    if (this.width !== width) {
      this.width = width;
      if (!notFire) {
        this.eventHandler.dispatchPropertyChangeEvent({ type: 'width', source: this });
      }
    }
  }

  public setHeight(height: number, notFire = false) {
    if (this.height !== height) {
      this.height = height;
      if (!notFire) {
        this.eventHandler.dispatchPropertyChangeEvent({ type: 'height', source: this });
      }
    }
  }
  public getSeriesName() {
    return this.seriesName;
  }
  public setSeriesName(seriesName) {
    this.seriesName = seriesName;
  }
  public getSeriesIndex() {
    return this.seriesIndex;
  }
  public setSeriesIndex(seriesIndex) {
    this.seriesIndex = seriesIndex;
  }
  public setSeriesType(type) {
    this.seriesType = type;
  }
  public getSeriesType() {
    return this.seriesType;
  }
  /**
   * 设置展示类型
   * @param showType
   */
  public setShowType(showType: Array<string>) {
    this.showType = showType;
  }
  public getShowType() {
    return this.showType;
  }
  /**
   * 设置颜色
   * @param color
   */
  public setColor(color) {
    this.color = color;
    if (!this.initColor) {
      this.initColor = color;
    }
  }
  /**
   * 获取颜色
   * @returns
   */
  public getColor() {
    return this.color;
  }
  /**
   * 设置默认颜色
   * @param initColor
   */
  public setInitColor(initColor) {
    this.initColor = initColor;
  }
  /**
   * 获取优先级
   * @returns
   */
  public getPriority() {
    return this.priority;
  }
  /**
   * 设置优先级
   * @param priority
   * @param notFire
   */
  public setPrority(priority, notFire = false) {
    if (this.priority !== priority) {
      this.priority = priority;
      if (!notFire) {
        this.eventHandler.dispatchPropertyChangeEvent({ type: 'priority', source: this });
      }
    }
  }
  /**
   * 获取默认颜色
   * @returns
   */
  public getInitColor() {
    return this.initColor;
  }
  /**
   * 设置变换矩阵
   * @param matrix
   * @param notFire
   */
  public setMatrix(matrix, notFire = false) {
    if (matrix && !matrixCompare(this.matrix, matrix)) {
      const newMatrix = matrix.clone();
      this.matrix = newMatrix;
      this.inverseMatrix = getInverseMatrix(newMatrix);
      if (!notFire) {
        this.eventHandler.dispatchPropertyChangeEvent({ type: 'matrix', source: this });
      }
    }
  }
  /**
   * 获取变换矩阵
   * @returns
   */
  public getMatrix() {
    return this.matrix;
  }
  /**
   * 获取id
   * @returns
   */
  public getId() {
    return this.id;
  }
  /**
   * 设置id
   * @param id
   * @returns
   */
  public setId(id) {
    return (this.id = id);
  }
  /**
   * 是否可见
   * @returns
   */
  public isVisible() {
    return this.visible;
  }
  /**
   * 设置是否可见
   * @param flag
   * @param notFire
   */
  public setVisible(flag, notFire = false) {
    if (this.visible !== flag) {
      this.visible = flag;
      if (!notFire) {
        this.eventHandler.dispatchPropertyChangeEvent({ type: 'visible', source: this });
      }
    }
  }
  /**
   * 设置是否展示动画
   * @param flag
   */
  public setAnimation(flag) {
    this.animationFlag = flag;
  }
  /**
   * 是否展示动画
   * @returns
   */
  public isAnimation() {
    return this.animationFlag;
  }
  /**
   * 获取矩形区域
   * @returns
   */
  public getRect() {
    if (!equal(this.x, null) && !equal(this.y, null) && !equal(this.width, null) && !equal(this.height, null)) {
      return { x: this.x, y: this.y, width: this.width, height: this.height };
    }
  }
  public setEventHandler(eventHandler) {
    this.eventHandler = eventHandler;
  }
  public setZIndex(index, notFire = false) {
    const zIndex = parseInt(index, 10) || 0;
    if (this.zIndex !== zIndex) {
      this.zIndex = zIndex;
      if (!notFire) {
        this.eventHandler.dispatchPropertyChangeEvent({ type: 'zIndex', source: this });
      }
    }
  }
  public getZIndex() {
    return this.zIndex;
  }
  public getPointInfo: Function = () => {};
  public buildAnimation() {}
  public destroy() {}
  /**
   * 获取属性
   * @param key
   * @returns
   */
  public getProperty(key) {
    return this.properties[key];
  }
  /**
   * 设置属性
   * @param key
   * @param value
   */

  public setProperty(key, value) {
    if (!equal(key, null)) {
      this.properties[key] = value;
    }
  }
  public setLevel(level) {
    this.level = level;
  }
  public getLevel() {
    return this.level;
  }
  public setSerieLabel(seriesItemLabel) {
    this.serieLabel = seriesItemLabel;
  }
  public getSerieLabel() {
    return this.serieLabel;
  }
  public getLabelParam() {
    const labelParam = this.getSerieLabel() || {};
    const fontProperty = new FontProperty();
    fontProperty.setMap(labelParam);
    const font = fontProperty.toString();
    return { ...labelParam, font };
  }
  public drawLabel(ctx, pointInfo, text, { position, color }: any) {
    const point = pointInfo.getPoint();
    const lastColor = text?.color || color;
    const label = getByPath(text, ['label'], '');
    const lastText = label ? label : text;
    if (checkPoint(point)) {
      const textRender = new RotateTextRender();
      textRender.setColor(lastColor);
      textRender.setText(lastText);
      const vertical = 'middle';
      textRender.setPosition(point.x, point.y, position, vertical);
      textRender.draw(ctx);
    }
  }
  public dispatchIfPropertyChange(oldValue, newValue, type = '') {
    if (oldValue !== newValue) {
      this.setNeedRecalculate(true);
      const event: { source: Pipeline, type?: string } = { source: this };
      if (type) {
        event.type = type;
      }
      this.eventHandler.dispatchPropertyChangeEvent(event);
    }
  }
  // 调用draw之后，附加绘制的内容
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  public drawAfter(ctx) {}
  public getHover: Function = () => {};
  public setRGBA: Function = () => {};
  public showLabel: Function = () => false;
}
