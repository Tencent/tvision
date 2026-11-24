import { Dependency } from '../utils/dependency';
import BasicRenderItem from '../render/BasicRenderItem';
import { validateRect } from '../utils/drawUtil';
import { RectSize } from 'src/interface/Rect';

export default class BGImageControl extends BasicRenderItem {
  // 宽
  public width;
  // 高
  public height;
  public img: HTMLImageElement;
  public optionManager;
  public dependency = new Dependency();
  public constructor(optionManager) {
    super();
    this.x = 0;
    this.y = 0;
    this.optionManager = optionManager;
  }
  public loadBackgroundImage() {
    const backgroundImageUrl = this.optionManager.getBackgroundImage();
    if (!backgroundImageUrl) {
      return;
    }

    this.dependency.effect('drawBackgroundImage', () => {
      // 创建img标签
      const img = new Image();
      img.src = backgroundImageUrl;
      const createPat = () => {
        this.img = img;
        this.dirtyItself();
      };
      // 从url中下载图片
      img.onload = createPat; // 图片加载完成再执行
      return () => {
        img.onload = undefined;
      };
    }, [backgroundImageUrl]);
  }

  public setSize(size: RectSize): void {
    this.width = size.width;
    this.height  = size.height;
    this.dirtyItself();
  }

  getRect() {
    if (this.img) {
      const rect =  {
        x: this.x,
        y: this.y,
        width: this.width,
        height: this.height,
      };
      if (validateRect(rect)) {
        return rect;
      }
    }
  }
  draw(ctx) {
    const rect = this.getRect();
    if (this.img && validateRect(rect) && (this.width > 0 || this.height > 0)) {
      const bg = ctx.createPattern(this.img, 'no-repeat');
      ctx.save();
      ctx.fillStyle = bg;
      ctx.fillRect(rect.x, rect.y, rect.width, rect.height);
      ctx.restore();
    }
  }
  public destroy(): void {
    if (this.img) {
      this.img.onload = undefined;
    }
    this.img = null;
  }
}
