import { ElementUI } from '../../interface/elementUI';
import { calculateRect, getCtx, mergeRect, rectAddPaddings, validateRect } from '../../utils/drawUtil';
import { calculateBoundingBox, pickBestSolution } from './TopoUtils';
import { DEFAULT_FONT_FAMILY } from '../../utils/constant';
import {  scale, vectorAdd, vectorSub } from '../../utils/vectorUtil';
import { checkPoint, quicklyFindInArray, normalValue } from '../../utils/commonUtil';
import TopoNode from './TopoNode';
import RotateTextRender from '../../render/rotateTextRender';
import PrimitivePoint from '../../interface/PrimitivePoint';
import Rect from '../../interface/Rect';
import { CurveLineBase } from './BundleLink';

export default class VisioLink extends CurveLineBase implements ElementUI {
  points: Array<PrimitivePoint>;
  toNode: TopoNode;
  fromNode: TopoNode;
  rect: Rect;
  width = 1;
  selected = false;
  color: string;
  needCalculate = true;
  lineDash;
  rankDir: string;
  labelPoint: PrimitivePoint;
  escapeDistance: number;
  slotDistance: number;
  setColor(color) {
    this.color = color;
  }
  setRankDir(dir) {
    this.rankDir = dir;
  }
  setWidth(width) {
    this.width = width;
  }
  setLineDash(dash) {
    this.lineDash = dash;
  }
  setSelect(flag) {
    if (this.selected != flag) {
      this.selected = flag;
    }
  }
  setToNode(node) {
    this.toNode = node;
  }
  setFromNode(node) {
    this.fromNode = node;
  }
  setEscapeDistance(escapeDistance) {
    this.escapeDistance = escapeDistance;
  }
  setSlotDistance(slotDistance) {
    this.slotDistance = slotDistance;
  }

