import ChartLine from './chartLine';
import { checkPoint, quicklyFindInArray, isNum } from '../../utils/commonUtil';
import Animation from '../../animation/animation';
import { distance } from '../../utils/vectorUtil';
import { isInRect } from '../../utils/drawUtil';
import { getInverseMatrix, pointMultiplyMatrix } from '../../utils/matrixUtil';
import PointInfo from '../../interface/pointInfo';
import PrimitivePoint from '../../interface/PrimitivePoint';
import { ChartTypeEnum } from '../../utils/constant';
export default class TooltipHandler {
  public markPointAnimation: Animation;

  /**
   * 判断某个方法是否需要适配
   * @param {*} pipeline 图表类型
   */
  public concert(pipelines) {
    if (!(pipelines?.[0] instanceof ChartLine)) {
      return false;
    }
    // 存在散点系列时由散点 handler 统一接管（它会回调 handleLineHoverData 处理折线），
    // 否则两个 handler 会各出一次 tooltip 互相覆盖。
    // 注意：quicklyFindInArray 以「返回值不为 undefined」判定命中，回调不能返回 false
    return !quicklyFindInArray(pipelines, (pipeline) => {
      if (pipeline?.getSeriesType?.() === ChartTypeEnum.scatter.valueOf()) {
        return true;
      }
    });
  }
  /**
   * 显示tooltip
   * @param {*} params tooltip的参数
   */
  public showTooltip(pipelines, params) {
    const {
      point,
      handleTooltip,
      handleLineHoverData,
      optionManager,
      clearTopCanvasRect,
      drawMarkPoints,
      coordinateControl,
      event,
      ctx,
      parentDom,
    } = params;
    const dataItems = [];
    const rect = coordinateControl?.getCoordinateRegion?.();
    if (!isInRect(rect, point.x, point.y)) {
      clearTopCanvasRect();
      // 注：
      //  - visualMap hoverBold 命中/清除走 chart.handleVisualMapHoverBold（独立 mousemove 监听，P1-3 收口），
      //    与此处的 tooltip 显示门禁解耦；'click' / 'none' 模式下 hoverBold 仍可生效。
      //  - series.emphasis.focus 的折线 hover 淡化走 chart.handleSeriesFocusHover（独立 mousemove 监听）。
      return;
    }
    const data = handleLineHoverData(point.x, point.y, pipelines);
    // const { selectedPoints = [], items = [] } = data;
    const millisecond = 100;
    // 结束动画
    this.markPointAnimation?.done?.();
    this.markPointAnimation = new Animation(millisecond, (timeFloat) => {
      const stat = optionManager.getFromOption('stat');
      // stat 图表一律跳过 markPoint 动画（对齐 v2 8d1ebbe7：修复 hover 出现白点）
      if (stat) {
        return;
      }
      const percent = timeFloat / millisecond;
      // this.clearTopCanvas();
      clearTopCanvasRect();
      // 解决 Error: Failed to execute 'arc' on 'CanvasRenderingContext2D': The radius provided is negative.
      if (percent >= 0) {
        drawMarkPoints(point.x, point.y, data, 4 * percent);
      }
      // coordinateControl.drawZoomRect(ctx);
    });
    this.markPointAnimation.run();
    dataItems.push(data);

    // 判断当前鼠标坐标是否在曲线点上。instanceof ChartLine需优化。
    if (optionManager.getLineSelectedAnimation() && event) {
      // clearTopCanvas();
      const { selectedPoints = [] } = data;
      // let varianceV = 20; // 标准差
      const minDistance = {
        distance: 0,
        index: 0,
        chartLineId: '',
      };
        // pipelines里pipeline的selectedPoint待优化
      selectedPoints.forEach((item: { point: { x: number; y: number }, chartLineId: string }, index: any) => {
        if (item.point) {
          const variance = Math.abs(item.point.x - point.x) + Math.abs(item.point.y - point.y);
          if (index === 0) {
            minDistance.distance = variance;
            minDistance.index = index;
            minDistance.chartLineId = item.chartLineId;
          } else {
            if (variance < minDistance.distance) {
              minDistance.distance = variance;
              minDistance.index = index;
              minDistance.chartLineId = item.chartLineId;
            }
          }
        }
      });
      const chartLineId = minDistance.chartLineId;
      pipelines.forEach((pipeline) => {
        if (!pipeline) {
          return;
        }
        const id = pipeline.getId?.();
        if (chartLineId != id) {
          pipeline.setRGBA(pipeline.color);
          pipeline.setLevel(-1);
        } else {
          if (pipeline.color != pipeline.hexColor) {
            pipeline.setColor(pipeline.hexColor);
            pipeline.setLevel(1);
          }
        }
      });
    } else  if (optionManager.getPointSelectedAnimation() && event) {
      let nearPointFlag = false;
      // let nearPointIndex;
      let chartLineId;
      quicklyFindInArray(pipelines, (pipeline) => {
        const hitInfo = pointInChartLine(pipeline, ctx, point, window.devicePixelRatio);
        if (hitInfo) {
          chartLineId = pipeline.getId();
          nearPointFlag = true;
          parentDom.style.cursor = 'pointer';
          return true;
        }
        parentDom.style.cursor = 'crosshair';
      });

      pipelines.forEach((pipeline) => {
        if (!pipeline) {
          return;
        }
        const id = pipeline.getId?.();
        if (nearPointFlag && id != chartLineId) {
          pipeline.setRGBA(pipeline.color);
          pipeline.setLevel(-1);
        } else {
          if (pipeline.color != pipeline.hexColor) {
            pipeline.setColor(pipeline.hexColor);
            pipeline.setLevel(1);
          }
        }
      });
    }

    // visualMap hoverBold 命中/清除：已拆为独立 mousemove 监听（chart.handleVisualMapHoverBold），
    // 与 tooltip 显示门禁解耦；'click' / 'none' 模式下仍可随鼠标 hoverBold。

    if (handleTooltip) {
      handleTooltip(point, dataItems);
    }
  }

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  public hideTooltip(pipelines, params) {
    if (this.markPointAnimation instanceof Animation) {
      this.markPointAnimation.cancel();
    }
    if (this.markPointAnimation) {
      this.markPointAnimation = null;
    }
    // 注：visualMap hoverBold 清除走 chart 层（mouseleave / 独立 mousemove 出边界），
    // tooltip 隐藏路径不再触碰 hoverBold，避免 click / none 模式下误清。
  }
}

