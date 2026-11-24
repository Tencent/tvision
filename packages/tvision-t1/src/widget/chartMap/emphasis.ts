import Rect from '../../interface/Rect';
import { calculateRect, extendRect, validateRect } from '../../utils/drawUtil';
import Point from '../../interface/point';
import PointInfo from '../../interface/pointInfo';
import Animation from '../../animation/animation';
import BasicRenderItem from '../../render/BasicRenderItem';

export class Emphasis extends BasicRenderItem {
  public x: number;
  public y: number;
  public rect: Rect;
  public coordinatesPointInfoList: Point[][] = [];
  public itemStyle: any;
  public animation = true;
  private animationTask: Animation;
  private animationDuration = 200;
  private borderWidth = 0;
  /**
   * rect size缓存
   */
  private rectSizeCache: Pick<Rect, 'width' | 'height'>;
  constructor() {
    super();
    this.setVisible(false);
  }

  public setVisible(visible: boolean): void {
    this.visible = visible;
    if (!this.visible && this.animationTask) {
      // reset animation
      this.animationTask.cancel();
      this.animationTask = null;
    }
    this.borderWidth = 0;
  }

  setPosition(x: number, y: number) {
    this.x = x;
    this.y = y;
  }

  getPosition() {
    return { x: this.x, y: this.y };
  }

  setItemStyle(itemStyle) {
    this.itemStyle = itemStyle;
  }

  setCoordinatesPointerInfoList(list: Point[][]) {
    this.coordinatesPointInfoList = list;
    delete this.rectSizeCache;
  }

  public calculateSize(): void {
    this.rect = null;
    if (!this.isVisible()) {
      return;
    }
    const { width, height } = this.calculateRectSize();
    // 由于矩形的x、y是用中心点定位，故extendRect用 forAdded 参数
    const nodeRect = extendRect({ x: this.x, y: this.y, width: 0, height: 0 }, width / 2, height / 2);
    this.rect = nodeRect;
  }

  /**
   * 计算包围矩形的宽高
   */
  public calculateRectSize() {
    if (!this.rectSizeCache) {
      // let minX = Infinity;
      // let maxX = -Infinity;
      // let minY = Infinity;
      // let maxY = -Infinity;
      const flatted = this.coordinatesPointInfoList.flat();
      const rect = calculateRect(flatted);
      // this.coordinatesPointInfoList.forEach((coordinatesPointInfo) => {
      //   coordinatesPointInfo.forEach((point) => {
      //     minX = Math.min(minX, point.x);
      //     maxX = Math.max(maxX, point.x);
      //     minY = Math.min(minY, point.y);
      //     maxY = Math.max(maxY, point.y);
      //   });
      // });
      this.rectSizeCache = {
        width: rect.width,
        height: rect.height,
      };
    }
    return this.rectSizeCache;
  }

  public getRect() {
    // fix me
    if (this.isNeedRecalculate() || !validateRect(this.rect)) {
      this.calculateSize();
    }
    return this.rect;
  }

  private buildAnimationObj() {
    const { animationDuration } = this;
    return new Animation(animationDuration, (time) => {
      const percent = time / animationDuration;
      this.borderWidth = (this.itemStyle.borderWidth || 1) * percent;
      this.setDirty(true);
    });
  }

  public setDirty(flag) {
    if (flag === true) {
      this.dirtyItself();
    }
  }

  draw(ctx) {
    const { areaColor, borderColor, shadowColor, shadowBlur } = this.itemStyle;
    this.coordinatesPointInfoList.forEach((coordinatesPointInfo) => {
      const pointInfoList = coordinatesPointInfo.map(point => new PointInfo(point));
      pointInfoList.push(pointInfoList[0]);
      ctx.save();
      ctx.beginPath();
      pointInfoList.forEach((pointInfo, index) => {
        if (!index) {
          ctx.moveTo(pointInfo.point.x, pointInfo.point.y);
        } else {
          ctx.lineTo(pointInfo.point.x, pointInfo.point.y);
        }
      });
      ctx.fillStyle = areaColor || 'transparent';
      ctx.strokeStyle = borderColor;
      ctx.lineWidth = this.borderWidth;
      ctx.shadowColor = shadowColor;
      ctx.shadowBlur = shadowBlur;
      ctx.stroke();
      ctx.fill();
      ctx.closePath();
      ctx.restore();
    });
    if (this.animation) {
      if (!this.animationTask) {
        this.animationTask = this.buildAnimationObj();
        this.animationTask.run();
      }
    }
  }
}
