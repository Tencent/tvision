import RotateTextRender from '../../render/rotateTextRender';
import TableRender from '../../render/TableRender';
import TRRenderItem from '../../render/trRenderItem';
import WrapperRotateRenderForBasicRender from '../../render/wrapperRotateTextRenderForBasicRender';
import { calculatePosition, validateRect, getPositionFromRect, isInRect } from '../../utils/drawUtil';
import {
  checkPoint,
  convertToNum,
  getByPath,
  getMin,
  getPow,
  getValueFromRange,
  getXYFromMouseEvent,
  isNum,
  isString,
  unionRect,
} from '../../utils/commonUtil';
import VisualMapBar from './visualMapBar';
import Rect from '../../interface/Rect';
import { ValueRange } from '../../interface/ValueRange';
import VisualMap from './visualMap';
import { FontProperty } from '../../utils/FontProperty';
/**
 * 处理visualmap事件
 */
export default class VisualMapForDrag extends VisualMap {
  public visualMapBar: VisualMapBar = new VisualMapBar();
  public tableRender: TableRender = new TableRender();
  public lowValueTextRender: RotateTextRender = new RotateTextRender();
  public hightValueTextRender: RotateTextRender = new RotateTextRender();
  public textRenderForMove: RotateTextRender = new RotateTextRender();
  public range: ValueRange;
  public showMovedTextRender = false;
  /**
   * VisualMap 标签的字体
   */
  private textFont: string;
  public constructor() {
    super();
    // mouseup方法绑定this
    this.handleMouseUp = this.handleMouseUp.bind(this);
    // mousedown方法绑定this
    this.handleMouseDown = this.handleMouseDown.bind(this);
    // mousemove方法绑定this
    this.handleMouseMove = this.handleMouseMove.bind(this);
    // mouseleave绑定this
    this.handleMouseLeave = this.handleMouseLeave.bind(this);
  }
  /**
   * 设置visualmap配置
   * @param visualMapParam
   */
  public setVisualMapParam(visualMapParam: any): void {
    super.setVisualMapParam(visualMapParam);
    const width = convertToNum(visualMapParam?.width);
    if (width > 0) {
      this.visualMapBar.setBarWidth(width);
    }
    const height = convertToNum(visualMapParam?.height);
    if (height > 0) {
      this.visualMapBar.setHeight(height);
    }
  }
  /**
   * 设置value范围
   * @param range
   */
  public setRange(range: ValueRange) {
    this.range = range;
  }
  /**
   * 获取文本字体
   * @returns
   */
  public getTextFont() {
    return this.textFont;
  }
  /**
   * 设置文本字体
   * @param font
   */
  public setTextFont(font: string) {
    this.textFont = font;
  }
  /**
   * value 改变时被调用
   * @param fun
   */
  public onChange(fun) {
    this.visualMapBar.onChange(fun);
  }
  /**
   * 获取包围矩形
   * @returns
   */
  public getRect() {
    const tableRect = this.tableRender.getRect();
    // 高位value 的包围矩形
    const heightValueRect = this.hightValueTextRender.getRect();
    // 低位value 的包围矩形
    const lowValueRect = this.lowValueTextRender.getRect();
    // 鼠标hover的value的包围矩形
    const movedValueRect = this.textRenderForMove.getRect();
    let rect = tableRect;
    if (validateRect(heightValueRect)) {
      // 合并高位value的包围矩形
      rect = unionRect(rect, heightValueRect);
    }
    if (validateRect(lowValueRect)) {
      // 合并低位value的包围矩形
      rect = unionRect(rect, lowValueRect);
    }
    if (validateRect(movedValueRect)) {
      // 合并动态value的包围矩形
      rect = unionRect(rect, movedValueRect);
    }
    return rect;
  }
  /**
   * 计算布局
   * @param topCanvasRect
   */
  public calculateLayout(topCanvasRect: Rect) {
    this.tableRender.clear();
    const textArr = getByPath(this.visualMapParam, ['text'], ['Hight', 'Low']);
    this.calculateTextFont();
    const textFont = this.getTextFont();
    const textColor = getByPath(this.visualMapParam, 'textStyle.color');

    const maxTextRender = new RotateTextRender(textArr[0], textFont, textColor);
    const minTextRender = new RotateTextRender(textArr[1], textFont, textColor);
    const wrapperText1 = new WrapperRotateRenderForBasicRender(maxTextRender);
    const wrapperText2 = new WrapperRotateRenderForBasicRender(minTextRender);
    // 高位value渲染对象单独一行
    const tr1 = new TRRenderItem(wrapperText1);
    // 低位value渲染对象单独一行
    const tr2 = new TRRenderItem(wrapperText2);
    // 中间的渐变矩形单独一行
    const tr3 = new TRRenderItem(this.visualMapBar);
    this.tableRender.add(tr1);
    this.tableRender.add(tr3);
    this.tableRender.add(tr2);
    this.tableRender.calculate();
    const rect = this.tableRender.getRect();

    const p = calculatePosition(topCanvasRect, rect, { horizontal: 'left', vertical: 'bottom' });
    // table布局的宽度
    this.tableRender.setWidth(rect.width);
    // 设置table布局的左上角
    this.tableRender.setPosition(p.x, p.y);
    // 计算table布局
    this.tableRender.calculateLayout();
    this.calculateValueTextRenders();
  }
  /**
   * 计算文本样式
   */
  public calculateTextFont() {
    // handle text style
    const textStyleParam = getByPath(this.visualMapParam, 'textStyle', {});
    const textFontProperty = new FontProperty();
    textFontProperty.setMap(textStyleParam);
    const textFontStr = textFontProperty.toString();
    this.setTextFont(textFontStr);
  }
  /**
   *获取有效数字
   * @param range
   * @param value
   * @returns
   */
  public getNumberFixedFromRange(range: ValueRange, value: number): number | string {
    let newValue: number = value;
    if (isNum(newValue) && range) {
      newValue = convertToNum(newValue);

      const minPow = isNum(range.min) ? getPow(range.min) : 0;
      const maxPow = isNum(range.max) ? getPow(range.max) : 0;
      const pow = getMin(minPow, maxPow);
      let result: any = newValue;
      if (pow < 0) {
        result = newValue.toFixed(Math.abs(pow));
      } else {
        result = Math.round(newValue);
      }
      return result;
    }
    return value;
  }
  /**
   * 计算value 文本的
   */
  public calculateValueTextRenders() {
    const { startBtn, endBtn } = this.visualMapBar;
    const startBtnRect = startBtn.getRect();
    const endBtnRect = endBtn.getRect();
    const startPercent = this.visualMapBar.getStartPercent();
    const endPercent = this.visualMapBar.getEndPercent();

    const textFont = this.getTextFont();
    const textColor = getByPath(this.visualMapParam, 'textStyle.color');

    const adjustValueTextRender = (textRender: RotateTextRender, range: ValueRange, percent: number, rect: Rect) => {
      const valuePos = validateRect(rect) && getPositionFromRect(rect, 'right', 'middle');
      const value = getValueFromRange(range, percent);
      const newValue = this.getNumberFixedFromRange(range, value);
      if (isString(textColor)) {
        textRender.setColor(textColor);
      }
      if (isString(textFont)) {
        textRender.setFont(textFont);
      }
      if (isNum(newValue)) {
        textRender.setText(`${newValue}`);
      }
      textRender.calculateSize();
      if (checkPoint(valuePos)) {
        textRender.setPosition(valuePos.x, valuePos.y, 'left', 'middle');
      }
    };

    adjustValueTextRender(this.hightValueTextRender, this.range, endPercent, endBtnRect);
    adjustValueTextRender(this.lowValueTextRender, this.range, startPercent, startBtnRect);
  }
  /**
   * 清空visualmap的矩形区域
   * @param ctx
   */
  public clearContextRect(ctx) {
    const rect = this.getRect();
    if (rect && ctx) {
      ctx.save();
      ctx.clearRect(rect.x, rect.y, rect.width, rect.height);
      ctx.restore();
    }
  }
  /**
   * 设置动态value的位置
   * @param x
   * @param y
   */
  public handleMoveRotateTextRender(x, y) {
    const percent = this.visualMapBar.getValueFromPos(x, y);
    if (isNum(percent)) {
      const barRect = this.visualMapBar.getBarRect();
      const { x: xPos } = getPositionFromRect(barRect, 'right') || {};
      const p = { x: xPos, y };
      const value = getValueFromRange(this.range, percent);
      const newValue = this.getNumberFixedFromRange(this.range, value);
      const textFont = this.getTextFont();
      const textColor = getByPath(this.visualMapParam, 'textStyle.color');
      if (isString(textColor)) {
        this.textRenderForMove.setColor(textColor);
      }
      if (isString(textFont)) {
        this.textRenderForMove.setFont(textFont);
      }
      if (isNum(newValue)) {
        this.textRenderForMove.setText(`${newValue}`);
      }
      this.textRenderForMove.calculateSize();
      if (checkPoint(p)) {
        this.textRenderForMove.setPosition(p.x, p.y, 'left', 'middle');
      }
    }
  }
  // 计算value对应的颜色
  calculateColor = (value) => {
    const max = getByPath(this.visualMapParam, ['max']);
    const min = getByPath(this.visualMapParam, ['min']);
    return this.visualMapBar?.calculateColor(value, { min, max });
  };
  /**
   * 绘制方法
   * @param ctx
   * @returns
   */
  public draw(ctx: CanvasRenderingContext2D) {
    if (!this.isVisible()) {
      return;
    }
    const rect = this.getRect();
    if (validateRect(rect)) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(rect.x, rect.y, rect.width, rect.height);
      ctx.clip();
      this.tableRender.draw(ctx);
      ctx.restore();
    }