/**
 * visualMap hoverBold 独立命中检测（P1-3 收口：从 tooltip 显示链路剥离，由 chart-core 的
 * 独立 mousemove 监听驱动，与 handleSeriesFocusHover 对齐）。
 * 命中：对命中 pipeline 调用 setHoveredSegment；
 * 未命中/其他 pipeline：调用 clearHoveredSegment。
 */
export function detectVisualMapHoverBold(
  pipelines: any[],
  ctx: CanvasRenderingContext2D,
  point: PrimitivePoint,
): void {
  if (!Array.isArray(pipelines) || pipelines.length === 0) return;
  let hitDetail: {
    pipelineId: string, startIndex: number, endIndex: number,
    hitValue: number, endHitValue: number | null,
  } | null = null;
  for (let i = 0; i < pipelines.length; i++) {
    const pipeline = pipelines[i];
    if (!(pipeline instanceof ChartLine) || !pipeline.isVisualMap) continue;
    const hitInfo = pointInChartLine(pipeline, ctx, point, window.devicePixelRatio);
    if (hitInfo && typeof hitInfo === 'object' && hitInfo.startIndex >= 0) {
      // pointInChartLine 返回的是稠密 pointInfoList 的局部下标，
      // 这里统一折算到稀疏 pointInfoListForDraw 的下标，避免 isOptimization()=true 时越界/错位
      const drawStart = pipeline.toDrawListIndex(hitInfo.startIndex);
      const drawEnd = pipeline.toDrawListIndex(hitInfo.endIndex);
      if (drawStart < 0 || drawEnd < 0) continue;
      // 跨 piece 过渡段：段起点与终点可能属于不同 piece，命中时两端 hitValue 都带上，
      // 由 setHoveredSegment 选择能触发 hoverBold 的那一端归属（dim=0/1 同策略）
      const hitValue = pipeline.getVisualMapHitValue(point, drawStart);
      const endHitValue = pipeline.getVisualMapHitValue(point, drawEnd);
      if (isNum(hitValue) || isNum(endHitValue)) {
        hitDetail = {
          pipelineId: pipeline.getId(),
          startIndex: drawStart,
          endIndex: drawEnd,
          hitValue: isNum(hitValue) ? hitValue : (endHitValue as number),
          endHitValue: isNum(endHitValue) ? endHitValue : null,
        };
        break; // 只取第一个命中的 pipeline
      }
    }
  }
  pipelines.forEach((pipeline) => {
    if (!(pipeline instanceof ChartLine) || !pipeline.isVisualMap) return;
    const id = pipeline.getId?.();
    if (hitDetail && id === hitDetail.pipelineId) {
      pipeline.setHoveredSegment(
        hitDetail.startIndex,
        hitDetail.endIndex,
        hitDetail.hitValue,
        hitDetail.endHitValue ?? undefined,
      );
    } else {
      pipeline.clearHoveredSegment?.();
    }
  });
}

/** visualMap hoverBold：批量清除所有折线上的 hoveredSegment（出坐标区 / mouseleave 调用）。 */
export function clearAllVisualMapHoverBold(pipelines: any[]): void {
  if (!Array.isArray(pipelines)) return;
  pipelines.forEach((p) => {
    if (!(p instanceof ChartLine) || !p.isVisualMap) return;
    p.clearHoveredSegment?.();
  });
}
/**
 * 命中检测：
 *  - 未命中：返回 undefined/false
 *  - 命中：返回 { startIndex, endIndex, hitOnPoint }
 * @param pipeline
 * @param ctx
 * @param point
 * @param devicePixel
 */
