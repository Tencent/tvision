import BasicRenderItem from '../../render/BasicRenderItem';
import { Toolbox } from './toolbox';
import { registerImage } from '../../utils/imageUtils';

export default class ToolBoxItem extends BasicRenderItem {
  // 宽度
  public width = 40;
  // 高度
  public height = 40;
  // click回调
  public clickCallback;
  // 是否可用
  public enable;
  public toolbox: Toolbox;
  public title;
  // icon样式
  public iconStyle;
  // 图像对象
  public imageObj;
  // 图片路径
  public image;
  public constructor(toolbox: Toolbox) {
    super();
    this.toolbox = toolbox;
  }
  /**
   * 设置title
   * @param title
   */
  public setTitle(title) {
    this.title = title;
  }
  /**
   * 获取title
   * @returns
   */
  public getTitle() {
    return this.title;
  }
  /**
   * 计算布局
   * @param rect
   * @returns
   */
  public calculateLayout(rect) {
    return super.calculateLayout(rect);
  }
  public calculateSize() {}
  /**
   * 设置click回调
   * @param clickCallback
   */
  public setClickCallback(clickCallback) {
    this.clickCallback = clickCallback;
  }
  /**
   * 是否可用
   * @returns
   */
  public isEnable() {
    return this.enable;
  }
  /**
   * 修改可用性
   * @param flag
   */
  public setEnable(flag) {
    this.enable = flag;
  }
  /**
   * 鼠标mouseenter时调用
   */
  public onMouseEnter() {
    this.toolbox.showTip(this.getTitle(), this.getRect());
    this.toolbox.refresh();
  }
  /**
   * 鼠标mouseleave时调用
   */
  public onMouseLeave() {
    this.toolbox.hideTip();
    this.toolbox.refresh();
  }
  /**
   * 修改iconStyle
   * @param iconStyle
   */
  public setIconStyle(iconStyle) {
    this.iconStyle = iconStyle;
  }
  /**
   * 设置图片路径
   * @param url
   */
  public setImage(url) {
    this.image = url;
    registerImage(url, url, (imageObj) => {
      this.imageObj = imageObj;
      this.toolbox.refresh();
    });
  }
  /**
   * 获取图片路径
   * @returns
   */
  public getImage() {
    return this.image;
  }
  public getImageObj() {
    return this.imageObj;
  }
}
