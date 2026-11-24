import { calculateRect, getCtx } from '../../utils/drawUtil';
import { hex2Rgba } from '../../utils/commonUtil';
import TopoLink from '../chartTopo/TopoLink';

export class SankeyLink extends TopoLink {
  // 值
  public value;
  // hover状态
  public isHover;
  // 透明度
  opacity;
  layout;
  constructor({ value, source, target, id, eventHandler }) {
    super(id, eventHandler);
    this.value = value;
    this.fromNode = source;
    this.toNode = target;
  }
  /**
 * 设置透明度
 * @param opacity
 */
  setOpacity(opacity) {
    this.opacity = opacity;
  }
  /**
 * 是否是选中
 * @param point
 * @returns
 */
  isSelected(point) {
    const offlineCanvas = document.createElement('canvas');
    const offlineCtx = getCtx(offlineCanvas);
    offlineCtx.beginPath();
    this.drawSankeyLinkPath(offlineCtx);
    return offlineCtx.isPointInPath(point.x, point.y);
  }
  /**
   * 判断是否是选中态度
   * @returns
   */
  getIsHover() {
    return this.isHover;
  }

  setIsHover(isHover) {
    this.isHover = isHover;
    this.eventHandler.dispatchPropertyChangeEvent({
      source: this,
      type: 'color',
    });
  }

  getValue() {
    return this.value;
  }

  setLayout(newLayout, merge = true) {
    if (merge) {
      this.layout = {
        ...this.layout,
        ...newLayout,
      };
    } else {
      this.layout = newLayout;
    }
  }

  getLayout(key) {
    if (key) {
      return this.layout[key];
    }

    return this.layout;
  }
  /**
 * 计算点的坐标
 * @returns
 */
  calculatePoints() {
    if (!this.layout) {
      return {
        points: [],
        ctrlPoints1: [],
        ctrlPoints2: [],
      };
    }
    const sourceX = this.fromNode.location.x;
    const sourceY = this.fromNode.location.y;
    const targetX = this.toNode.location.x;
    const targetY = this.toNode.location.y;
    const sourceDx = this.fromNode.size.width;

    const points = [
      {
        x: sourceX + sourceDx,
        y: sourceY + this.layout.sy,
      },
      {
        x: targetX,
        y: targetY + this.layout.ty,
      },
      {
        x: targetX,
        y: targetY + this.layout.ty + this.layout.dy,
      },
      {
        x: sourceX + sourceDx,
        y: sourceY + this.layout.sy + this.layout.dy,
      },
    ];

    const ctrlPoints1 = [
      {
        x: (points[1].x - points[0].x) * 0.5 + points[0].x,
        y: points[0].y,
      },
      {
        x: (points[1].x - points[0].x) * 0.5 + points[0].x,
        y: points[1].y,
      },
    ];
    const ctrlPoints2 = [
      {
        x: points[2].x * 0.5 + points[3].x * 0.5,
        y: points[2].y,
      },
      {
        x: points[3].x * 0.5 + points[2].x * 0.5,
        y: points[3].y,
      },
    ];
    return {
      points,
      ctrlPoints1,
      ctrlPoints2,
    };
  }
  /**
 * 获取矩形区域
 * @returns
 */
  public getRect() {
    const { points, ctrlPoints1, ctrlPoints2 } = this.calculatePoints();
    return calculateRect([...points, ...ctrlPoints1, ...ctrlPoints2]);
  }
  /**
 * 创建路径
 * @param ctx
 */
  drawSankeyLinkPath(ctx) {
    const { points, ctrlPoints1, ctrlPoints2 } = this.calculatePoints();
    if (points.length < 1) {
      return;
    }
    ctx.moveTo(points[0].x, points[0].y);
    ctx.bezierCurveTo(
      ctrlPoints1[0].x,
      ctrlPoints1[0].y,
      ctrlPoints1[1].x,
      ctrlPoints1[1].y,
      points[1].x,
      points[1].y,
    );
    ctx.lineTo(points[2].x, points[2].y);
    ctx.bezierCurveTo(
      ctrlPoints2[0].x,
      ctrlPoints2[0].y,
      ctrlPoints2[1].x,
      ctrlPoints2[1].y,
      points[3].x,
      points[3].y,
    );
    ctx.lineTo(points[0].x, points[0].y);
  }
  /**
 * 获取透明度
 * @returns
 */
  getOpacity() {
    let opacity;
    if (this.isHover) {
      opacity = 0.25;
    } else if (this.isHover === undefined) {
      opacity = 0.15;
    } else {
      opacity = 0.05;
    }
    return opacity;
  }
  /**
 * 绘制方法
 * @param ctx
 */
  draw(ctx) {
    ctx.save();
    ctx.beginPath();
    this.drawSankeyLinkPath(ctx);
    ctx.fillStyle = hex2Rgba(this.fromNode.getColor(), this.getOpacity());
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
}
