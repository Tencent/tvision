import Pipeline from '../../interface/pipeline';
import {
  isNum,
  isPercent,
  get,
  checkPoint,
  getByPath,
  getRectCenter,
  quicklyFindInArray,
  quicklyForEach,
  cloneArray,
  compareObjByKeys,
  checkSize,

} from '../../utils/commonUtil';
import { getTextSize, drawText, drawLines, validateRect } from '../../utils/drawUtil';
import { pointMultiplyMatrix, getTranslateMatrix } from '../../utils/matrixUtil';
import EventHandler from '../../event/EventHandler';
import { ChartPie } from './chartPie';
import { ElementUI } from '../../interface/elementUI';
import { ChartCore } from '../../chart-core';
import { calculateTextPosition, Id2TextRenderObjectItem, normalAngle } from './chartPieCommon';
import { GroupingAndAdjustOuterRect, LineJoinTextRender } from './chartPieGroupExtends';
import MultiRotateTextRender, { filterMultiRotateTextRenderProps, normalUserParam } from '../../render/multiRotateTextRender';
import Rect from '../../interface/Rect';
import { HorizontalAlign, VerticalAlign } from '../../utils/constant';

const JOIN_LINE_LENGTH = 10;

export default class ChartPieGroup extends Pipeline implements ElementUI {
  // 中心的x值
  public centerX = 0;
  // 中心dey值
  public centerY = 0;
  // 中心参数
  public centerParam;
  // 内半径
  public radiusInner;
  // 外半径
  public radiusOuter;
  public eventHandler;
  public optionManager;
  // label的位置
  public labelPosition;
  // label的尺寸
  public labelFontSize;
  public pipeEventHandler;
  // 总数
  public total = 0;
  // chart的实例
  public chartIns: ChartCore;
  public setLabel: String;
  // label参数
  public labelParam;
  // hover的子元素
  public hoverList: Array<String>;
  // hover时的label 的格式方法
  public hoverFormatterIns;
  public normalFormatter;
  // 中间的label渲染单元
  public centerLabelRender: MultiRotateTextRender;
  // 开始角度
  public startAngle = -Math.PI / 2;
  // label渲染单元map
  public textRenderArray: Array<Id2TextRenderObjectItem> = [];
  // label的渲染单元
  public labelRenders: any = [];
  // 是否需要重新布局
  public needGroupingAndAdjust = true;
  // 半径的增量
  public radiusAdded = 20;
  // label在内或外部
  public labelLayout = 'inner';
  // 文本连线
  public labelLines: any = [];
  // label是否展示
  public labelShow = true;
  public centrifugalLength = 2;
  public labelLineStyle = {
    // 是否可见
    show: true,
    // 线的样式
    lineStyle: {
      // 线的颜色
      color: '#000000',
      // 线宽
      lineWidth: 1,
    },
  };
  public itemStyle;
  public roseType;
  public maxValue = 0;
  public enabled = true;
  public constructor(eventHandler, chart) {
    super();
    this.eventHandler = eventHandler;
    this.pipeEventHandler = new EventHandler();
    this.pipeEventHandler.registerListener('propertyChange', this.onPiePropertyChangeListener, this);
    this.chartIns = chart;
    this.hoverList = [];
  }
  // public setWidth(width, notFire = false) {
  //   const w = parseFloat(width);
  //   if (w != this.gWidth) {
  //     this.gWidth = w;
  //     if (!notFire) {
  //       this.eventHandler.dispatchPropertyChangeEvent({ type: 'width', source: this });
  //     }
  //   }
  // }
  // public setHeight(height, notFire = false) {
  //   const h = parseFloat(height);
  //   if (h != this.gHeight) {
  //     this.gHeight = h;
  //     if (!notFire) {
  //       this.eventHandler.dispatchPropertyChangeEvent({ type: 'height', source: this });
  //     }
  //   }
  // }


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