export function pointInChartLine(
  pipeline: ChartLine,
  ctx: CanvasRenderingContext2D,
  point: PrimitivePoint,
  devicePixel = 1,
): { startIndex: number; endIndex: number; hitOnPoint: boolean } | false | undefined {
  if (pipeline instanceof ChartLine && pipeline.isVisible() && checkPoint(point)) {
    const inverseMatrix = getInverseMatrix(pipeline.matrix);
    const originPos = pointMultiplyMatrix({ x: point.x, y: point.y }, inverseMatrix);
    const index = originPos.x;
    if (index >= 0) {
      const newIndex = Math.floor(index);
      const nextIndex = Math.ceil(index);
      if (newIndex === nextIndex) {
        // 只少要小于distanceForTwoPoint才算hover在折线上
        const distanceForTwoPoint: any = 4;
        const pInfo: PointInfo = pipeline.getPointInfoByIndex(newIndex);
        const value = pInfo?.value;
        if (checkPoint(pInfo?.point) && value != null) {
          const dist = distance(point, pInfo.point);
          if (dist < distanceForTwoPoint) {
            // 命中点：归到"该点所属的段"（优先取前一段）
            const startIndex = newIndex > 0 ? newIndex - 1 : newIndex;
            const endIndex = newIndex > 0 ? newIndex : newIndex + 1;
            return { startIndex, endIndex, hitOnPoint: true };
          }
        }
      }

      const newPointInfo = pipeline.getPointInfoByIndex(newIndex);
      const nextPointInfo = pipeline.getPointInfoByIndex(nextIndex);
      if (!newPointInfo || !nextPointInfo) {
        return false;
      }
      let inLine = false;
      const eventPointInCanvas = { x: point.x * devicePixel, y: point.y * devicePixel };
      if (pipeline.isSmooth()) {
        const firstCtrl = pipeline.controlPoints?.[2 * (nextIndex - 1)];
        const secondCtrl = pipeline.controlPoints?.[2 * (nextIndex - 1) + 1];
        inLine = pointInBezierLine(
          ctx, eventPointInCanvas,
          {
            start: newPointInfo.point,
            end: nextPointInfo.point,
            ctrlPoint1: firstCtrl,
            ctrlPoint2: secondCtrl,
            width: pipeline.lineWidth,
          },
        );
      } else {
        inLine = pointInLine(ctx, eventPointInCanvas, {
          start: newPointInfo.point,
          end: nextPointInfo.point,
        });
      }
      if (inLine) {
        return { startIndex: newIndex, endIndex: nextIndex, hitOnPoint: false };
      }
    }
  }
  return undefined;
}
/**
 * 点是否处与线内
 * @param ctx
 * @param point
 * @param line
 * @returns
 */
function pointInLine(
  ctx: CanvasRenderingContext2D,
  point,
  line: { start: PrimitivePoint; end: PrimitivePoint },
) {
  let flag = false;
  if (!line) {
    return flag;
  }
  if (ctx && checkPoint(point) && checkPoint(line.start) && checkPoint(line.end)) {
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(line.start.x, line.start.y);
    ctx.lineTo(line.end.x, line.end.y);
    // 设置为3，方便用户选中
    ctx.lineWidth = 3;
    if (ctx?.isPointInStroke?.(point.x, point.y)) {
      flag = true;
    }
    ctx.restore();
  }
  return flag;
}

/**
 * 点知否在bezier线内
 * @param ctx
 * @param point
 * @param line
 * @returns
 */
function pointInBezierLine(
  ctx: CanvasRenderingContext2D,
  point,
  line: {
    start: PrimitivePoint;
    end: PrimitivePoint;
    ctrlPoint1: PrimitivePoint;
    ctrlPoint2: PrimitivePoint;
    width: number;
  },
) {
  let flag = false;
  if (!line) {
    return flag;
  }
  if (ctx && checkPoint(point)
    && checkPoint(line.start)
    && checkPoint(line.end)
    && isNum(line.width)
    && checkPoint(line.ctrlPoint1)
    && checkPoint(line.ctrlPoint2)) {
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(line.start.x, line.start.y);
    ctx.bezierCurveTo(
      line.ctrlPoint1.x,
      line.ctrlPoint1.y,
      line.ctrlPoint2.x,
      line.ctrlPoint2.y,
      line.end.x,
      line.end.y,
    );
    // 设置为3，方便用户选中
    ctx.lineWidth = 3;
    if (ctx.isPointInStroke?.(point.x, point.y)) {
      flag = true;
    }
    ctx.restore();
  }
  return flag;
}

