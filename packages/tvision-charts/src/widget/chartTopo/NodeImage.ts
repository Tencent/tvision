import { SvgImageObj } from '../../utils/imageUtils';
export interface NodeImageProp {
  // 图片的svg路径
  path: string;
  // 图片的颜色
  color: string;
  // 图片本身的宽度width
  width?: Number;
  // 图片本身的高度height
  height?: Number;
  // canvas 内部填充方式
  fillRule?: string;
}
export class NodeImage {
  public svgImageObj: SvgImageObj;
  public width;
  public height;
  public color = '#c0c0c0';
  public fillRule;
  public constructor(param: NodeImageProp) {
    this.svgImageObj = new SvgImageObj({ path: param.path });
    this.width = param.width;
    this.height = param.height;
    this.color = param.color;
    this.fillRule = param.fillRule;
  }

  public draw(ctx, x: Number, y: Number, width?: Number, height?: Number, color?: Number, opacity?: Number) {
    // this.svgImageObj.setStrokeStyle(color || this.color);
    color && this.svgImageObj.setFillStyle(color);
    this.svgImageObj.setOpacity(opacity);
    this.svgImageObj.draw(ctx, x, y, width || this.width, height || this.height, false, this.fillRule);
  }
}