  getArrow() {
    if (this.points?.length > 1) {
      const toCenter = this.toNode.location;
      const lastEnd = this.points[this.points.length - 1];
      const secondEnd = this.points[this.points.length - 2];
      const { toPointVisio } = this.getRealVisioLinkPoint(secondEnd, lastEnd);
      return {
        arrowHead: toPointVisio,
        arrowDirection: vectorSub(toCenter, toPointVisio),
      };
    }
  }
  calculateSize() {
    const fromPoint = {
      x: this.fromNode.location.x,
      y: this.fromNode.location.y,
    };
    const toPoint = {
      x: this.toNode.location.x,
      y: this.toNode.location.y,
    };
    const rankDir = this.rankDir;
    this.labelPoint = null;
    if (checkPoint(fromPoint) && checkPoint(toPoint)) {
      this.labelPoint = scale(vectorAdd(fromPoint, toPoint), 0.5);
    }
    if (
      rankDir == 'LR'
      || (rankDir !== 'TB' && Math.abs(fromPoint.x - toPoint.x) > Math.abs(fromPoint.y - toPoint.y))
    ) {
      // 如果from节点和to节点在同一水平线上，直接绘制直线
      if (fromPoint.y === toPoint.y) {
        this.points = [
          fromPoint,
          toPoint,
        ];
      } else {
        this.interpolate();
      }
    } else {
      // 如果from节点和to节点在同一竖直线上，直接绘制直线
      if (fromPoint.x === toPoint.x) {
        this.points = [
          fromPoint,
          toPoint,
        ];
      } else {
        this.interpolate();
      }
    }
    this.needCalculate = false;
  }
  /**
   * 在起点和终点之间插值。
   *
   * @returns
   */
  protected interpolate() {
    // slotDistance 即槽点距离4个边的距离
    const slotDistance = this.slotDistance;

    const fromPoint = {
      x: this.fromNode.location.x,
      y: this.fromNode.location.y,
    };
    const toPoint = {
      x: this.toNode.location.x,
      y: this.toNode.location.y,
    };
    const fromBoundingBox = calculateBoundingBox(this.fromNode);
    const toBoundingBox = calculateBoundingBox(this.toNode);
    const getSlotMap = boundingBox => ({
      north: {
        x: boundingBox.tc[0],
        y: boundingBox.tc[1] - slotDistance,
      }, // north
      east: {
        x: boundingBox.rc[0] + slotDistance,
        y: boundingBox.rc[1],
      }, // east
      south: {
        x: boundingBox.bc[0],
        y: boundingBox.bc[1] + slotDistance,
      }, // south
      west: {
        x: boundingBox.lc[0] - slotDistance,
        y: boundingBox.lc[1],
      }, // west
    });
    // 计算起始&终点节点 4 个插槽（Slot），4 个插槽分布在组件最小边界盒子 4 条边的几何中点位置上。
    const fromSlotsMap = getSlotMap(fromBoundingBox);
    const toSlotsMap = getSlotMap(toBoundingBox);
    let fromSlots;
    let toSlots;

    // 根据坐标以及布局定义插槽寻找顺序
    if (this.rankDir === 'TB') {
      // 竖直布局
      if (fromPoint.x > toPoint.x) {
        if (fromPoint.y > toPoint.y) {
        // 左上半轴，from: 左 上 右 下，to: 下 左 上 右
          fromSlots = [fromSlotsMap.west, fromSlotsMap.north, fromSlotsMap.east, fromSlotsMap.south];
          toSlots = [toSlotsMap.south, toSlotsMap.west, toSlotsMap.north, toSlotsMap.east];
        } else {
        // 左下半轴，from: 左 下 右 上，to: 上 左 下 右
          fromSlots = [fromSlotsMap.west, fromSlotsMap.south, fromSlotsMap.east, fromSlotsMap.north];
          toSlots = [toSlotsMap.north, toSlotsMap.west, toSlotsMap.south, toSlotsMap.east];
        }
      } else {
        if (fromPoint.y < toPoint.y) {
        // 右下半轴，from: 右 下 左 上，to: 上 右 下 左
          fromSlots = [fromSlotsMap.east, fromSlotsMap.south, fromSlotsMap.west, fromSlotsMap.north];
          toSlots = [toSlotsMap.north, toSlotsMap.east, toSlotsMap.south, toSlotsMap.west];
        } else {
        // 右上半轴，from: 右 上 左 下，to：下 右 上 左
          fromSlots = [fromSlotsMap.east, fromSlotsMap.north, fromSlotsMap.west, fromSlotsMap.south];
          toSlots = [toSlotsMap.south, toSlotsMap.east, toSlotsMap.north, toSlotsMap.west];
        }
      }
    } else {
      // 水平布局
      if (fromPoint.x > toPoint.x) {
        if (fromPoint.y > toPoint.y) {
        // 左上半轴，from: 上 左 下 右，to: 右 下 左 上
          fromSlots = [fromSlotsMap.north, fromSlotsMap.west, fromSlotsMap.south, fromSlotsMap.east];
          toSlots = [toSlotsMap.east, toSlotsMap.south, toSlotsMap.west, toSlotsMap.north];
        } else {
        // 左下半轴，from: 下 左 上 右，to: 右 上 左 下
          fromSlots = [fromSlotsMap.south, fromSlotsMap.west, fromSlotsMap.north, fromSlotsMap.east];
          toSlots = [toSlotsMap.east, toSlotsMap.north, toSlotsMap.west, toSlotsMap.south];
        }
      } else {
        if (fromPoint.y < toPoint.y) {
        // 右下半轴，from: 下 右 上 左，to: 左 上 右 下
          fromSlots = [fromSlotsMap.south, fromSlotsMap.east, fromSlotsMap.north, fromSlotsMap.west];
          toSlots = [toSlotsMap.west, toSlotsMap.north, toSlotsMap.east, toSlotsMap.south];
        } else {
        // 右上半轴，from: 上 右 下 左，to：左 下 右 上
          fromSlots = [fromSlotsMap.north, fromSlotsMap.east, fromSlotsMap.south, fromSlotsMap.west];
          toSlots = [toSlotsMap.west, toSlotsMap.south, toSlotsMap.east, toSlotsMap.north];
        }
      }
    }
    const solutions = [];
    fromSlots.forEach((fromSlot, fromIndex) => {
      toSlots.forEach((toSlot, toIndex) => {
        solutions.push(...this.calculateAllSolutions({ fromSlot, toSlot, fromPoint, toPoint, fromIndex, toIndex }));
      });
    });
    const solution = pickBestSolution(solutions, { fromPoint, toPoint, fromBoundingBox, toBoundingBox });
    if (!solution?.length) return;
    this.points = solution[0][2];

    const point = this.points[this.points.length - 2];
    const diffX = normalValue(fromPoint.x - toPoint.x) * slotDistance;
    this.labelPoint = { x: point.x + diffX, y: point.y + (point.y < toPoint.y ? -1 : 1) * 10 };
  }
  /**
   * 计算所有槽点解决方案
   */
  private calculateAllSolutions({ fromPoint, toPoint, fromSlot, toSlot, fromIndex, toIndex }) {
    if (!fromSlot || !toSlot) return [];
    const fromBoundingBox = calculateBoundingBox(this.fromNode);
    const toBoundingBox = calculateBoundingBox(this.toNode);
    const solutions = []; // 路径合集
    // 判断是否与某个插槽发生碰撞，如果与某个插槽发生碰撞， 会连接到发生碰撞的插槽上。
    // 基础方案：基础四点 fromPoint - fromSlot - toSlot - toPoint
    const basicSolution = [fromPoint, fromSlot, toSlot, toPoint];
    solutions.push([`S${fromIndex}_${toIndex}_BASIC`, 'S_BASIC', basicSolution]);

    // 需要插值的下标
    const gapIndex = 1;

    // 方案1: fromPoint - fromSlot - {x: fromSlot.x, y: toSlot.y} - toSlot - toPoint
    const solutionA = [...basicSolution];
    solutionA.splice(gapIndex + 1, 0, { x: fromSlot.x, y: toSlot.y });
    solutions.push([`S${fromIndex}_${toIndex}_A`, 'S_A', solutionA]);

    // 方案2: fromPoint - fromSlot - {x: toSlot.x, y: fromSlot.y} - toSlot - toPoint
    const solutionB = [...basicSolution];
    solutionB.splice(gapIndex + 1, 0, { x: toSlot.x, y: fromSlot.y });
    solutions.push([`S${fromIndex}_${toIndex}_B`, 'S_B', solutionB]);

    // 方案3: fromPoint - fromSlot - {x: Slot中点.x, y: fromSlot.y} - {x: Slot中点.x, y: toSlot.y} - toSlot - toPoint
    const solutionC = [...basicSolution];
    const solutionC1 = { x: (fromSlot.x + toSlot.x) / 2, y: fromSlot.y };
    const solutionC2 = { x: (fromSlot.x + toSlot.x) / 2, y: toSlot.y };
    solutionC.splice(gapIndex + 1, 0, solutionC1, solutionC2);
    solutions.push([`S${fromIndex}_${toIndex}_C`, 'S_C', solutionC]);

    // 方案4: fromPoint - fromSlot - {x: fromSlot.x, y: Slot中点.y} - {x: toSlot.x, y: Slot中点.y} - toSlot - toPoint
    const solutionD = [...basicSolution];
    const solutionD1 = { x: fromSlot.x, y: (fromSlot.y + toSlot.y) / 2 };
    const solutionD2 = { x: toSlot.x, y: (fromSlot.y + toSlot.y) / 2 };
    solutionD.splice(gapIndex + 1, 0, solutionD1, solutionD2);
    solutions.push([`S${fromIndex}_${toIndex}_D`, 'S_D', solutionD]);

    const escapeDistance = this.escapeDistance; // escapeDistance表示槽点与折点的疏散距离

    // 方案5: fromPoint - fromSlot - {x: 最右边.x, y: fromSlot.y} - {x: 最右边.x, y: toSlot.y} - toSlot - toPoint
    const solutionE = [...basicSolution];
    const rightXArr = [fromSlot.x + escapeDistance, toSlot.x + escapeDistance];
    if (fromBoundingBox) {
      rightXArr.push(fromBoundingBox.br[0] + escapeDistance);
    }
    if (toBoundingBox) {
      rightXArr.push(toBoundingBox.br[0] + escapeDistance);
    }
    const rightX = Math.max(...rightXArr);
    solutionE.splice(gapIndex + 1, 0, { x: rightX, y: fromSlot.y }, { x: rightX, y: toSlot.y });
    solutions.push([`S${fromIndex}_${toIndex}_F`, 'S_E', solutionE]);

    // 方案6: fromPoint - fromSlot - {x: fromSlot.x, y: 最上边.y} - {x: toSlot.x, y: 最上边.y} - toSlot - toPoint
    const solutionF = [...basicSolution];
    const topYArr = [fromSlot.y - escapeDistance, toSlot.y - escapeDistance];
    if (fromBoundingBox) {
      topYArr.push(fromBoundingBox.tl[1] - escapeDistance);
    }
    if (toBoundingBox) {
      topYArr.push(toBoundingBox.tl[1] - escapeDistance);
    }
    const topY = Math.min(...topYArr);
    solutionF.splice(gapIndex + 1, 0, { x: fromSlot.x, y: topY }, { x: toSlot.x, y: topY });
    solutions.push([`S${fromIndex}_${toIndex}_F`, 'S_F', solutionF]);

    // 方案7: fromPoint - fromSlot - {x: 最左边.x, y: fromSlot.y} - {x: 最左边.x, y: toSlot.y} - toSlot - toPoint 左
    const solutionG = [...basicSolution];
    const leftXArr = [fromSlot.x - escapeDistance, toSlot.x - escapeDistance];
    if (fromBoundingBox) {
      leftXArr.push(fromBoundingBox.tl[0] - escapeDistance);
    }
    if (toBoundingBox) {
      leftXArr.push(toBoundingBox.tl[0] - escapeDistance);
    }
    const leftX = Math.min(...leftXArr);
    solutionG.splice(gapIndex + 1, 0, { x: leftX, y: fromSlot.y }, { x: leftX, y: toSlot.y });
    solutions.push([`S${fromIndex}_${toIndex}_G`, 'S_G', solutionG]);

    // 方案8: fromPoint - fromSlot - {x: fromSlot.x, y: 最下边.y} - {x: toSlot.x, y: 最下边.y} - toSlot - toPoint
    const solutionH = [...basicSolution];
    const bottomYArr = [fromSlot.y + escapeDistance, toSlot.y + escapeDistance];
    if (fromBoundingBox) {
      // fromBoundingBox.diffY即height/2
      bottomYArr.push(fromBoundingBox.tl[1] + fromBoundingBox.diffY + escapeDistance);
    }
    if (toBoundingBox) {
      bottomYArr.push(toBoundingBox.tl[1] + toBoundingBox.diffY + escapeDistance);
    }
    const bottomY = Math.max(...bottomYArr);
    solutionH.splice(gapIndex + 1, 0, { x: fromSlot.x, y: bottomY }, { x: toSlot.x, y: bottomY });
    solutions.push([`S${fromIndex}_${toIndex}_H`, 'S_H', solutionH]);

    const solution = pickBestSolution(solutions, { fromPoint, toPoint, fromBoundingBox, toBoundingBox });
    return solution;
  }
  getRect() {
    if (this.needCalculate) {
      this.calculateSize();
    }
    let rect = calculateRect(this.points);
    const padding = (this.width || 2) + (this.selected ? 2 : 0);
    if (validateRect(rect)) {
      rect = rectAddPaddings(rect, {
        paddingTop: padding,
        paddingBottom: padding,
        paddingLeft: padding,
        paddingRight: padding,
      });
    }
    return mergeRect(rect, this.getArrowRect());
  }