  public setCentrifugalLength(length, notFire = false) {
    if (isNum(length)) {
      this.centrifugalLength = length;
      if (!notFire) {
        this.eventHandler.dispatchPropertyChangeEvent({ type: 'centrifugalLength', source: this });
      }
    }
  }
  public getCentrifugalLength() {
    return this.centrifugalLength;
  }
  /**
   * 设置是否展示label
   * @param flag
   */
  public setLabelShow(flag) {
    this.labelShow = flag;
  }
  /**
   * 设置label连线的配置
   * @param labelLine
   */
  public setLabelLineStyle(labelLine) {
    this.labelLineStyle = labelLine;
  }
  /**
   * 获取label连线的配置
   * @returns
   */
  public getLabelLine() {
    return this.labelLineStyle;
  }
  /**
   * 设置chart实例
   * @param chart
   */
  public setChart(chart: ChartCore) {
    this.chartIns = chart;
  }
  /**
   * 高亮
   * @param isHide
   */
  public highlight(isHide) {
    this.visible = isHide;
  }
  /**
   * 设置item的配置
   * @param itemStyle
   */
  public setItemStyle(itemStyle) {
    this.itemStyle = itemStyle;
  }
  /**
   * 获取item配置
   * @returns
   */
  public getItemStyle() {
    return this.itemStyle;
  }
  /**
   * 设置中心x坐标
   * @param centerX
   * @param notFire
   */
  public setCenterX(centerX, notFire = false) {
    if (this.centerX !== centerX) {
      this.centerX = this.validate(centerX);
      const offsetX = this.convert(this.rect.width, this.centerX);
      const offsetY = this.convert(this.rect.height, this.centerY);
      const x = this.rect.x + offsetX;
      const y = this.rect.y + offsetY;
      if (!notFire) {
        this.eventHandler.dispatchPropertyChangeEvent({ type: 'x', source: this });
      }
      const translate = getTranslateMatrix(x, y);
      this.setMatrix(translate);
    }
  }
  /**
   * 设置中心y坐标
   * @param centerY
   * @param notFire
   */
  public setCenterY(centerY, notFire = false) {
    if (this.centerY !== centerY) {
      this.centerY = this.validate(centerY);
      const offsetX = this.convert(this.rect.width, this.centerX);
      const offsetY = this.convert(this.rect.height, this.centerY);
      const x = this.rect.x + offsetX;
      const y = this.rect.y + offsetY;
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
   * 设置label在内或在外
   * @param layout
   */
  public setLabelLayout(layout) {
    this.labelLayout = layout;
  }
  public getLabelLayout() {
    return this.labelLayout;
  }
  public getFloatFromPercentString(str) {
    return parseFloat(str);
  }
  /**
   * value是否有效
   * @param something
   * @returns
   */
  public validate(something) {
    if (something === 'number' || isPercent(something)) {
      return something;
    }
    if (isNum(something)) {
      return parseFloat(something);
    }
  }
  /**
   * 百分比转成像素
   * @param all
   * @param percent
   * @returns
   */
  public convert(all, percent) {
    if (typeof percent === 'number') {
      return percent;
    }
    if (typeof percent === 'string') {
      return (all * parseFloat(percent)) / 100;
    }
    return percent;
  }

  /**
 * 绘制方法
 * @param ctx
 */
  public draw(ctx) {
    if (!validateRect(this.rect)) {
      return;
    }
    const x = this.rect.x + this.convert(this.rect.width, this.centerX);
    const y = this.rect.y + this.convert(this.rect.height, this.centerY);
    const all = Math.min(this.rect.width, this.rect.height) / 2;
    const radiusInner = this.convert(all, this.radiusInner);
    const radiusOuter = this.convert(all, this.radiusOuter);
    let startAngle = this.startAngle;
    const children = this.getChildren();

    quicklyForEach(this.textRenderArray, (ele) => {
      const item = ele;
      item.visible = false;
    });

    quicklyForEach(this.textRenderArray, (item: Id2TextRenderObjectItem) => {
      const textItem = item;
      const pieItem = textItem.pie;
      if (pieItem?.isVisible?.()) {
        if (textItem) {
          textItem.angles.center = startAngle + pieItem.getAngle() / 2;
          textItem.visible = true;
        }

        pieItem.setStartAngle(startAngle);
        // pieItem.draw(ctx, x, y, radiusInner, radiusOuter, this);
        if (pieItem.isAnimation()) {
          startAngle += pieItem.getAngleForDraw();
        } else {
          startAngle += pieItem.getAngle();
        }
      }
    });

    if (this.needGroupingAndAdjust && this.labelLayout == 'outer') {
      const arr: Array<Id2TextRenderObjectItem> = cloneArray(this.textRenderArray);
      const tempRadius = radiusOuter + this.radiusAdded + JOIN_LINE_LENGTH;
      calculateTextPosition(arr, x, y, tempRadius);
      GroupingAndAdjustOuterRect(arr, x, y, tempRadius, this.rect);
    }


    this.drawRose(ctx, x, y, children as Array<ChartPie>, radiusInner, radiusOuter);
    this.labelLines = [];
    const showLabelLine = get(this.labelLineStyle, 'normal.show', true) ?? get(this.labelLineStyle, 'show', true);
    if (this.labelLayout == 'outer' && showLabelLine) {
      this.buildLabelLines();
      const lineStyle = get(this.labelLineStyle, 'normal.lineStyle', undefined) || get(this.labelLineStyle, 'lineStyle', {});
      const color = get(lineStyle, 'color', '#000000');
      const lineWidth = get(lineStyle, 'width', '1');
      for (let i = 0; i < this.labelLines.length; i++) {
        const line: any = this.labelLines[i];
        const errorPoint = quicklyFindInArray(line, (p) => {
          if (!checkPoint(p)) {
            return true;
          }
        });
        if (!errorPoint && line.length > 1) {
          drawLines(ctx, line, color, lineWidth);
        }
      }
    }
    this.drawPieLabel(ctx);
  }
  /**
 * 绘制玫瑰图
 * @param ctx
 * @param x
 * @param y
 * @param children
 * @param radiusInner
 * @param radiusOuter
 */
  private drawRose(ctx, x, y, children: ChartPie[], radiusInner, radiusOuter) {
    const borderColor = getByPath(this.itemStyle, ['borderColor']);
    const borderWidth = getByPath(this.itemStyle, ['borderWidth']);
    const borderRadius = get(this.itemStyle, 'borderRadius');
    for (let i = 0; i < children.length; i++) {
      const pieItem = children[i];
      if (pieItem?.isVisible?.()) {
        // 根据roseType是否玫瑰图区分画圆弧时的半径
        switch (this.roseType) {
          case 'radius': {
            const outer = pieItem.getNowRadiusOuter();
            pieItem.draw(ctx, x, y, radiusInner, outer, this, borderWidth, borderColor, borderRadius);
            break;
          }
          case 'area': {
            const outer = pieItem.getNowRadiusOuter();
            pieItem.draw(ctx, x, y, radiusInner, outer, this, borderWidth, borderColor, borderRadius);
            break;
          }
          default: {
            pieItem.draw(ctx, x, y, radiusInner, radiusOuter, this, borderWidth, borderColor, borderRadius);
            break;
          }
        }
      }
    }
  }

  /**
   * 绘制label
   * @param ctx
   * @returns
   */
  private drawPieLabel(ctx) {
    if (!this.enabled) {
      return;
    }
    if (this.labelShow) {
      this.drawCenterLabel(ctx, this.labelParam);
      if (this.labelLayout == 'outer') {
        quicklyFindInArray(this.textRenderArray, (item: Id2TextRenderObjectItem) => {
          if (item.visible) {
            const hasFormat = typeof this.hoverFormatterIns === 'function';
            let formatObj;
            const id = item.pie.getId();
            if (hasFormat && item.pie && this.hoverList.indexOf(id) >= 0) {
              const param = this.getFormatPieParam(item.pie);
              formatObj = this.hoverFormatterIns(param);
            }
            if (this.hoverList.indexOf(id) >= 0 && formatObj) {
              // const font = mergeStyle(formatObj.font || DEFAULT_FONT_FAMILY, formatObj.textStyle);
              // const newText = formatObj.text;
              const render = new LineJoinTextRender(filterMultiRotateTextRenderProps(normalUserParam(formatObj)));
              const rectCenter = getRectCenter(item.rect);
              let pos;
              let textAlign;
              if (item.horizontal === 'left') {
                pos = {
                  x: item.rect.x + item.rect.width,
                  y: rectCenter.y,
                };
                textAlign = 'right';
              } else {
                pos = {
                  x: item.rect.x,
                  y: rectCenter.y,
                };
                textAlign = 'left';
              }
              render.calculateSize();
              render.setPosition(pos.x, pos.y, textAlign, 'middle');
              render.draw(ctx);
            } else {
              item.render.draw(ctx);
            }
          }
        });
      }
    }
  }
  /**
   * 设置label配置
   * @param labelParam
   */
  public setLabelParam(labelParam) {
    this.labelParam = labelParam;
  }
  /**
   * 绘制中心的label
   * @param ctx
   * @param labelParam
   * @returns
   */
  public drawCenterLabel(ctx, labelParam) {
    if (!this.isVisible() || this.labelLayout !== 'inner') {
      return;
    }
    const position = this.labelPosition || 'center';
    const pos = { x: this.rect.x, y: this.rect.y };
    if (position === 'center') {
      // 对齐 v2 f2284f97「饼图label支持居中展示」：中心 label 要落在饼图的实际圆心上，
      // 圆心由 series.center 决定（draw / getRect 都是 rect.x + convert(width, centerX)），
      // 不能固定按 50% 取矩形几何中心，否则 center 非 ['50%','50%'] 时 label 与饼图错位。
      // 与 v2 原文的差异：master 的 centerX/centerY 初值是 0（v2 是 undefined），0 在此
      // 等价于「未设置」，所以沿用 v2 的 || 兜底即可，未配置 center 时仍落在 50% 处。
      pos.x = this.rect.x + this.convert(this.rect.width, this.centerX || '50%');
      pos.y = this.rect.y + this.convert(this.rect.height, this.centerY || '50%');
    }

    if (labelParam && this.hoverList.length > 0 && typeof this.hoverFormatterIns === 'function') {
      const array = this.hoverFormatterIns(labelParam);
      if (array instanceof Array) {
        const multiObj = filterMultiRotateTextRenderProps(normalUserParam(array));
        this.centerLabelRender = new MultiRotateTextRender(multiObj as any);
        this.centerLabelRender.setPosition(pos.x, pos.y, HorizontalAlign.CENTER, VerticalAlign.MIDDLE);
        this.centerLabelRender.draw(ctx);
      }
      return;
    }
    if (typeof this.normalFormatter === 'function') {
      const labelParam = this.buildAllLabelParams();
      const array = this.normalFormatter(labelParam);
      if (array instanceof Array) {
        const multiObj = filterMultiRotateTextRenderProps(normalUserParam(array));
        this.centerLabelRender = new MultiRotateTextRender(multiObj as any);
        this.centerLabelRender.setPosition(pos.x, pos.y, HorizontalAlign.CENTER, VerticalAlign.MIDDLE);
        this.centerLabelRender.draw(ctx);
      }
      return;
    }
    if (labelParam) {
      const labelFont = `${this.labelFontSize}px `;
      if (!labelParam || !labelParam.name) {
        return;
      }
      const str = labelParam.name;
      const f = ctx.font;
      const font = f.replace(/\d+px\s/g, labelFont);
      const size = getTextSize(str, font);
      const x = pos.x - size.width / 2;
      const y = pos.y - size.height / 2;
      const { color } = labelParam;
      drawText(ctx, str, x, y, color, font);
    }
  }
  /**
   * 设置label的位置
   * @param position
   */
  public setLabelPosition(position) {
    this.labelPosition = position;
  }
  /**
   * 设置label的字体大小
   * @param fontSize
   */
  public setLabelFontSize(fontSize) {
    this.labelFontSize = fontSize;
  }
  /**
   * 获取矩形区域
   * @returns
   */
  public getRect() {
    if (!validateRect(this.rect)) {
      return;
    }
    const x = this.rect.x + this.convert(this.rect.width, this.centerX);
    const y = this.rect.y + this.convert(this.rect.height, this.centerY);
    const all = Math.min(this.rect.width, this.rect.height) / 2;
    const radiusOuter = this.convert(all, this.radiusOuter);
    return { x: x - radiusOuter, y: y - radiusOuter, width: radiusOuter * 2, height: radiusOuter * 2 };
  }
  public onPiePropertyChangeListener(param) {
    if (param.source instanceof ChartPie || param.source instanceof ChartPieGroup) {
      this.eventHandler.dispatchPropertyChangeEvent({ type: 'animation', source: this });
      if (param.source instanceof ChartPie && param.type === 'needCalculateAngle') {
        this.calculateItemAngle();
      } else if (param.source instanceof ChartPie && param.type === 'visible') {
        const id = param.source.getId();
        const visible = param.source.isVisible();
        if (id) {
          quicklyFindInArray(this.textRenderArray, (ele: Id2TextRenderObjectItem) => {
            const item  = ele;
            if (item?.pie?.getId() === id) {
              item.visible = visible;
              return true;
            }
          });
        }
      }
    }
  }
  /**
   * 增加子元素
   * @param array
   */
  public addChildren(array: Array<ChartPie>) {
    array.forEach((pieItem) => {
      this.children.insert(pieItem);
      pieItem.setParent(this);
      pieItem.setPieEventHandler(this.pipeEventHandler);
    });
    this.calculateItemAngle();
  }
  /**
   * 通过name移除子元素
   * @param name
   */
  public removeByName(name) {
    const children = this.getChildren();
    for (let i = children.length - 1; i >= 0; i--) {
      const item = children[i];
      if (item.name === name) {
        this.removes([item] as Array<ChartPie>);
      }
    }
  }
  /**
   * 移除子元素
   * @param array
   */
  public removes(array: Array<ChartPie>) {
    if (array) {
      while (array.length > 0) {
        const pieItem = array.pop();
        if (pieItem) {
          this.children.remove(pieItem);
          pieItem.destroy();
        }
      }
      this.calculateItemAngle();
    }
  }

  /**
   * 计算元素的角度
   */
  public calculateItemAngle() {
    this.total = 0;
    let angle = 0;
    let visibleItemLen = 0;
    const children = this.getChildren();
    children.forEach((pieItem: ChartPie) => {
      // 如果花瓣为展示，就加入计算总数
      if (pieItem.isVisible() && !pieItem.isWillInvisible()) {
        visibleItemLen += 1;
        this.total += pieItem.getValue();
        // 计算最大值
        this.maxValue = Math.max(pieItem.getValue(), this.maxValue);
      }
    });
    children.forEach((pieItem: ChartPie) => {
      // 如果花瓣为展示，就计算百分比
      if (pieItem.isVisible() && !pieItem.isWillInvisible()) {
        pieItem.setPercent(this.total === 0 ? 0 : pieItem.getValue() / this.total);
        if (this.roseType === 'area') {
          angle = (Math.PI * 2) / visibleItemLen;
        } else {
          if (this.total !== 0) {
            angle = (pieItem.getValue() * Math.PI * 2) / this.total;
          } else {
            angle = Math.PI * 2;
          }
        }
        pieItem.setAngle(angle, true);
      } else {
        pieItem.setPercent(0);
      }
    });
  }
  /**
 * 销毁方法
 */
  public destroy() {
    const children = this.getChildren();
    children.forEach((pieItem: ChartPie) => {
      if (pieItem?.destroy) {
        pieItem.destroy();
      }
    });
  }

  private getIntersectPies(x, y): Array<ChartPie> {
    if (!checkSize(this.rect)) {
      return [];
    }
    const originPoint = pointMultiplyMatrix({ x, y }, this.inverseMatrix);
    if (!checkPoint(originPoint)) {
      return [];
    }
    const distance = Math.sqrt(originPoint.x * originPoint.x + originPoint.y * originPoint.y);
    const all = Math.min(this.rect.width, this.rect.height) / 2;
    const radiusInner = this.convert(all, this.radiusInner);
    const children = this.getChildren() as ChartPie[];
    const tempList: Array<ChartPie> = [];
    let startAngle = this.startAngle;
    for (let i = 0; i < children.length; i++) {
      const child: ChartPie = children[i];
      const radiusOuterOfChild = child.getNowRadiusOuter();
      child.setStartAngle(startAngle);
      startAngle += child.getAngle();
      if (
        (radiusInner == null && distance < radiusOuterOfChild)
      || (distance > radiusInner && distance < radiusOuterOfChild)
      ) {
        if (child.isInSector(originPoint.x, originPoint.y)) {
          if (child instanceof ChartPie) {
            tempList.push(child);
          }
          break;
        }
      }
    }
    return tempList;
  }

  public handSelected(x, y, callback) {
    const pies = this.getIntersectPies(x, y);
    const waitUnselect = [];
    const children = this.getChildren();
    let hasChange = false;
    quicklyForEach(children, (pie: ChartPie) => {
      if (pies.indexOf(pie) < 0) {
        waitUnselect.push(pie);
      }
    });

    quicklyForEach(waitUnselect, (pie: ChartPie) => {
      if (pie?.isSelected()) {
        // pie.setSelected(false);
        hasChange = true;
      }
    });
    quicklyForEach(pies, (pie: ChartPie) => {
      if (!pie?.isSelected()) {
        // pie.setSelected(true);
        hasChange = true;
      }
    });
    if (hasChange) {
      callback?.(pies);
    }
  }

  /**
 * 处理hover
 * @param x
 * @param y
 * @returns
 */
  public handleHover(x, y) {
    // if (!checkSize(this.rect)) {
    //   return false;
    // }
    // const originPoint = pointMultiplyMatrix({ x, y }, this.inverseMatrix);
    // const distance = Math.sqrt(originPoint.x * originPoint.x + originPoint.y * originPoint.y);
    // const all = Math.min(this.rect.width, this.rect.height) / 2;
    // const radiusInner = this.convert(all, this.radiusInner);
    // const children = this.getChildren() as ChartPie[];
    // const tempList: Array<String> = [];
    // const waitLeave = this.hoverList.concat();
    // const waitHover: Array<String> = [];
    // let startAngle = this.startAngle;
    // for (let i = 0; i < children.length; i++) {
    //   const child: ChartPie = children[i];
    //   const radiusOuterOfChild = child.getNowRadiusOuter();
    //   child.setStartAngle(startAngle);
    //   startAngle += child.getAngle();
    //   if (
    //     (radiusInner == null && distance < radiusOuterOfChild)
    //     || (distance > radiusInner && distance < radiusOuterOfChild)
    //   ) {
    //     if (child.isInSector(originPoint.x, originPoint.y)) {
    //       tempList.push(child.getId());
    //       break;
    //     }
    //   }
    // }

    const waitHover: Array<String> = [];
    const waitLeave = this.hoverList.concat();
    const pies = this.getIntersectPies(x, y);
    const tempList = pies.map(item => item.getId());
    tempList.forEach((id) => {
      const index = waitLeave.indexOf(id);
      if (index < 0) {
        waitHover.push(id);
      } else {
        waitLeave.splice(index, 1);
      }
    });

    waitLeave.forEach((id) => {
      const chartPie = this.getChildById(id);
      if (chartPie) {
        chartPie.onLeave();
      }
    });

    waitHover.forEach((id) => {
      const chartPie = this.getChildById(id);
      if (chartPie) {
        chartPie.onEnter();
      }
    });
    if (this.hoverList.length > 0 && tempList.length == 0) {
      this.onLeave();
    } else if (this.hoverList.length == 0 && tempList.length > 0) {
      this.onEnter();
    }

    this.hoverList = tempList;
    return false;
  }
  /**
 * 获取hover的数据
 * @param x
 * @param y
 * @param datas
 * @returns
 */
  public getHover = (x, y, datas) => {
    if (!this.enabled) {
      return null;
    }
    let info;
    this.handleHover(x, y);
    const tmpList: any = [];
    const data: any = { items: [] };
    let all = 0;
    const children = this.getChildren();
    children.forEach((child) => {
      if (child instanceof ChartPie && child.isVisible()) {
        tmpList.push(child);
        all += child.getValue();
      }
    });

    const last = tmpList.pop();
    let value = 0;
    // 仅在总值非零时，由最后一个扇区补足舍入差额。
    if (last && all !== 0) {
      const count = tmpList.reduce((sum, item) => sum + Math.round((item.getValue() / all) * 10000), 0);
      value = (10000 - count) / 100;
    }

    this.hoverList.forEach((id) => {
      const pie = this.getChildById(id);
      if (pie) {
        info = pie.buildTooltipInfo();
        if (pie === last && info) {
          info.percent = value;
        }
        if (info) {
          this.setLabelParam(info);
          data.items.push(info);
        }
        return;
      }
    });
    if (data.items.length > 0) {
      datas.push(data);
    }
    return this.hoverList.length > 0;
  };
  public onLeave() {
    this.setLabelParam(null);
  }
  public onEnter() { }
  public getChildById(id) {
    let child: ChartPie = null;
    const children = this.getChildren();
    children.forEach((pie: ChartPie) => {
      if (pie.getId() === id) {
        child = pie;
        return;
      }
    });
    return child;
  }
  public setNormalFormatter(normalFormatter) {
    this.normalFormatter = normalFormatter;
  }
  public setHoverFormatter(hoverFormatter) {
    this.hoverFormatterIns = hoverFormatter;
  }
  /**
   * 获取总数label的配置
   * @returns
   */
  public buildAllLabelParams() {
    const all: any = [];
    let total = 0;
    const params: any = {};
    const children = this.getChildren();
    if (children) {
      children.forEach((child: ChartPie) => {
        const labelParam: any = child.buildTooltipInfo();
        labelParam.visible = child.isVisible();
        total += labelParam.value;
        all.push(labelParam);
      });
      params.all = all;
      params.total = total;
      params.seriesName = this.getSeriesName();
      return params;
    }
  }
  /**
   * 是否可见
   * @returns
   */
  public isVisible() {
    const children = this.getChildren();
    if (children == null || children.length < 0) {
      return false;
    }
    let visible = false;
    children.forEach((child) => {
      if (child?.isVisible?.()) {
        visible = true;
        return;
      }
    });
    return visible;
  }

  private getFormatPieParam(pie) {
    const text = pie.getName();
    const color = pie.getColor() || '#000000';
    const value = pie.getValue();
    const percentValue = Math.round(((pie.getAngle() * 0.5) / Math.PI) * 10000) / 100;
    return {
      seriesName: text,
      name: pie.getSeriesName(),
      color,
      value,
      percentValue,
      percent: percentValue,
      data: pie.getData(),
    };
  }

  /**
   * 创建label
   */
  public buildLabels() {
    this.labelRenders = [];
    // fix me
    this.textRenderArray = [];
    const children = this.getChildren();
    children.forEach((pie: ChartPie) => {
      const param = this.getFormatPieParam(pie);
      // normalFormatter 可能被业务下发为非函数值（如 {}），此时不能当函数调用，
      // 否则会抛出 "xxx.call is not a function"（对齐 drawCenterLabel 的类型守卫）
      let array = typeof this.normalFormatter === 'function' ? this.normalFormatter(param) : undefined;
      // if (!(array instanceof Array)) {
      //   array = [array];
      // }
      // const obj = array?.[0] || {};
      // const font = mergeStyle(obj.font || DEFAULT_FONT_FAMILY, obj.textStyle);
      // const newText = obj.text || param.seriesName;
      array = filterMultiRotateTextRenderProps(normalUserParam(array));
      const render = new LineJoinTextRender(array);
      const angle = pie.getStartAngle() + pie.getAngle() / 2;
      const visible = pie.isVisible();
      const radiusOuter = pie.getNowRadiusOuter();
      const centerAngle = normalAngle(angle);
      const ele: Id2TextRenderObjectItem = {
        pie,
        angles: { center: centerAngle },
        render,
        visible,
        // text: newText,
        radiusOuter,
      };
      // this.id2TextRenderObject[id] =  ele;
      this.textRenderArray.push(ele);
    });
  }
  /**
   * 创建label连线
   * @returns
   */
  public buildLabelLines() {
    if (!this.enabled) {
      return;
    }
    if (this.textRenderArray) {
      const x = this.rect.x + this.convert(this.rect.width, this.centerX);
      const y = this.rect.y + this.convert(this.rect.height, this.centerY);
      quicklyForEach(this.textRenderArray, (item: Id2TextRenderObjectItem) => {
        if (!item || item.visible != true) {
          return;
        }
        const { angles } = item;
        if (isNum(angles?.center) && item.render instanceof LineJoinTextRender) {
          const notEmpty = item.render?.hasContent?.();
          if (notEmpty) {
            const r1 = item.radiusOuter;
            const start = {
              x: r1 * Math.cos(angles.center) + x,
              y: r1 * Math.sin(angles.center) + y,
            };
            const r2 = r1 + JOIN_LINE_LENGTH;
            const connect = {
              x: r2 * Math.cos(angles.center) + x,
              y: r2 * Math.sin(angles.center) + y,
            };
            const points = item.render.getJoinPoints();
            this.labelLines.push([start, connect, ...points]);
          }
        }
      });
    }
  }

  /**
   * 是否展示成南丁格尔图，通过半径区分数据大小
   * @param roseType 'radius'或者 'area'
   * 'radius' 扇区圆心角展现数据的百分比，半径展现数据的大小。
   * 'area' 所有扇区圆心角相同，仅通过半径展现数据大小。
   */
  public setRoseType(roseType: 'radius' | 'area') {
    this.roseType = roseType;
  }
}
