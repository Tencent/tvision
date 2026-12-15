import { CHART_TITLE_MARGIN } from 'tvision-token';
import { convertToNum, isNum, checkSize } from '../utils/commonUtil';
import MultiRotateTextRender, { normalUserParam, filterMultiRotateTextRenderProps } from '../render/multiRotateTextRender';
import { HorizontalAlign, VerticalAlign } from '../utils/constant';
import BasicRenderItem from '../render/BasicRenderItem';
import Rect from '../interface/Rect';
import { getPaddingFromArray, setPaddingsIfNotEqual, validateRect } from '../utils/drawUtil';
import { Paddings } from '../interface/paddings';

/**
 * 图表的标题
 */
export default class TitleLocalElement extends BasicRenderItem {
  name = 'title';
  private titleConfig;
  private outerDOmConfig;
  private multiRotateRender: MultiRotateTextRender;
  public paddings: Paddings = {
    paddingBottom: CHART_TITLE_MARGIN,
    paddingTop: 2,
    paddingLeft: 0,
    paddingRight: 0,
  };
  /**
   * 是否允许被选中
   * @returns
   */
  public inHandleSelection() {
    return false;
  }
  /**
   * 初始化方法
   * @param titleConfig
   * @param param
   */
  public init(titleConfig, param) {
    this.titleConfig = titleConfig;
    this.outerDOmConfig = param;

    if (titleConfig?.show) {
      const multiConfig = [];
      const titleStr = titleConfig.text;
      const titleColor = titleConfig.textStyle?.color || '#000';
      const subTitleStr = titleConfig.subtext;
      const subTitleColor = titleConfig.subtextStyle?.color || '#000';
      if (titleConfig.paddings instanceof Array) {
        this.paddings = getPaddingFromArray(titleConfig.paddings);
      } else {
        this.paddings = setPaddingsIfNotEqual(this.paddings, titleConfig.paddings);
      }
      if (titleStr && (typeof titleStr === 'string' || typeof titleStr === 'number')) {
        multiConfig.push([
          {
            text: titleStr,
            textStyle: titleConfig.textStyle,
            color: titleColor,
          },
        ]);
      }
      if (subTitleStr && (typeof subTitleStr === 'string' || typeof subTitleStr === 'number')) {
        multiConfig.push([
          {
            text: subTitleStr,
            textStyle: titleConfig.subtextStyle,
            color: subTitleColor,
          },
        ]);
      }
      const textPropsArrays = filterMultiRotateTextRenderProps(normalUserParam(multiConfig));
      this.multiRotateRender = new MultiRotateTextRender(textPropsArrays as any);
      this.multiRotateRender.setPaddingByMap(this.paddings);
      this.multiRotateRender.calculateSize();
    }
  }
  /**
 * 获取脏矩形
 * @returns
 */
  public getDirtyRect() {
    return this.multiRotateRender?.getRect?.();
  }
  /**
 * 计算预设尺寸
 * @returns
 */
  public applySize() {
    const r = this.multiRotateRender?.getSize?.();
    if (checkSize(r)) {
      return { ...r, ...this.getLayoutConfig() };
    }
  }
  /**
 * 绘制方法
 * @param ctx
 * @returns
 */
  public draw(ctx) {
    if (!this.multiRotateRender) {
      return;
    }
    this.multiRotateRender?.draw?.(ctx);
  }
  /**
   * 销毁方法
   */
  public destroy() {
    super.destroy();
  }
  /**
 * 计算布局
 * @param rect
 */
  calculateLayout(rect) {
    super.calculateLayout(rect);
    this.calculatePosition(this.titleConfig, this.outerDOmConfig, rect);
  }
  /**
 * 计算位置
 * @param titleConfig
 * @param param
 * @param rect
 * @returns
 */
  private calculatePosition(titleConfig, param, rect: Rect = undefined) {
    if (!this.multiRotateRender) {
      return;
    }
    const { chartSize } = param;
    let rangeRect = { x: 0, y: 0, width: chartSize.width, height: chartSize.height };
    if (validateRect(rect)) {
      rangeRect = rect;
    }
    const { top, left, right, bottom, x, y } = titleConfig;
    const drawPoint = {
      x: rangeRect.x,
      y: rangeRect.y,
    };
    let horizontal = HorizontalAlign.LEFT;
    let vertical = VerticalAlign.TOP;
    if (isNum(left)) {
      drawPoint.x = rangeRect.x + convertToNum(left, 0);
      horizontal = HorizontalAlign.LEFT;
    }
    if (isNum(right)) {
      drawPoint.x = convertToNum(rangeRect.x + rangeRect.width - convertToNum(right, 0), 0);
      horizontal = HorizontalAlign.RIGHT;
    }
    if (isNum(top)) {
      drawPoint.y = rangeRect.y + convertToNum(top, 0);
      vertical = VerticalAlign.TOP;
    }
    if (isNum(bottom)) {
      drawPoint.y =  convertToNum(rangeRect.y + rangeRect.height - convertToNum(bottom, 0), 0);
      vertical = VerticalAlign.BOTTOM;
    }
    if (isNum(x)) {
      drawPoint.x = rangeRect.x + convertToNum(x, 0);
      horizontal = HorizontalAlign.LEFT;
    }
    if (isNum(y)) {
      drawPoint.y = rangeRect.y + convertToNum(y, 0);
      vertical = VerticalAlign.TOP;
    }
    if (x === 'center') {
      // 高优先级
      drawPoint.x = rangeRect.x + convertToNum(rangeRect.width / 2, 0);
      horizontal = HorizontalAlign.CENTER;
    }
    if (y === 'center') {
      // 高优先级
      drawPoint.y = rangeRect.y + convertToNum(rangeRect.height / 2, 0);
      vertical = VerticalAlign.MIDDLE;
    }
    this.multiRotateRender.setPosition(drawPoint.x, drawPoint.y, horizontal, vertical);
  }
}
