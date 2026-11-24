import PrimitivePoint from '../interface/PrimitivePoint';
import Rect from '../interface/Rect';
import { getByPath, isFun, isNoneValue } from '../utils/commonUtil';
import { BACKGROUND_COLOR_STR, COLOR_STR, ELLIPSIS_STR, FONT_SIZE_STR, HorizontalAlign, IS_FLEX_STR, LINE_HEIGHT_STR, MAX_WIDTH_STR, NOWRAP_STR, TEXT_ALIGN_STR, TEXT_BASELINE_STR, TEXT_OVERFLOW_STR, WHITE_SPACE_STR } from '../utils/constant';
import { calculatePosition, isInRect, rectMinusPaddings, validateRect } from '../utils/drawUtil';
import { FontProperty } from '../utils/FontProperty';
import { mergerPadding, queryTargetStyle } from '../utils/styleMergeUtil';
import BasicRenderItem from './BasicRenderItem';
import MultiRotateTextRender from './multiRotateTextRender';
import RotateTextRender from './rotateTextRender';

/**
 * 把RotateTextRender、MultiRotateTextRender包装成BasicRenderItem类
 */
export default class WrapperRotateRenderForBasicRender extends BasicRenderItem {
  public rotateRender: RotateTextRender | MultiRotateTextRender;
  public lastStyle;
  public constructor(render: RotateTextRender| MultiRotateTextRender) {
    super();
    this.rotateRender = render;
  }

  public calculateLayout(rect: Rect) {
    const parent = this.getParent();
    this.x = rect.x;
    this.y = rect.y;
    const nowStyle = queryTargetStyle(this);
    const whiteSpace = getByPath(nowStyle, [WHITE_SPACE_STR]);
    const textOverflow = getByPath(nowStyle, [TEXT_OVERFLOW_STR]);
    const isLimitWidth = whiteSpace === NOWRAP_STR && textOverflow === ELLIPSIS_STR;
    const size = this.getSize(isLimitWidth ? rect.width : undefined);
    const r = { x: rect.x, y: rect.y, width: size.width, height: size.height };
    if (parent?.getProps?.([IS_FLEX_STR])) {
      r.width = rect.width;
      r.height = rect.height;
    }

    const computeHorizontal = (textAlign: string, defaultAlign): HorizontalAlign => {
      if (textAlign === 'center') {
        return HorizontalAlign.CENTER;
      }
      if (textAlign === 'left') {
        return HorizontalAlign.LEFT;
      }
      if (textAlign === 'right') {
        return HorizontalAlign.RIGHT;
      }
      return defaultAlign;
    };

    const paddingMap = mergerPadding(nowStyle);
    const newRect = rectMinusPaddings(r, paddingMap);
    const pos = calculatePosition(
      newRect,
      this.rotateRender.getRect(),
      {
        horizontal: computeHorizontal(nowStyle?.textAlign, this.horizontalAlign),
        vertical: this.verticalAlign,
      },
      {
        horizontal: computeHorizontal(nowStyle?.textAlign, this.horizontalAlign),
        vertical: this.verticalAlign,
      },
    );
    this.rotateRender.setPosition(pos.x, pos.y, 'left', 'top');
    this.setRect(r);
  }


  public applySize(): any {
    return this.getSize();
  }

  public getSize(maxSize?: number) {
    const nowStyle = queryTargetStyle(this);
    const oldRender = this.rotateRender as RotateTextRender;
    if (this.lastStyle !== nowStyle || maxSize !== oldRender?.maxWidth) {
      const fontColor = getByPath(nowStyle, [COLOR_STR], oldRender?.color);
      const fontProps = new FontProperty();
      fontProps.setMap(nowStyle);
      let fontString = fontProps.toString();
      // computed style 无 fontSize 时保留 axisLabel 等已设置的字体（含 fontSize）
      if (isNoneValue(getByPath(nowStyle, [FONT_SIZE_STR])) && oldRender?.font) {
        fontString = oldRender.font;
      }
      const bgColor = getByPath(nowStyle, [BACKGROUND_COLOR_STR], oldRender?.backgroundColor);
      const maxWidth = getByPath(nowStyle, [MAX_WIDTH_STR], maxSize || oldRender?.maxWidth);
      const textAlign = getByPath(nowStyle, [TEXT_ALIGN_STR], oldRender?.textAlign);
      const textBaseline = getByPath(nowStyle, [TEXT_BASELINE_STR], oldRender?.textBaseline);
      const lineHeight = getByPath(nowStyle, [LINE_HEIGHT_STR], oldRender?.lineHeight);
      (this.rotateRender as RotateTextRender).setMaxWidth?.(maxWidth);
      if (this.rotateRender instanceof RotateTextRender) {
        this.rotateRender.setColor(fontColor);
        this.rotateRender.setFont(fontString);
        this.rotateRender.setTextBaseline(textBaseline);
        this.rotateRender.setLineHeight(lineHeight);
      }
      this.rotateRender.setBackgroundColor(bgColor);
      this.rotateRender.setTextAlign?.(textAlign);
      this.lastStyle = nowStyle;
    }
    let size = this.rotateRender.getSize();
    // 合并padding
    size = {
      width: size.width + this.paddings.paddingLeft + this.paddings.paddingRight,
      height: size.height + this.paddings.paddingTop + this.paddings.paddingBottom,
    };
    return size.width > this.width || size.height > this.height ? size : { width: this.width, height: this.height };
  }
  /**
   * 获取包围矩形
   * @returns
   */
  public getRect() {
    if (validateRect(this.rect)) {
      return this.rect;
    }
    const size = this.getSize();
    return { x: this.x, y: this.width, width: size.with, height: size.height };
  }
  /**
   * 绘制
   * @param ctx
   */
  public draw(ctx) {
    this.rotateRender.draw(ctx);
  }
  /**
   * 获取被点击的子元素
   * @param pos
   * @returns
   */
  public getClickChild(pos: PrimitivePoint) {
    if (this.rotateRender) {
      const rect = this.rotateRender.getRect();
      if (isInRect(rect, pos?.x, pos?.y) && isFun(this.rotateRender.clickCallback)) {
        return this;
      }
    }
  }
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  public onClick = (pos) => {
    if (this.rotateRender) {
      this.rotateRender.onClick();
    }
  }
}