  getLinkLineCenter = (): PrimitivePoint  => {
    if (!checkPoint(this.labelPoint)) {
      this.interpolate();
    }
    return this.labelPoint;
  }

  draw(ctx: CanvasRenderingContext2D) {
    if (this.points?.length > 1) {
      ctx.save();
      ctx.strokeStyle = this.color;
      ctx.lineWidth = this.selected ? this.width + 2 : this.width;
      ctx.beginPath();
      this.buildPath(ctx);
      ctx.stroke();
      ctx.restore();
    }
  }
  getArrowRect() {

  }
  buildPath = (ctx: CanvasRenderingContext2D) => {
    if (this.points?.length > 1) {
      const start = this.points[0];
      const notOk = quicklyFindInArray(this.points, (p) => {
        if (!checkPoint(p)) {
          return true;
        }
      });
      if (!notOk) {
        ctx.moveTo(start.x, start.y);
        for (let i = 1; i < this.points.length; i++) {
          const p = this.points[i];
          ctx.lineTo(p.x, p.y);
        }
      }
    }
  }
  isIntersect = (point: PrimitivePoint, canvas: HTMLCanvasElement = null) => {
    const offlineCanvas = canvas ? canvas : document.createElement('canvas');
    const offlineCtx = getCtx(offlineCanvas);
    offlineCtx.lineWidth = 4;
    offlineCtx.beginPath();
    this.buildPath(offlineCtx);
    return offlineCtx.isPointInStroke?.(point.x, point.y);
  };
  private getRealVisioLinkPoint(fromPoint, toPoint) {
    const dx = fromPoint.x - toPoint.x;
    const dy = fromPoint.y - toPoint.y;
    // 如果dx为0， 为计算简单，偏移一个像素
    const angle = Math.atan2(dy, dx !== 0 ? dx : 1);
    const x1 = fromPoint.x - (this.fromNode.size.width / 2) * Math.cos(angle);
    const y1 = fromPoint.y - (this.fromNode.size.width / 2) * Math.sin(angle);
    const x2 = toPoint.x + (this.toNode.size.width / 2) * Math.cos(angle);
    const y2 = toPoint.y + (this.toNode.size.width / 2) * Math.sin(angle);
    return { fromPointVisio: { x: x1, y: y1 }, toPointVisio: { x: x2, y: y2 } };
  }
  buildTextRender = (label, font) => {
    if (this.needCalculate) {
      this.calculateSize();
    }
    if (!label) return;
    const centerTextRender = new RotateTextRender();
    centerTextRender.setColor(this.color);
    centerTextRender.setPaddingByMap({ paddingTop: 0, paddingBottom: 0, paddingLeft: 0, paddingRight: 0 });
    centerTextRender.setText(label);
    centerTextRender.setFont(font);
    if (this.selected) {
      centerTextRender.setFont(`normal bold ${12}px ${DEFAULT_FONT_FAMILY}`);
    } else {
      centerTextRender.setFont(`${12}px ${DEFAULT_FONT_FAMILY}`);
    }
    centerTextRender.calculateSize();
    centerTextRender.setPosition(this.labelPoint.x, this.labelPoint.y, 'middle', 'middle');
    return centerTextRender;
  }
}