    if (this.showMovedTextRender) {
      this.textRenderForMove.draw(ctx);
    } else {
      this.hightValueTextRender.draw(ctx);
      this.lowValueTextRender.draw(ctx);
    }
  }
  /**
   * 处理mouseup事件
   * @param event
   * @returns
   */
  public handleMouseUp(event) {
    if (!this.isVisible()) {
      return;
    }
    const { x, y } = getXYFromMouseEvent(event);
    this.visualMapBar.onMouseUp(x, y, null, event);
  }
  /**
   * 处理mousedown事件
   * @param event
   * @returns
   */
  public handleMouseDown(event) {
    if (!this.isVisible()) {
      return;
    }
    const { x, y } = getXYFromMouseEvent(event);
    return this.visualMapBar.onMouseDown(x, y, null, event);
  }
  /**
   * 处理mousemove事件
   * @param event
   * @returns
   */
  public handleMouseMove(event) {
    if (!this.isVisible()) {
      return;
    }
    const { x, y } = getXYFromMouseEvent(event);
    if (this.visualMapBar.selectedBtn === null && isInRect(this.visualMapBar.getBarRect(), x, y)) {
      this.showMovedTextRender = true;
      this.handleMoveRotateTextRender(x, y);
    } else if (this.showMovedTextRender) {
      this.showMovedTextRender = false;
    }
    this.visualMapBar.onMouseMove(x, y, null, event);
    this.visualMapBar.calculateBar();
    this.dirtyItself();
  }
  /**
   * 处理mouseleave事件
   * @param event
   * @returns
   */
  public handleMouseLeave(event) {
    if (!this.isVisible()) {
      return;
    }
    const { x, y } = getXYFromMouseEvent(event);
    if (this.showMovedTextRender && !isInRect(this.visualMapBar.getBarRect(), x, y)) {
      this.showMovedTextRender = false;
      this.dirtyItself();
    }
    this.visualMapBar.onMouseLeave(x, y, null, event);
  }
}
