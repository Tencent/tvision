import ToolBoxItem from './toolboxItem';
import { validateRect, rectMinusPaddings } from '../../utils/drawUtil';
import { SvgImageObj, PicImageObj } from '../../utils/imageUtils';
import svgPathData from '../../utils/svg/svgPathData';
import { get } from '../../utils/commonUtil';
/**
 * 区域缩放按钮
 */
export class ZoomInItem extends ToolBoxItem {
  public svgImageObj: SvgImageObj;
  public constructor(toolbox) {
    super(toolbox);
    this.enable = false;
    /* this.onMouseDown = this.onMouseDown.bind(this);
        this.onMouseEnter = this.onMouseEnter.bind(this);
        this.onMouseLeave = this.onMouseLeave.bind(this); */
    this.svgImageObj = new SvgImageObj({ path: svgPathData.ZOOM_IN });
  }
  public draw(ctx) {
    draw.call(this, ctx);
  }
}
/**
 * 区域还原按钮
 */
export class ZoomBackItem extends ToolBoxItem {
  public svgImageObj: SvgImageObj;
  public constructor(toolbox) {
    super(toolbox);
    /* this.onMouseDown = this.onMouseDown.bind(this);
        this.onMouseEnter = this.onMouseEnter.bind(this);
        this.onMouseLeave = this.onMouseLeave.bind(this);
        this.onMouseMove = this.onMouseMove.bind(this); */
    this.svgImageObj = new SvgImageObj({ path: svgPathData.ZOOM_BACK });
  }
  public draw(ctx) {
    draw.call(this, ctx);
  }
}

function draw(ctx) {
  const { iconStyle } = this;
  let color = get(iconStyle, 'color');
  const borderColor = get(iconStyle, 'borderColor');
  const borderWidth = get(iconStyle, 'borderWidth');
  const shadowBluer = get(iconStyle, 'shadowBluer');
  const shadowColor = get(iconStyle, 'shadowColor');
  const shadowOffsetX = get(iconStyle, 'shadowOffsetX');
  const shadowOffsetY = get(iconStyle, 'shadowOffsetY');
  const rect = this.getRect();
  if (!validateRect(rect)) {
    return;
  }
  const newRect = rectMinusPaddings(rect, this.paddings);
  color = color || '#0000ff';
  if (this.getImage()) {
    const imageObj = this.getImageObj();
    if (imageObj instanceof PicImageObj) {
      imageObj.draw(ctx, newRect.x, newRect.y, newRect.width, newRect.height, false);
    }
  } else {
    if (this.isHover() || this.isEnable()) {
      this.svgImageObj.setStrokeStyle(color);
    } else {
      this.svgImageObj.setStrokeStyle('#c0c0c0');
    }
    this.svgImageObj.draw(ctx, newRect.x, newRect.y, newRect.width, newRect.height, false);
  }
  ctx.save();
  ctx.beginPath();
  ctx.rect(rect.x, rect.y, rect.width, rect.height);
  ctx.closePath();
  if (shadowBluer) {
    ctx.shadowBluer = shadowBluer;
  }
  if (shadowColor) {
    ctx.shadowColor = shadowColor;
  }
  if (shadowOffsetX) {
    ctx.shadowOffsetX = shadowOffsetX;
  }
  if (shadowOffsetY) {
    ctx.shadowOffsetY = shadowOffsetY;
  }
  if (borderWidth) {
    ctx.lineWidth = borderWidth;
  }
  if (borderColor) {
    ctx.stroke();
  }
  ctx.restore();
}
