import Pipeline from '../../interface/pipeline';
import { ElementUI } from '../../interface/elementUI';
import { isInRect } from '../../utils/drawUtil';
import { NodeImage } from './NodeImage';
// import { DEFAULT_FONT_FAMILY } from '../../utils/constant';
import { Alpha } from './TopoCommon';

// 卫星状态：normal-正常, warning-警告, error-错误, disabled-禁用
export type AttachmentStatus = 'normal' | 'warning' | 'error' | 'disabled';

// 各状态对应的默认颜色叠加值（null 表示继承节点颜色）
export const ATTACHMENT_STATUS_COLOR: Record<AttachmentStatus, string | null> = {
  normal: null,
  warning: '#faad14',
  error: '#f5222d',
  disabled: '#bfbfbf',
};

// 节点或者链路的卫星
export default class Attachment extends Pipeline implements ElementUI {
  public location: any = {};
  public offset: any = { x: 0, y: 0 };
  public size: any = { width: 16, height: 16 };
  public image: NodeImage;
  public property: any = {};
  public selected = false;
  public isHighLight = true;
  public imageStyle: string = '';
  public layout: string = 'left';
  // 卫星状态（对齐 v2 MR!407）
  public status: AttachmentStatus = 'normal';
  // 卫星专属 tooltip 数据（透传给 formatter 使用）
  public tooltip: any = null;
  // 卫星专属 name（透传给 formatter 使用）
  public name: string = '';
  // public font: string;
  public constructor(id: string) {
    super();
    this.setId(id);
    // this.font = `12px ${DEFAULT_FONT_FAMILY}`;
  }
  public setOffet(offset: any) {
    this.offset = offset;
  }
  public setSize(size: any) {
    if (size) {
      this.size = size;
    }
  }
  public setImage(image: NodeImage) {
    this.image = image;
  }
  public setImageStyle(imageStyle: string) {
    this.imageStyle = imageStyle;
  }
  public setProperty(property: any) {
    this.property = property;
  }

  public setPosition(location) {
    this.location = location;
  }

  // 设置卫星状态（对齐 v2 MR!407）
  public setStatus(status: AttachmentStatus) {
    if (!status) {
      return;
    }
    this.status = status;
  }

  public getStatus(): AttachmentStatus {
    return this.status;
  }

  // 设置 tooltip 数据（对齐 v2 MR!407）
  public setTooltip(tooltip: any) {
    this.tooltip = tooltip;
  }

  public getTooltip() {
    return this.tooltip;
  }

  public setName(name: string) {
    this.name = name || '';
  }

  public draw(ctx: any) {
    // 绘制默认的卫星节点
    if (!this.image) {
      return;
    }
    // 禁用态透明度更低（对齐 v2 MR!407）
    let alpha = this.isHighLight ? Alpha.OPACITY : Alpha.ALPHA_LEVEL_1;
    if (this.status === 'disabled') {
      alpha = Alpha.ALPHA_LEVEL_1;
    }
    // 状态色优先于节点色；否则使用 Pipeline.setColor 传入的节点色作为兜底
    const statusColor = ATTACHMENT_STATUS_COLOR[this.status];
    const drawColor = statusColor || this.color;
    // 传入 drawColor 让 SvgImageObj 设置 fillStyle：
    // 参考 TopoNode.drawDefaultNode 的 nodeImage.draw(..., nodeColor, alpha) 调用方式。
    // 老版本传 null 导致仅内嵌 fill 的路径能渲染，本处修复后无内嵌 fill 的 svg 也能正确显示。
    this.image.draw(
      ctx,
      this.location.x + (this.offset?.x || 0),
      this.location.y + (this.offset?.y || 0),
      this.size.width,
      this.size.height,
      drawColor,
      alpha,
    );
  }

  public setLayout(layout: string) {
    if (layout) {
      this.layout = layout;
    }
  }
  public isSelected(mousePoint: { x: any; y: any }) {
    // 禁用态不响应交互（对齐 v2 MR!407）
    if (this.status === 'disabled') {
      return false;
    }
    const rect = this.getRect();
    return isInRect(rect, mousePoint.x, mousePoint.y);
  }
  public setSelected(selected: boolean) {
    this.selected = selected;
  }
  public getRect() {
    if (this.location != null && this.size != null) {
      return {
        x: this.location.x + (this.offset?.x || 0),
        y: this.location.y + (this.offset?.y || 0),
        width: this.size.width, height: this.size.height,
      };
    }
  }
  public clearRect(ctx) {
    ctx.save();
    if (this.location != null && this.size != null) {
      ctx.clearRect(this.location.x, this.location.y, this.size.width, this.size.height);
    }
    ctx.restore();
  }
}
